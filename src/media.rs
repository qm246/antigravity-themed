//! Pure-Rust Local HTTP Media Server for Antigravity Themed (Dark Studio Edition).
//! Serves `/assets/*` and `/user_media/*` with 64 KiB streaming + HTTP `Range` (206),
//! plus `/user_media_list`, `/upload` (64 KiB streaming MD5 dedup), and `/delete_media`.

use crate::config::{list_config_snapshots, read_config, rollback_config_snapshot, save_config_merge};
use crate::md5::{md5_file_streaming, Md5};
use crate::paths::AppPaths;
use crate::sys::trim_working_set;
use crate::Result;
use serde_json::{json, Map, Value};
use std::collections::{HashMap, HashSet};
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::path::{Component, Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{mpsc, Arc, Condvar, Mutex};
use std::thread::{self, JoinHandle};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

const MAX_UPLOAD_BYTES: u64 = 100 * 1024 * 1024;
const MAX_JSON_BODY: usize = 64 * 1024;
const STREAM_CHUNK: usize = 64 * 1024;

pub type Md5Cache = Arc<Mutex<HashMap<String, (u64, u64, String)>>>;

struct CachedEngineAsset {
    bytes: Arc<Vec<u8>>,
    gzip_bytes: Option<Arc<Vec<u8>>>,
    etag: String,
    mime: &'static str,
    mtime_ns: u128,
}

fn make_cached_gzip(raw: &[u8]) -> Option<Arc<Vec<u8>>> {
    if raw.len() < 512 {
        return None;
    }
    let gz = crate::gzip::compress_gzip(raw);
    if gz.len() + 32 < raw.len() {
        Some(Arc::new(gz))
    } else {
        None
    }
}

struct DistCacheInner {
    entries: HashMap<String, CachedEngineAsset>,
    watcher: Option<crate::sys::DirWatcher>,
    last_access: Instant,
}

type DistCache = Arc<Mutex<DistCacheInner>>;

pub fn generate_auth_token() -> String {
    let mut bytes = [0u8; 16];
    let mut filled = false;
    #[cfg(unix)]
    {
        if let Ok(mut f) = File::open("/dev/urandom") {
            if f.read_exact(&mut bytes).is_ok() {
                filled = true;
            }
        }
    }
    if !filled {
        let mut s = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos() as u64
            ^ ((std::process::id() as u64).rotate_left(21))
            ^ ((&bytes as *const _ as usize) as u64);
        for chunk in bytes.chunks_exact_mut(8) {
            s ^= s >> 12;
            s ^= s << 25;
            s ^= s >> 27;
            s = s.wrapping_mul(0x2545_F491_4F6C_DD1D);
            chunk.copy_from_slice(&s.to_be_bytes());
        }
    }
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut out = String::with_capacity(32);
    for b in bytes {
        out.push(HEX[(b >> 4) as usize] as char);
        out.push(HEX[(b & 0x0f) as usize] as char);
    }
    out
}

fn ct_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }
    let mut diff = 0u8;
    for (&x, &y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }
    diff == 0
}

pub fn is_allowed_origin(origin: &str, media_port: u16) -> bool {
    if origin.is_empty() || origin.bytes().any(|b| b <= 0x20 || b == 0x7f) {
        return false;
    }
    if origin == "vscode-file://vscode-app"
        || origin == format!("http://127.0.0.1:{media_port}")
        || origin == format!("http://localhost:{media_port}")
    {
        return true;
    }
    for prefix in ["https://127.0.0.1", "https://localhost"] {
        if let Some(rest) = origin.strip_prefix(prefix) {
            if rest.is_empty() {
                return true;
            }
            if let Some(port_str) = rest.strip_prefix(':') {
                return !port_str.is_empty()
                    && port_str.len() <= 5
                    && port_str.bytes().all(|b| b.is_ascii_digit());
            }
        }
    }
    false
}

/// Adaptive cold-boot asset list preloaded into `DistCache` on daemon startup.
pub fn cold_boot_preload_assets(jarvis_mode: bool) -> &'static [(&'static str, &'static str)] {
    if jarvis_mode {
        &[
            ("base.css", "text/css; charset=utf-8"),
            ("reader.css", "text/css; charset=utf-8"),
            ("reader.js", "application/javascript; charset=utf-8"),
            ("jarvis.css", "text/css; charset=utf-8"),
            ("jarvis.js", "application/javascript; charset=utf-8"),
        ]
    } else {
        &[
            ("base.css", "text/css; charset=utf-8"),
            ("reader.css", "text/css; charset=utf-8"),
            ("reader.js", "application/javascript; charset=utf-8"),
        ]
    }
}

/// Returns true for core stylesheets kept warm during soft idle windows.
pub fn is_hot_dist_asset(name: &str) -> bool {
    matches!(name, "base.css" | "reader.css")
}

const DIST_CACHE_MAX_BYTES: usize = 900 * 1024;

fn dist_cache_total_bytes(entries: &HashMap<String, CachedEngineAsset>) -> usize {
    entries
        .values()
        .map(|e| e.bytes.len() + e.gzip_bytes.as_ref().map_or(0, |g| g.len()))
        .sum()
}

pub struct MediaServer {
    port: u16,
    auth_token: Option<String>,
    shutdown: Arc<AtomicBool>,
    sse_wake: Arc<(Mutex<bool>, Condvar)>,
    dist_cache: DistCache,
    md5_cache: Md5Cache,
    handle: Option<JoinHandle<()>>,
}

impl MediaServer {
    pub fn start(paths: Arc<AppPaths>, md5_cache: Md5Cache, preferred_port: u16) -> Result<Self> {
        Self::start_with_token(paths, md5_cache, preferred_port, None)
    }

    pub fn start_with_token(
        paths: Arc<AppPaths>,
        md5_cache: Md5Cache,
        preferred_port: u16,
        auth_token: Option<String>,
    ) -> Result<Self> {
        let listener = if preferred_port != 0 {
            TcpListener::bind(SocketAddr::from(([127, 0, 0, 1], preferred_port)))
                .or_else(|_| TcpListener::bind(SocketAddr::from(([127, 0, 0, 1], 0))))?
        } else {
            TcpListener::bind(SocketAddr::from(([127, 0, 0, 1], 0)))?
        };
        let port = listener.local_addr()?.port();

        let shutdown = Arc::new(AtomicBool::new(false));
        let flag = Arc::clone(&shutdown);
        let sse_wake = Arc::new((Mutex::new(false), Condvar::new()));
        let sse_wake_srv = Arc::clone(&sse_wake);
        let sse_clients = Arc::new(AtomicUsize::new(0));
        let mut init_entries = HashMap::new();
        let jarvis_mode = read_config(&paths.config_json)
            .get("jarvisMode")
            .and_then(|v| v.as_bool())
            .unwrap_or(false);
        // P29: Adaptive cold-boot pre-warm — always preload base+reader CSS, plus jarvis CSS/JS when booting directly in J.A.R.V.I.S. mode
        for &(asset_name, mime) in cold_boot_preload_assets(jarvis_mode) {
            let asset_path = paths.dist_dir.join(asset_name);
            if let (Ok(meta), Ok(raw)) = (fs::metadata(&asset_path), fs::read(&asset_path)) {
                let size = meta.len();
                let mtime_ns = meta
                    .modified()
                    .ok()
                    .and_then(|m| m.duration_since(UNIX_EPOCH).ok())
                    .map(|d| d.as_nanos())
                    .unwrap_or(0);
                let gzip_bytes = make_cached_gzip(&raw);
                init_entries.insert(
                    asset_name.to_string(),
                    CachedEngineAsset {
                        bytes: Arc::new(raw),
                        gzip_bytes,
                        etag: format!("\"{size:x}-{mtime_ns:x}\""),
                        mime,
                        mtime_ns,
                    },
                );
            }
        }
        let dist_cache: DistCache = Arc::new(Mutex::new(DistCacheInner {
            entries: init_entries,
            watcher: crate::sys::DirWatcher::new(&paths.dist_dir),
            last_access: Instant::now(),
        }));
        let dist_cache_srv = Arc::clone(&dist_cache);
        let md5_cache_srv = Arc::clone(&md5_cache);
        let token_arc = Arc::new(auth_token.clone());
        let handle = thread::Builder::new()
            .name("agy-media-http".into())
            .stack_size(256 * 1024)
            .spawn(move || {
                // P17: 4 pooled workers keeps HTTP/SSE responsive while trimming 2 idle OS thread stacks & malloc arenas
                const POOL_WORKERS: usize = 4;
                let (tx, rx) = mpsc::channel::<TcpStream>();
                let shared_rx = Arc::new(Mutex::new(rx));
                let mut workers: Vec<JoinHandle<()>> = Vec::with_capacity(POOL_WORKERS);

                for idx in 0..POOL_WORKERS {
                    let rx_w = Arc::clone(&shared_rx);
                    let p = Arc::clone(&paths);
                    let c = Arc::clone(&md5_cache);
                    let dc = Arc::clone(&dist_cache_srv);
                    let t = Arc::clone(&token_arc);
                    let sh = Arc::clone(&flag);
                    let sw = Arc::clone(&sse_wake_srv);
                    let sc = Arc::clone(&sse_clients);
                    if let Ok(jh) = thread::Builder::new()
                        .name(format!("agy-media-w{idx}"))
                        .stack_size(256 * 1024)
                        .spawn(move || {
                            loop {
                                let stream = {
                                    let Ok(guard) = rx_w.lock() else { break };
                                    guard.recv()
                                };
                                match stream {
                                    Ok(s) => {
                                        let _ = handle_connection(
                                            s,
                                            &p,
                                            &c,
                                            &dc,
                                            port,
                                            t.as_deref(),
                                            &sh,
                                            &sw,
                                            &sc,
                                        );
                                    }
                                    Err(_) => break,
                                }
                            }
                        })
                    {
                        workers.push(jh);
                    }
                }

                loop {
                    match listener.accept() {
                        Ok((stream, _)) => {
                            if flag.load(Ordering::Relaxed) {
                                break;
                            }
                            if tx.send(stream).is_err() {
                                break;
                            }
                        }
                        Err(_) => {
                            if flag.load(Ordering::Relaxed) {
                                break;
                            }
                            thread::sleep(Duration::from_millis(50));
                        }
                    }
                }

                drop(tx);
                for w in workers {
                    let _ = w.join();
                }
            })?;

        Ok(Self {
            port,
            auth_token,
            shutdown,
            sse_wake,
            dist_cache,
            md5_cache: md5_cache_srv,
            handle: Some(handle),
        })
    }

    pub fn invalidate_dist_cache(&self) {
        if let Ok(mut guard) = self.dist_cache.lock() {
            guard.entries.clear();
            guard.entries.shrink_to_fit();
            guard.last_access = Instant::now();
        }
        trim_working_set();
    }

    // P32: Tiered idle cache eviction — soft window keeps hot core CSS while dropping cold lazy assets;
    // deep window flushes remaining DistCache + Md5Cache entries and returns heap pages to macOS.
    pub fn evict_tiered_idle(&self, soft_idle: Duration, deep_idle: Duration) -> usize {
        let mut removed = 0usize;
        if let Ok(mut guard) = self.dist_cache.lock() {
            let elapsed = guard.last_access.elapsed();
            if elapsed >= deep_idle {
                if !guard.entries.is_empty() {
                    removed += guard.entries.len();
                    guard.entries.clear();
                    guard.entries.shrink_to_fit();
                }
                if let Ok(mut md5_guard) = self.md5_cache.lock() {
                    if !md5_guard.is_empty() {
                        removed += md5_guard.len();
                        md5_guard.clear();
                        md5_guard.shrink_to_fit();
                    }
                }
            } else if elapsed >= soft_idle && !guard.entries.is_empty() {
                let before = guard.entries.len();
                guard.entries.retain(|k, _| is_hot_dist_asset(k));
                let dropped = before.saturating_sub(guard.entries.len());
                if dropped > 0 {
                    guard.entries.shrink_to_fit();
                    removed += dropped;
                }
            }
        }
        if removed > 0 {
            trim_working_set();
        }
        removed
    }

    // P18: Backwards-compatible single-threshold idle eviction wrapper
    pub fn evict_idle_dist_cache(&self, max_idle: Duration) -> bool {
        self.evict_tiered_idle(max_idle, max_idle.saturating_mul(5)) > 0
    }

    pub fn port(&self) -> u16 {
        self.port
    }

    pub fn token(&self) -> Option<&str> {
        self.auth_token.as_deref()
    }

    pub fn stop(&mut self) {
        self.shutdown.store(true, Ordering::SeqCst);
        if let Ok(mut stopped) = self.sse_wake.0.lock() {
            *stopped = true;
            self.sse_wake.1.notify_all();
        }
        let _ = TcpStream::connect_timeout(
            &SocketAddr::from(([127, 0, 0, 1], self.port)),
            Duration::from_millis(200),
        );
        if let Some(h) = self.handle.take() {
            let _ = h.join();
        }
    }
}

impl Drop for MediaServer {
    fn drop(&mut self) {
        self.stop();
    }
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn modified_ms(meta: &fs::Metadata) -> u64 {
    meta.modified()
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

fn get_media_kind(file_name: &str) -> Option<&'static str> {
    let ext = Path::new(file_name)
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())?;
    match ext.as_str() {
        "webp" | "png" | "jpg" | "jpeg" | "gif" | "svg" | "bmp" => Some("image"),
        "mp4" | "webm" | "mov" | "m4v" => Some("video"),
        "mp3" | "ogg" | "wav" | "m4a" | "aac" | "flac" => Some("audio"),
        _ => None,
    }
}

fn mime_for_path(path: &Path) -> &'static str {
    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())
        .unwrap_or_default();
    match ext.as_str() {
        "mp4" | "m4v" => "video/mp4",
        "webm" => "video/webm",
        "mov" => "video/quicktime",
        "mp3" => "audio/mpeg",
        "ogg" => "audio/ogg",
        "wav" => "audio/wav",
        "m4a" => "audio/mp4",
        "aac" => "audio/aac",
        "flac" => "audio/flac",
        "webp" => "image/webp",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "svg" => "image/svg+xml",
        "bmp" => "image/bmp",
        "woff2" => "font/woff2",
        "js" => "application/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        _ => "application/octet-stream",
    }
}

fn strip_media_timestamp(file_name: &str) -> String {
    if let Some((prefix, rest)) = file_name.split_once('_') {
        if prefix.len() >= 10 && prefix.bytes().all(|b| b.is_ascii_digit()) && !rest.is_empty() {
            return rest.to_string();
        }
    }
    file_name.to_string()
}

fn percent_decode(input: &str, plus_as_space: bool) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0usize;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let (Some(h), Some(l)) = (
                (bytes[i + 1] as char).to_digit(16),
                (bytes[i + 2] as char).to_digit(16),
            ) {
                out.push(((h << 4) | l) as u8);
                i += 3;
                continue;
            }
        }
        if plus_as_space && bytes[i] == b'+' {
            out.push(b' ');
        } else {
            out.push(bytes[i]);
        }
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn percent_encode_component(s: &str) -> String {
    const HEX: &[u8; 16] = b"0123456789ABCDEF";
    let mut out = String::with_capacity(s.len());
    for &b in s.as_bytes() {
        let safe = b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~' | b'!' | b'\'' | b'(' | b')' | b'*');
        if safe {
            out.push(b as char);
        } else {
            out.push('%');
            out.push(HEX[(b >> 4) as usize] as char);
            out.push(HEX[(b & 0x0f) as usize] as char);
        }
    }
    out
}

fn normalize_user_media_file_name(url_or_name: &str) -> String {
    let mut s = url_or_name.trim().to_string();
    if s.is_empty() {
        return String::new();
    }
    let lower = s.to_ascii_lowercase();
    if let Some(idx) = lower.find("user_media/") {
        let after = &s[idx + "user_media/".len()..];
        let end = after.find(&['?', '#'][..]).unwrap_or(after.len());
        s = after[..end].to_string();
    }
    s = percent_decode(&s, false);
    let p = Path::new(&s);
    let Some(base) = p.file_name().and_then(|n| n.to_str()) else {
        return String::new();
    };
    if base.is_empty() || base == "." || base == ".." || base.contains('/') || base.contains('\\') {
        return String::new();
    }
    base.to_string()
}

fn cached_file_md5(path: &Path, size: u64, mtime: u64, cache: &Md5Cache) -> Result<String> {
    let key = path.to_string_lossy().into_owned();
    {
        let guard = cache.lock().unwrap();
        if let Some((sz, mt, hash)) = guard.get(&key) {
            if *sz == size && *mt == mtime {
                return Ok(hash.clone());
            }
        }
    }
    let hash = md5_file_streaming(path)?;
    {
        let mut guard = cache.lock().unwrap();
        if guard.len() > 500 {
            guard.clear();
        }
        guard.insert(key, (size, mtime, hash.clone()));
    }
    Ok(hash)
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VideoMeta {
    pub width: u32,
    pub height: u32,
    pub res_label: String,
    pub fps: u32,
    pub duration_sec: f64,
    pub codec: String,
    pub bitrate_kbps: u32,
    pub heavy: bool,
}

fn read_be_u16(b: &[u8], off: usize) -> Option<u16> {
    Some(u16::from_be_bytes(b.get(off..off + 2)?.try_into().ok()?))
}

fn read_be_u32(b: &[u8], off: usize) -> Option<u32> {
    Some(u32::from_be_bytes(b.get(off..off + 4)?.try_into().ok()?))
}

fn read_be_u64(b: &[u8], off: usize) -> Option<u64> {
    Some(u64::from_be_bytes(b.get(off..off + 8)?.try_into().ok()?))
}

fn iter_mp4_boxes(buf: &[u8]) -> Vec<([u8; 4], &[u8])> {
    let mut out = Vec::new();
    let mut pos = 0usize;
    while pos + 8 <= buf.len() {
        let Some(sz32) = read_be_u32(buf, pos) else { break };
        let btype: [u8; 4] = [buf[pos + 4], buf[pos + 5], buf[pos + 6], buf[pos + 7]];
        let (hdr, total) = if sz32 == 1 {
            let Some(sz64) = read_be_u64(buf, pos + 8) else { break };
            (16usize, sz64 as usize)
        } else if sz32 == 0 {
            (8usize, buf.len() - pos)
        } else {
            (8usize, sz32 as usize)
        };
        if total < hdr || pos.saturating_add(total) > buf.len() {
            break;
        }
        out.push((btype, &buf[pos + hdr..pos + total]));
        pos += total;
    }
    out
}

fn parse_mp4_duration(body: &[u8]) -> Option<f64> {
    let ver = *body.first()?;
    let (scale, dur) = if ver == 1 {
        (read_be_u32(body, 20)? as f64, read_be_u64(body, 24)? as f64)
    } else {
        (read_be_u32(body, 12)? as f64, read_be_u32(body, 16)? as f64)
    };
    if scale > 0.0 && dur > 0.0 {
        Some(dur / scale)
    } else {
        None
    }
}

fn codec_label_from_fourcc(fourcc: [u8; 4]) -> String {
    match &fourcc {
        b"avc1" | b"avc3" => "H.264".into(),
        b"hvc1" | b"hev1" => "HEVC".into(),
        b"vp09" | b"vp08" => "VP9".into(),
        b"av01" => "AV1".into(),
        b"mp4v" => "MPEG-4".into(),
        _ => {
            let s: String = fourcc
                .iter()
                .filter(|b| b.is_ascii_alphanumeric())
                .map(|b| (*b as char).to_ascii_uppercase())
                .collect();
            if s.is_empty() { "MP4".into() } else { s }
        }
    }
}

pub fn parse_moov_metadata(moov: &[u8], file_size: u64) -> Option<VideoMeta> {
    let mut movie_dur = 0.0f64;
    let mut best: Option<(u32, u32, f64, u64, String)> = None;

    for (btype, body) in iter_mp4_boxes(moov) {
        if &btype == b"mvhd" {
            if let Some(d) = parse_mp4_duration(body) {
                movie_dur = d;
            }
        } else if &btype == b"trak" {
            let mut tk_w = 0u32;
            let mut tk_h = 0u32;
            let mut is_video = false;
            let mut track_dur = 0.0f64;
            let mut stsd_w = 0u32;
            let mut stsd_h = 0u32;
            let mut codec = String::new();
            let mut sample_count = 0u64;

            for (ttype, tbody) in iter_mp4_boxes(body) {
                if &ttype == b"tkhd" {
                    if let Some(&ver) = tbody.first() {
                        let (wo, ho) = if ver == 1 { (88, 92) } else { (76, 80) };
                        if let (Some(w), Some(h)) = (read_be_u32(tbody, wo), read_be_u32(tbody, ho)) {
                            tk_w = w >> 16;
                            tk_h = h >> 16;
                        }
                    }
                } else if &ttype == b"mdia" {
                    for (mtype, mbody) in iter_mp4_boxes(tbody) {
                        if &mtype == b"hdlr" && mbody.len() >= 12 {
                            is_video = &mbody[8..12] == b"vide";
                        } else if &mtype == b"mdhd" {
                            if let Some(d) = parse_mp4_duration(mbody) {
                                track_dur = d;
                            }
                        } else if &mtype == b"minf" {
                            for (ftype, fbody) in iter_mp4_boxes(mbody) {
                                if &ftype == b"stbl" {
                                    for (stype, sbody) in iter_mp4_boxes(fbody) {
                                        if &stype == b"stsd" && sbody.len() >= 16 {
                                            let fourcc = [sbody[12], sbody[13], sbody[14], sbody[15]];
                                            codec = codec_label_from_fourcc(fourcc);
                                            if let (Some(w), Some(h)) = (read_be_u16(sbody, 40), read_be_u16(sbody, 42)) {
                                                stsd_w = w as u32;
                                                stsd_h = h as u32;
                                            }
                                        } else if &stype == b"stsz" {
                                            if let Some(cnt) = read_be_u32(sbody, 8) {
                                                sample_count = cnt as u64;
                                            }
                                        } else if &stype == b"stts" && sample_count == 0 {
                                            if let Some(entries) = read_be_u32(sbody, 4) {
                                                let mut sum = 0u64;
                                                for idx in 0..(entries as usize).min(4096) {
                                                    let off = 8 + idx * 8;
                                                    let Some(sc) = read_be_u32(sbody, off) else { break };
                                                    sum += sc as u64;
                                                }
                                                sample_count = sum;
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            if is_video {
                let w = if stsd_w > 0 { stsd_w } else { tk_w };
                let h = if stsd_h > 0 { stsd_h } else { tk_h };
                if w > 0 && h > 0 {
                    let dur = if track_dur > 0.05 { track_dur } else { movie_dur };
                    let c = if codec.is_empty() { "MP4".into() } else { codec };
                    best = Some((w, h, dur, sample_count, c));
                    break;
                }
            }
        }
    }

    let (width, height, dur, samples, codec) = best?;
    let duration_sec = (dur * 10.0).round() / 10.0;
    let fps = if samples > 0 && dur > 0.05 {
        (samples as f64 / dur).round().clamp(1.0, 240.0) as u32
    } else {
        0
    };
    let bitrate_kbps = if dur > 0.05 {
        ((file_size as f64 * 8.0) / (dur * 1000.0)).round().min(u32::MAX as f64) as u32
    } else {
        0
    };
    let max_dim = width.max(height);
    let res_label = if max_dim >= 3600 {
        "4K".into()
    } else if max_dim >= 2400 {
        "2K".into()
    } else if max_dim >= 1800 {
        "1080p".into()
    } else if max_dim >= 1200 {
        "720p".into()
    } else {
        format!("{width}x{height}")
    };
    let heavy = file_size >= 26 * 1024 * 1024
        || (max_dim >= 3000 && codec != "HEVC" && file_size >= 16 * 1024 * 1024)
        || (bitrate_kbps >= 14_000 && codec != "HEVC");
    Some(VideoMeta {
        width,
        height,
        res_label,
        fps,
        duration_sec,
        codec,
        bitrate_kbps,
        heavy,
    })
}

pub fn inspect_mp4_metadata(path: &Path, file_size: u64) -> Option<VideoMeta> {
    let mut f = File::open(path).ok()?;
    let mut pos: u64 = 0;
    let mut hdr = [0u8; 16];
    let mut hops = 0u32;
    while pos + 8 <= file_size && hops < 64 {
        hops += 1;
        f.seek(SeekFrom::Start(pos)).ok()?;
        let n = f.read(&mut hdr[..8]).ok()?;
        if n < 8 {
            break;
        }
        let sz32 = u32::from_be_bytes([hdr[0], hdr[1], hdr[2], hdr[3]]) as u64;
        let btype = [hdr[4], hdr[5], hdr[6], hdr[7]];
        let (hdr_len, box_size) = if sz32 == 1 {
            if f.read_exact(&mut hdr[8..16]).is_err() {
                break;
            }
            let sz64 = u64::from_be_bytes(hdr[8..16].try_into().ok()?);
            (16u64, sz64)
        } else if sz32 == 0 {
            (8u64, file_size - pos)
        } else {
            (8u64, sz32)
        };
        if box_size < hdr_len || pos.saturating_add(box_size) > file_size {
            break;
        }
        if &btype == b"moov" {
            let payload_len = (box_size - hdr_len) as usize;
            if payload_len == 0 || payload_len > 4 * 1024 * 1024 {
                return None;
            }
            let mut moov = vec![0u8; payload_len];
            f.read_exact(&mut moov).ok()?;
            return parse_moov_metadata(&moov, file_size);
        }
        pos += box_size;
    }
    None
}

fn cached_video_meta(path: &Path, size: u64, mtime: u64) -> Option<VideoMeta> {
    static VMETA_CACHE: std::sync::OnceLock<Mutex<HashMap<String, (u64, u64, Option<VideoMeta>)>>> =
        std::sync::OnceLock::new();
    let cache = VMETA_CACHE.get_or_init(|| Mutex::new(HashMap::new()));
    let key = path.to_string_lossy().into_owned();
    if let Ok(guard) = cache.lock() {
        if let Some((sz, mt, meta)) = guard.get(&key) {
            if *sz == size && *mt == mtime {
                return meta.clone();
            }
        }
    }
    let meta = inspect_mp4_metadata(path, size);
    if let Ok(mut guard) = cache.lock() {
        if guard.len() > 256 {
            guard.clear();
        }
        guard.insert(key, (size, mtime, meta.clone()));
    }
    meta
}

#[derive(Clone)]
struct ScannedItem {
    url: String,
    file_name: String,
    name: String,
    kind: &'static str,
    size: u64,
    added_at: u64,
    video_meta: Option<VideoMeta>,
}

pub fn scan_user_media(paths: &AppPaths, md5_cache: &Md5Cache) -> Value {
    let mut images = Vec::new();
    let mut videos = Vec::new();
    let mut audios = Vec::new();

    if !paths.user_media_dir.is_dir() {
        return json!({ "images": images, "videos": videos, "audios": audios });
    }

    let cfg = read_config(&paths.config_json);
    let cfg_str = |k: &str| cfg.get(k).and_then(Value::as_str).unwrap_or("");
    let active_wp = normalize_user_media_file_name(cfg_str("customWp"));
    let active_vid = normalize_user_media_file_name(cfg_str("customVideo"));
    let active_voice = normalize_user_media_file_name(cfg_str("customVoice"));

    let Ok(entries) = fs::read_dir(&paths.user_media_dir) else {
        return json!({ "images": images, "videos": videos, "audios": audios });
    };

    let mut by_hash: HashMap<String, (ScannedItem, bool)> = HashMap::new();
    for entry in entries.flatten() {
        let Ok(ft) = entry.file_type() else { continue };
        if !ft.is_file() {
            continue;
        }
        let file_name = entry.file_name().to_string_lossy().into_owned();
        if file_name.starts_with('.') {
            continue;
        }
        let Some(kind) = get_media_kind(&file_name) else {
            continue;
        };
        let full_path = entry.path();
        let Ok(meta) = fs::metadata(&full_path) else {
            continue;
        };
        let size = meta.len();
        let mtime = modified_ms(&meta);
        let Ok(md5) = cached_file_md5(&full_path, size, mtime, md5_cache) else {
            continue;
        };
        let video_meta = if kind == "video" {
            cached_video_meta(&full_path, size, mtime)
        } else {
            None
        };
        let item = ScannedItem {
            url: format!("user_media/{}", percent_encode_component(&file_name)),
            name: strip_media_timestamp(&file_name),
            file_name: file_name.clone(),
            kind,
            size,
            added_at: mtime,
            video_meta,
        };
        let is_active =
            file_name == active_wp || file_name == active_vid || file_name == active_voice;
        match by_hash.get_mut(&md5) {
            None => {
                by_hash.insert(md5, (item, is_active));
            }
            Some((existing, existing_active)) => {
                if (is_active && !*existing_active)
                    || (!*existing_active && item.added_at > existing.added_at)
                {
                    *existing = item;
                    *existing_active = is_active;
                }
            }
        }
    }

    for (_, (item, _)) in by_hash {
        let mut obj = Map::new();
        obj.insert("url".into(), Value::String(item.url));
        obj.insert("fileName".into(), Value::String(item.file_name));
        obj.insert("name".into(), Value::String(item.name));
        obj.insert("kind".into(), Value::String(item.kind.into()));
        obj.insert("size".into(), Value::from(item.size));
        obj.insert("addedAt".into(), Value::from(item.added_at));
        if let Some(vm) = item.video_meta {
            if let Ok(vm_val) = serde_json::to_value(vm) {
                obj.insert("videoMeta".into(), vm_val);
            }
        }
        let val = Value::Object(obj);
        match item.kind {
            "image" => images.push((item.added_at, val)),
            "video" => videos.push((item.added_at, val)),
            _ => audios.push((item.added_at, val)),
        }
    }

    images.sort_by(|a, b| b.0.cmp(&a.0));
    videos.sort_by(|a, b| b.0.cmp(&a.0));
    audios.sort_by(|a, b| b.0.cmp(&a.0));

    json!({
        "images": images.into_iter().map(|(_, v)| v).collect::<Vec<_>>(),
        "videos": videos.into_iter().map(|(_, v)| v).collect::<Vec<_>>(),
        "audios": audios.into_iter().map(|(_, v)| v).collect::<Vec<_>>(),
    })
}

fn cors_headers(origin: Option<&str>, media_port: u16, keep_alive: bool) -> String {
    let conn = if keep_alive {
        "Connection: keep-alive\r\nKeep-Alive: timeout=1, max=16\r\n"
    } else {
        "Connection: close\r\n"
    };
    if let Some(o) = origin {
        if is_allowed_origin(o, media_port) {
            return format!(
                "Access-Control-Allow-Origin: {o}\r\nVary: Origin\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type, Range, X-Agy-Token\r\n{conn}"
            );
        }
    }
    format!("Vary: Origin\r\n{conn}")
}

const HEALTH_OK_STATIC: &[u8] =
    b"HTTP/1.1 200 OK\r\nVary: Origin\r\nConnection: close\r\nContent-Type: application/json\r\nContent-Length: 11\r\n\r\n{\"ok\":true}";

fn send_health_fast(stream: &mut TcpStream, origin: Option<&str>, media_port: u16) -> Result<()> {
    if let Some(o) = origin {
        if is_allowed_origin(o, media_port) {
            let resp = format!(
                "HTTP/1.1 200 OK\r\nAccess-Control-Allow-Origin: {o}\r\nVary: Origin\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type, Range, X-Agy-Token\r\nConnection: close\r\nContent-Type: application/json\r\nContent-Length: 11\r\n\r\n{{\"ok\":true}}"
            );
            stream.write_all(resp.as_bytes())?;
            return Ok(());
        }
    }
    stream.write_all(HEALTH_OK_STATIC)?;
    Ok(())
}

fn send_json_bytes(stream: &mut TcpStream, status: &str, body: &[u8], cors: &str) -> Result<()> {
    write!(
        stream,
        "HTTP/1.1 {status}\r\n{cors}Content-Type: application/json\r\nContent-Length: {}\r\n\r\n",
        body.len()
    )?;
    stream.write_all(body)?;
    Ok(())
}

fn send_json(stream: &mut TcpStream, status: &str, value: &Value, cors: &str) -> Result<()> {
    let body = serde_json::to_vec(value)?;
    send_json_bytes(stream, status, &body, cors)
}

fn send_text(stream: &mut TcpStream, status: &str, body: &str, cors: &str) -> Result<()> {
    let hdr = format!(
        "HTTP/1.1 {status}\r\n{cors}Content-Type: text/plain; charset=utf-8\r\nContent-Length: {}\r\n\r\n",
        body.len()
    );
    stream.write_all(hdr.as_bytes())?;
    if !body.is_empty() {
        stream.write_all(body.as_bytes())?;
    }
    Ok(())
}

fn parse_query_param(query: &str, target_key: &str) -> Option<String> {
    for pair in query.split('&') {
        if pair.is_empty() {
            continue;
        }
        let (k, v) = pair.split_once('=').unwrap_or((pair, ""));
        if percent_decode(k, true) == target_key {
            return Some(percent_decode(v, true));
        }
    }
    None
}

fn resolve_safe_subpath(base_dir: &Path, rel: &str) -> Option<PathBuf> {
    let decoded = percent_decode(rel, false);
    if decoded.is_empty() || decoded.contains('\0') {
        return None;
    }
    let rel_path = Path::new(&decoded);
    for comp in rel_path.components() {
        match comp {
            Component::Normal(_) => {}
            _ => return None,
        }
    }
    let base_canon = fs::canonicalize(base_dir).ok()?;
    let target_canon = fs::canonicalize(base_dir.join(rel_path)).ok()?;
    if target_canon.starts_with(&base_canon) && target_canon.is_file() {
        Some(target_canon)
    } else {
        None
    }
}

fn sanitize_upload_base(raw_name: &str) -> String {
    let decoded = raw_name.replace('\\', "/");
    let tail = decoded.rsplit('/').next().unwrap_or("media.bin");
    let cleaned: String = tail
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-') {
                c
            } else {
                '_'
            }
        })
        .collect();
    let trimmed = cleaned.trim_start_matches('.');
    if trimmed.is_empty() {
        "media.bin".to_string()
    } else {
        trimmed.to_string()
    }
}

struct BodyReader<'a> {
    stream: &'a mut TcpStream,
    leftover: Vec<u8>,
    pos: usize,
}

impl<'a> BodyReader<'a> {
    fn read_exact_or_eof(&mut self, buf: &mut [u8]) -> std::io::Result<usize> {
        let mut total = 0usize;
        if self.pos < self.leftover.len() {
            let avail = self.leftover.len() - self.pos;
            let take = avail.min(buf.len());
            buf[..take].copy_from_slice(&self.leftover[self.pos..self.pos + take]);
            self.pos += take;
            total += take;
            if self.pos == self.leftover.len() {
                self.leftover.clear();
                self.pos = 0;
            }
        }
        while total < buf.len() {
            let n = self.stream.read(&mut buf[total..])?;
            if n == 0 {
                break;
            }
            total += n;
        }
        Ok(total)
    }

    fn read_line(&mut self) -> Result<String> {
        let mut line = Vec::with_capacity(64);
        let mut one = [0u8; 1];
        loop {
            let n = self.read_exact_or_eof(&mut one)?;
            if n == 0 {
                return Err("Unexpected EOF reading chunk header".into());
            }
            line.push(one[0]);
            if line.ends_with(b"\r\n") {
                line.truncate(line.len() - 2);
                return Ok(String::from_utf8_lossy(&line).into_owned());
            }
            if line.len() > 4096 {
                return Err("Chunk line too long".into());
            }
        }
    }
}

fn read_small_body(
    reader: &mut BodyReader<'_>,
    content_length: Option<u64>,
    is_chunked: bool,
    max_bytes: usize,
) -> std::result::Result<Vec<u8>, &'static str> {
    let mut out = Vec::new();
    if is_chunked {
        loop {
            let Ok(sz_line) = reader.read_line() else {
                return Err("Bad chunk");
            };
            let hex = sz_line.split(';').next().unwrap_or("").trim();
            let Ok(chunk_len) = usize::from_str_radix(hex, 16) else {
                return Err("Bad chunk length");
            };
            if chunk_len == 0 {
                let _ = reader.read_line();
                break;
            }
            if out.len().saturating_add(chunk_len) > max_bytes {
                return Err("Payload too large");
            }
            let cur = out.len();
            out.resize(cur + chunk_len, 0);
            if reader.read_exact_or_eof(&mut out[cur..]).unwrap_or(0) < chunk_len {
                return Err("Truncated chunk");
            }
            let mut crlf = [0u8; 2];
            let _ = reader.read_exact_or_eof(&mut crlf);
        }
        return Ok(out);
    }

    let len = content_length.unwrap_or(0);
    if len > max_bytes as u64 {
        return Err("Payload too large");
    }
    let want = len as usize;
    out.resize(want, 0);
    if want > 0 && reader.read_exact_or_eof(&mut out).unwrap_or(0) < want {
        return Err("Truncated body");
    }
    Ok(out)
}

fn handle_upload(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    query: &str,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
    md5_cache: &Md5Cache,
    cors: &str,
) -> Result<()> {
    if !is_chunked {
        if let Some(len) = content_length {
            if len > MAX_UPLOAD_BYTES {
                return send_json(
                    stream,
                    "413 Payload Too Large",
                    &json!({ "error": "File too large (max 100MB)" }),
                    cors,
                );
            }
        }
    }

    fs::create_dir_all(&paths.user_media_dir)?;
    let raw_name = parse_query_param(query, "name").unwrap_or_else(|| "custom_media.bin".into());
    let safe_base = sanitize_upload_base(&raw_name);
    let ts = now_ms();
    let final_name = format!("{ts}_{safe_base}");
    let tmp_path = paths
        .user_media_dir
        .join(format!(".upload_{ts}_{}.tmp", std::process::id()));

    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let mut tmp_file = File::create(&tmp_path)?;
    let mut hasher = Md5::new();
    let mut total_written: u64 = 0;
    let mut buf = vec![0u8; STREAM_CHUNK];

    let stream_res: std::result::Result<(), &'static str> = (|| {
        if is_chunked {
            loop {
                let sz_line = reader.read_line().map_err(|_| "Invalid chunk header")?;
                let hex = sz_line.split(';').next().unwrap_or("").trim();
                let chunk_len = usize::from_str_radix(hex, 16).map_err(|_| "Invalid chunk size")?;
                if chunk_len == 0 {
                    let _ = reader.read_line();
                    break;
                }
                if total_written.saturating_add(chunk_len as u64) > MAX_UPLOAD_BYTES {
                    return Err("File too large (max 100MB)");
                }
                let mut rem = chunk_len;
                while rem > 0 {
                    let want = rem.min(buf.len());
                    let got = reader
                        .read_exact_or_eof(&mut buf[..want])
                        .map_err(|_| "Stream read error")?;
                    if got == 0 {
                        return Err("Unexpected EOF during chunk");
                    }
                    tmp_file
                        .write_all(&buf[..got])
                        .map_err(|_| "Disk write error")?;
                    hasher.update(&buf[..got]);
                    total_written += got as u64;
                    rem -= got;
                }
                let mut crlf = [0u8; 2];
                let _ = reader.read_exact_or_eof(&mut crlf);
            }
        } else {
            let mut rem = content_length.unwrap_or(0);
            while rem > 0 {
                let want = (rem as usize).min(buf.len());
                let got = reader
                    .read_exact_or_eof(&mut buf[..want])
                    .map_err(|_| "Stream read error")?;
                if got == 0 {
                    return Err("Unexpected EOF during upload");
                }
                tmp_file
                    .write_all(&buf[..got])
                    .map_err(|_| "Disk write error")?;
                hasher.update(&buf[..got]);
                total_written += got as u64;
                rem -= got as u64;
                if total_written > MAX_UPLOAD_BYTES {
                    return Err("File too large (max 100MB)");
                }
            }
        }
        Ok(())
    })();

    drop(tmp_file);
    if let Err(err_msg) = stream_res {
        let _ = fs::remove_file(&tmp_path);
        let status = if err_msg.contains("large") {
            "413 Payload Too Large"
        } else {
            "400 Bad Request"
        };
        return send_json(stream, status, &json!({ "error": err_msg }), cors);
    }

    let mut upload_md5 = hasher.finalize_hex();
    let mut final_name = final_name;
    let mut optimized = false;
    let mut orig_bytes: u64 = total_written;

    #[cfg(target_os = "macos")]
    {
        let want_opt = parse_query_param(query, "optimize").as_deref() == Some("1");
        let max_dim: u32 = parse_query_param(query, "maxDim")
            .and_then(|v| v.parse::<u32>().ok())
            .map(|v| v.clamp(1920, 3840))
            .unwrap_or(3840);
        let is_video = get_media_kind(&final_name) == Some("video");
        const AUTO_OPT_THRESHOLD: u64 = 15 * 1024 * 1024;
        if want_opt && is_video && total_written > AUTO_OPT_THRESHOLD {
            let opt_tmp = paths
                .user_media_dir
                .join(format!(".upload_opt_{ts}_{}.mp4", std::process::id()));
            let ok_run = if max_dim >= 2400 && max_dim < 3600 {
                if let Some(bin) = resolve_vt_smooth_binary(paths) {
                    std::process::Command::new(&bin)
                        .args([
                            &tmp_path.to_string_lossy(),
                            &opt_tmp.to_string_lossy(),
                            "30",
                            "2560",
                            "--loop",
                        ])
                        .stdout(std::process::Stdio::null())
                        .stderr(std::process::Stdio::null())
                        .status()
                        .map(|s| s.success())
                        .unwrap_or(false)
                } else {
                    false
                }
            } else {
                false
            };
            let ok_final = if ok_run {
                true
            } else if Path::new("/usr/bin/avconvert").is_file() {
                let preset = if max_dim >= 2400 {
                    "PresetHEVC3840x2160"
                } else {
                    "PresetHEVC1920x1080"
                };
                std::process::Command::new("/usr/bin/avconvert")
                    .args([
                        "--source",
                        &tmp_path.to_string_lossy(),
                        "--output",
                        &opt_tmp.to_string_lossy(),
                        "--preset",
                        preset,
                        "--replace",
                    ])
                    .stdout(std::process::Stdio::null())
                    .stderr(std::process::Stdio::null())
                    .status()
                    .map(|s| s.success())
                    .unwrap_or(false)
            } else {
                false
            };
            if ok_final {
                if let Ok(opt_meta) = fs::metadata(&opt_tmp) {
                    if opt_meta.len() > 0 && opt_meta.len() < total_written {
                        if let Ok(new_md5) = crate::md5::md5_file_streaming(&opt_tmp) {
                            let _ = fs::remove_file(&tmp_path);
                            if fs::rename(&opt_tmp, &tmp_path).is_ok() {
                                orig_bytes = total_written;
                                total_written = opt_meta.len();
                                upload_md5 = new_md5;
                                optimized = true;
                                let stem = Path::new(&final_name)
                                    .file_stem()
                                    .and_then(|s| s.to_str())
                                    .unwrap_or("video");
                                final_name = format!("{stem}.mp4");
                            }
                        }
                    }
                }
            }
            let _ = fs::remove_file(&opt_tmp);
        }
    }

    if let Ok(entries) = fs::read_dir(&paths.user_media_dir) {
        for entry in entries.flatten() {
            let Ok(ft) = entry.file_type() else { continue };
            if !ft.is_file() {
                continue;
            }
            let existing_name = entry.file_name().to_string_lossy().into_owned();
            if existing_name.starts_with(".upload_") {
                continue;
            }
            let existing_path = entry.path();
            let Ok(meta) = fs::metadata(&existing_path) else {
                continue;
            };
            if meta.len() == total_written {
                let mtime = modified_ms(&meta);
                if let Ok(existing_md5) = cached_file_md5(&existing_path, meta.len(), mtime, md5_cache) {
                    if existing_md5 == upload_md5 {
                        let _ = fs::remove_file(&tmp_path);
                        let resp = json!({
                            "ok": true,
                            "duplicate": true,
                            "url": format!("user_media/{}", percent_encode_component(&existing_name)),
                            "fileName": existing_name,
                            "name": strip_media_timestamp(&existing_name),
                            "kind": get_media_kind(&existing_name).unwrap_or("image"),
                        });
                        trim_working_set();
                        return send_json(stream, "200 OK", &resp, cors);
                    }
                }
            }
        }
    }

    let dest_path = paths.user_media_dir.join(&final_name);
    fs::rename(&tmp_path, &dest_path)?;
    if let Ok(meta) = fs::metadata(&dest_path) {
        let mtime = modified_ms(&meta);
        let mut guard = md5_cache.lock().unwrap();
        guard.insert(dest_path.to_string_lossy().into_owned(), (meta.len(), mtime, upload_md5));
    }
    trim_working_set();

    let resp = json!({
        "ok": true,
        "duplicate": false,
        "optimized": optimized,
        "savedBytes": orig_bytes.saturating_sub(total_written),
        "url": format!("user_media/{}", percent_encode_component(&final_name)),
        "fileName": final_name,
        "name": strip_media_timestamp(&final_name),
        "kind": get_media_kind(&final_name).unwrap_or("image"),
    });
    send_json(stream, "200 OK", &resp, cors)
}

fn poster_stem_for_file(file_name: &str) -> String {
    let base = normalize_user_media_file_name(file_name);
    let stem = Path::new(&base)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("");
    let cleaned: String = stem
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.') { c } else { '_' })
        .take(120)
        .collect();
    cleaned.trim_matches('.').to_string()
}

fn handle_save_poster(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    query: &str,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
    cors: &str,
) -> Result<()> {
    const MAX_POSTER_BYTES: usize = 512 * 1024;
    let raw_name = parse_query_param(query, "name").unwrap_or_default();
    let stem = poster_stem_for_file(&raw_name);
    if stem.is_empty() {
        return send_json(stream, "400 Bad Request", &json!({ "error": "Invalid poster name" }), cors);
    }
    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let body = match read_small_body(&mut reader, content_length, is_chunked, MAX_POSTER_BYTES) {
        Ok(b) => b,
        Err(msg) => return send_json(stream, "413 Payload Too Large", &json!({ "error": msg }), cors),
    };
    let is_webp = body.len() >= 12 && &body[0..4] == b"RIFF" && &body[8..12] == b"WEBP";
    if !is_webp {
        return send_json(stream, "400 Bad Request", &json!({ "error": "Poster must be WebP" }), cors);
    }
    let posters_dir = paths.user_media_dir.join(".posters");
    fs::create_dir_all(&posters_dir)?;
    let poster_file = format!("{stem}.webp");
    let dest = posters_dir.join(&poster_file);
    crate::config::atomic_write(&dest, &body)?;
    send_json(
        stream,
        "200 OK",
        &json!({
            "ok": true,
            "url": format!("user_media/.posters/{}", percent_encode_component(&poster_file))
        }),
        cors,
    )
}

fn rgb_to_hsv(r: f64, g: f64, b: f64) -> (f64, f64, f64) {
    let max = r.max(g).max(b);
    let min = r.min(g).min(b);
    let d = max - min;
    let s = if max > 1e-6 { d / max } else { 0.0 };
    let h = if d < 1e-6 {
        0.0
    } else if (max - r).abs() < 1e-6 {
        60.0 * (((g - b) / d).rem_euclid(6.0))
    } else if (max - g).abs() < 1e-6 {
        60.0 * (((b - r) / d) + 2.0)
    } else {
        60.0 * (((r - g) / d) + 4.0)
    };
    (h, s, max)
}

fn hsv_to_rgb(h: f64, s: f64, v: f64) -> (u8, u8, u8) {
    let c = v * s;
    let x = c * (1.0 - (((h / 60.0).rem_euclid(2.0)) - 1.0).abs());
    let m = v - c;
    let (r1, g1, b1) = match (h.rem_euclid(360.0) / 60.0) as u32 {
        0 => (c, x, 0.0),
        1 => (x, c, 0.0),
        2 => (0.0, c, x),
        3 => (0.0, x, c),
        4 => (x, 0.0, c),
        _ => (c, 0.0, x),
    };
    (
        ((r1 + m) * 255.0).round().clamp(0.0, 255.0) as u8,
        ((g1 + m) * 255.0).round().clamp(0.0, 255.0) as u8,
        ((b1 + m) * 255.0).round().clamp(0.0, 255.0) as u8,
    )
}

fn wcag_rel_luma(r: u8, g: u8, b: u8) -> f64 {
    fn lin(c: u8) -> f64 {
        let s = (c as f64) / 255.0;
        if s <= 0.03928 { s / 12.92 } else { ((s + 0.055) / 1.055).powf(2.4) }
    }
    0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

fn wcag_contrast(c1: (u8, u8, u8), c2: (u8, u8, u8)) -> f64 {
    let l1 = wcag_rel_luma(c1.0, c1.1, c1.2);
    let l2 = wcag_rel_luma(c2.0, c2.1, c2.2);
    let (hi, lo) = if l1 >= l2 { (l1, l2) } else { (l2, l1) };
    (hi + 0.05) / (lo + 0.05)
}

fn parse_hex_rgb(hex: &str) -> (u8, u8, u8) {
    let s = hex.trim().trim_start_matches('#');
    if s.len() == 6 {
        if let (Ok(r), Ok(g), Ok(b)) = (
            u8::from_str_radix(&s[0..2], 16),
            u8::from_str_radix(&s[2..4], 16),
            u8::from_str_radix(&s[4..6], 16),
        ) {
            return (r, g, b);
        }
    }
    (148, 163, 184)
}

fn enforce_wcag_accent(h: f64, mut s: f64, mut v: f64) -> ((u8, u8, u8), f64) {
    const OBSIDIAN_BG: (u8, u8, u8) = (11, 15, 25);
    let mut rgb = hsv_to_rgb(h, s, v);
    let mut cr = wcag_contrast(rgb, OBSIDIAN_BG);
    let mut step = 0u8;
    while cr < 4.5 && step < 12 {
        v = (v + 0.04).min(0.98);
        s = (s - 0.045).max(0.28);
        rgb = hsv_to_rgb(h, s, v);
        cr = wcag_contrast(rgb, OBSIDIAN_BG);
        step += 1;
    }
    (rgb, cr)
}

fn decode_bmp_24_rgb(raw: &[u8]) -> Option<(usize, usize, Vec<u8>)> {
    if raw.len() < 54 || &raw[0..2] != b"BM" {
        return None;
    }
    let px_off = u32::from_le_bytes(raw[10..14].try_into().ok()?) as usize;
    let width = i32::from_le_bytes(raw[18..22].try_into().ok()?);
    let height_raw = i32::from_le_bytes(raw[22..26].try_into().ok()?);
    let bpp = u16::from_le_bytes(raw[28..30].try_into().ok()?) as usize;
    if width <= 0 || height_raw == 0 || (bpp != 24 && bpp != 32) {
        return None;
    }
    let w = width as usize;
    let h = height_raw.unsigned_abs() as usize;
    if w > 2048 || h > 2048 {
        return None;
    }
    let top_down = height_raw < 0;
    let bpp_bytes = bpp / 8;
    let stride = (w * bpp_bytes + 3) & !3;
    if px_off.saturating_add(stride.saturating_mul(h)) > raw.len() {
        return None;
    }
    let mut out = vec![0u8; w * h * 3];
    for y in 0..h {
        let src_row = if top_down { y } else { h - 1 - y };
        let row_off = px_off + src_row * stride;
        let dst_row = y * w * 3;
        for x in 0..w {
            let sp = row_off + x * bpp_bytes;
            let dp = dst_row + x * 3;
            out[dp] = raw[sp + 2];
            out[dp + 1] = raw[sp + 1];
            out[dp + 2] = raw[sp];
        }
    }
    Some((w, h, out))
}

fn encode_bmp_24(rgb: &[u8], w: usize, h: usize) -> Vec<u8> {
    let stride = (w * 3 + 3) & !3;
    let px_size = stride * h;
    let file_size = 54 + px_size;
    let mut out = vec![0u8; file_size];
    out[0] = b'B';
    out[1] = b'M';
    out[2..6].copy_from_slice(&(file_size as u32).to_le_bytes());
    out[10..14].copy_from_slice(&54u32.to_le_bytes());
    out[14..18].copy_from_slice(&40u32.to_le_bytes());
    out[18..22].copy_from_slice(&(w as i32).to_le_bytes());
    out[22..26].copy_from_slice(&(h as i32).to_le_bytes());
    out[26..28].copy_from_slice(&1u16.to_le_bytes());
    out[28..30].copy_from_slice(&24u16.to_le_bytes());
    out[34..38].copy_from_slice(&(px_size as u32).to_le_bytes());
    for y in 0..h {
        let dst_row = 54 + (h - 1 - y) * stride;
        let src_row = y * w * 3;
        for x in 0..w {
            let sp = src_row + x * 3;
            let dp = dst_row + x * 3;
            out[dp] = rgb[sp + 2];
            out[dp + 1] = rgb[sp + 1];
            out[dp + 2] = rgb[sp];
        }
    }
    out
}

/// Pure-Rust O(W*H) 3-pass separable box blur (converges to Gaussian without dark borders).
fn box_blur_rgb_3pass(rgb: &mut [u8], w: usize, h: usize, radius: usize) {
    if radius == 0 || w <= 1 || h <= 1 || rgb.len() < w * h * 3 {
        return;
    }
    let r = radius.min(24);
    let win = (2 * r + 1) as u32;
    let mut tmp = vec![0u8; w * h * 3];

    for _ in 0..3 {
        // Horizontal pass: rgb -> tmp
        for y in 0..h {
            let row = y * w * 3;
            let mut sr = (rgb[row] as u32) * (r as u32 + 1);
            let mut sg = (rgb[row + 1] as u32) * (r as u32 + 1);
            let mut sb = (rgb[row + 2] as u32) * (r as u32 + 1);
            for i in 1..=r {
                let x = i.min(w - 1);
                let p = row + x * 3;
                sr += rgb[p] as u32;
                sg += rgb[p + 1] as u32;
                sb += rgb[p + 2] as u32;
            }
            for x in 0..w {
                let dp = row + x * 3;
                tmp[dp] = ((sr + win / 2) / win) as u8;
                tmp[dp + 1] = ((sg + win / 2) / win) as u8;
                tmp[dp + 2] = ((sb + win / 2) / win) as u8;
                let left_x = x.saturating_sub(r);
                let right_x = (x + r + 1).min(w - 1);
                let lp = row + left_x * 3;
                let rp = row + right_x * 3;
                sr = sr + (rgb[rp] as u32) - (rgb[lp] as u32);
                sg = sg + (rgb[rp + 1] as u32) - (rgb[lp + 1] as u32);
                sb = sb + (rgb[rp + 2] as u32) - (rgb[lp + 2] as u32);
            }
        }
        // Vertical pass: tmp -> rgb
        let row_stride = w * 3;
        for x in 0..w {
            let col = x * 3;
            let mut sr = (tmp[col] as u32) * (r as u32 + 1);
            let mut sg = (tmp[col + 1] as u32) * (r as u32 + 1);
            let mut sb = (tmp[col + 2] as u32) * (r as u32 + 1);
            for i in 1..=r {
                let y = i.min(h - 1);
                let p = y * row_stride + col;
                sr += tmp[p] as u32;
                sg += tmp[p + 1] as u32;
                sb += tmp[p + 2] as u32;
            }
            for y in 0..h {
                let dp = y * row_stride + col;
                rgb[dp] = ((sr + win / 2) / win) as u8;
                rgb[dp + 1] = ((sg + win / 2) / win) as u8;
                rgb[dp + 2] = ((sb + win / 2) / win) as u8;
                let top_y = y.saturating_sub(r);
                let bot_y = (y + r + 1).min(h - 1);
                let tp = top_y * row_stride + col;
                let bp = bot_y * row_stride + col;
                sr = sr + (tmp[bp] as u32) - (tmp[tp] as u32);
                sg = sg + (tmp[bp + 1] as u32) - (tmp[tp + 1] as u32);
                sb = sb + (tmp[bp + 2] as u32) - (tmp[tp + 2] as u32);
            }
        }
    }
}

fn composite_rgba_over_rgb(rgb: &mut [u8], or: u8, og: u8, ob: u8, alpha: f64) {
    let a = alpha.clamp(0.0, 1.0);
    if a <= 0.001 {
        return;
    }
    let inv = 1.0 - a;
    let or_f = (or as f64) * a;
    let og_f = (og as f64) * a;
    let ob_f = (ob as f64) * a;
    for px in rgb.chunks_exact_mut(3) {
        px[0] = ((px[0] as f64) * inv + or_f).round().clamp(0.0, 255.0) as u8;
        px[1] = ((px[1] as f64) * inv + og_f).round().clamp(0.0, 255.0) as u8;
        px[2] = ((px[2] as f64) * inv + ob_f).round().clamp(0.0, 255.0) as u8;
    }
}

fn parse_rgb_triplet(s: &str, fallback: (u8, u8, u8)) -> (u8, u8, u8) {
    let nums: Vec<u8> = s
        .split(|c: char| !c.is_ascii_digit())
        .filter(|tok| !tok.is_empty())
        .filter_map(|tok| tok.parse::<u16>().ok().map(|v| v.min(255) as u8))
        .take(3)
        .collect();
    if nums.len() == 3 { (nums[0], nums[1], nums[2]) } else { fallback }
}

fn parse_css_rgba(s: &str) -> Option<(u8, u8, u8, f64)> {
    let cleaned = s.trim();
    if cleaned.is_empty() {
        return None;
    }
    let inner = cleaned
        .strip_prefix("rgba(")
        .or_else(|| cleaned.strip_prefix("rgb("))
        .map(|rest| rest.trim_end_matches(')'))
        .unwrap_or(cleaned);
    let parts: Vec<&str> = inner.split(',').map(str::trim).collect();
    if parts.len() < 3 {
        return None;
    }
    let r = parts[0].parse::<f64>().ok()?.round().clamp(0.0, 255.0) as u8;
    let g = parts[1].parse::<f64>().ok()?.round().clamp(0.0, 255.0) as u8;
    let b = parts[2].parse::<f64>().ok()?.round().clamp(0.0, 255.0) as u8;
    let a = parts
        .get(3)
        .and_then(|v| v.parse::<f64>().ok())
        .unwrap_or(1.0)
        .clamp(0.0, 1.0);
    Some((r, g, b, a))
}

fn resolve_media_path_from_input(paths: &AppPaths, raw_input: &str) -> Option<(PathBuf, String)> {
    let trimmed = raw_input.trim();
    let stripped = trimmed
        .strip_prefix("http://127.0.0.1:")
        .or_else(|| trimmed.strip_prefix("http://localhost:"))
        .and_then(|s| s.split_once('/').map(|x| x.1))
        .unwrap_or(trimmed)
        .trim_start_matches('/');
    let clean_rel = stripped.split('?').next().unwrap_or(stripped);
    let src_file = if let Some(rel) = clean_rel.strip_prefix("user_media/") {
        let decoded = percent_decode(rel, false);
        resolve_safe_subpath(&paths.user_media_dir, &decoded)
    } else if let Some(rel) = clean_rel.strip_prefix("assets/") {
        let decoded = percent_decode(rel, false);
        resolve_safe_subpath(&paths.themes_assets_dir, &decoded)
    } else {
        let fname = normalize_user_media_file_name(clean_rel);
        if fname.is_empty() {
            None
        } else {
            resolve_safe_subpath(&paths.user_media_dir, &fname)
        }
    }?;
    Some((src_file, clean_rel.to_string()))
}

fn prune_glass_cache(cache_dir: &Path, max_files: usize) {
    let Ok(entries) = fs::read_dir(cache_dir) else { return };
    let mut files: Vec<(u64, PathBuf)> = entries
        .flatten()
        .filter_map(|e| {
            let p = e.path();
            let m = fs::metadata(&p).ok()?;
            if m.is_file() {
                Some((modified_ms(&m), p))
            } else {
                None
            }
        })
        .collect();
    if files.len() <= max_files {
        return;
    }
    files.sort_by_key(|(mt, _)| *mt);
    let drop_n = files.len() - max_files;
    for (_, p) in files.into_iter().take(drop_n) {
        let _ = fs::remove_file(p);
    }
}

fn handle_glass_backdrop(
    stream: &mut TcpStream,
    query: &str,
    if_none_match: Option<&str>,
    head_only: bool,
    paths: &AppPaths,
    cors: &str,
) -> Result<()> {
    let src_raw = parse_query_param(query, "src").unwrap_or_default();
    let Some((media_path, _clean_rel)) = resolve_media_path_from_input(paths, &src_raw) else {
        return send_text(stream, "404 Not Found", "Backdrop media not found", cors);
    };
    let blur_px = parse_query_param(query, "blur")
        .and_then(|s| s.parse::<f64>().ok())
        .unwrap_or(3.0)
        .clamp(1.0, 16.0);
    let (ov_r, ov_g, ov_b) = parse_rgb_triplet(
        &parse_query_param(query, "rgb").unwrap_or_default(),
        (10, 7, 6),
    );
    let ov_alpha = parse_query_param(query, "alpha")
        .and_then(|s| s.parse::<f64>().ok())
        .unwrap_or(0.55)
        .clamp(0.0, 0.95);
    let tint_rgba = parse_query_param(query, "tint").and_then(|s| parse_css_rgba(&s));

    let file_name = media_path.file_name().and_then(|n| n.to_str()).unwrap_or("");
    let is_video = get_media_kind(file_name) == Some("video");
    let source_img = if is_video {
        let stem = poster_stem_for_file(file_name);
        let poster_path = paths.user_media_dir.join(".posters").join(format!("{stem}.webp"));
        if poster_path.is_file() {
            poster_path
        } else {
            return send_text(stream, "404 Not Found", "Video poster not ready", cors);
        }
    } else {
        media_path
    };

    let meta = fs::metadata(&source_img)?;
    let sig = format!(
        "v1|{}|{}|{}|{:.1}|{},{},{}|{:.3}|{:?}",
        source_img.to_string_lossy(),
        meta.len(),
        modified_ms(&meta),
        blur_px,
        ov_r,
        ov_g,
        ov_b,
        ov_alpha,
        tint_rgba
    );
    let mut hasher = Md5::new();
    hasher.update(sig.as_bytes());
    let hash_hex = hasher.finalize_hex();
    let cache_dir = paths.themes_dir.join(".glass_cache");
    let _ = fs::create_dir_all(&cache_dir);
    #[cfg(target_os = "macos")]
    let cache_ext = "jpg";
    #[cfg(not(target_os = "macos"))]
    let cache_ext = "bmp";
    let cache_path = cache_dir.join(format!("glass_{}.{cache_ext}", &hash_hex[..16]));

    if !cache_path.is_file() {
        let bmp_raw: Option<Vec<u8>> = if source_img
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| e.eq_ignore_ascii_case("bmp"))
            .unwrap_or(false)
        {
            fs::read(&source_img).ok()
        } else {
            #[cfg(target_os = "macos")]
            {
                let ts = SystemTime::now()
                    .duration_since(UNIX_EPOCH)
                    .unwrap_or_default()
                    .as_nanos();
                let tmp_in = std::env::temp_dir().join(format!("agy_gsrc_{ts}_{}.bmp", std::process::id()));
                let ok = std::process::Command::new("/usr/bin/sips")
                    .args([
                        "-Z",
                        "480",
                        "-s",
                        "format",
                        "bmp",
                        &source_img.to_string_lossy(),
                        "--out",
                        &tmp_in.to_string_lossy(),
                    ])
                    .stdout(std::process::Stdio::null())
                    .stderr(std::process::Stdio::null())
                    .status()
                    .map(|s| s.success())
                    .unwrap_or(false);
                let data = if ok { fs::read(&tmp_in).ok() } else { None };
                let _ = fs::remove_file(&tmp_in);
                data
            }
            #[cfg(not(target_os = "macos"))]
            {
                None
            }
        };

        let Some(raw) = bmp_raw else {
            return send_text(stream, "500 Internal Server Error", "Failed to decode source image", cors);
        };
        let Some((w, h, mut rgb)) = decode_bmp_24_rgb(&raw) else {
            return send_text(stream, "422 Unprocessable Entity", "Unsupported backdrop bitmap", cors);
        };
        let radius = ((blur_px * 0.65).round() as usize).clamp(1, 14);
        box_blur_rgb_3pass(&mut rgb, w, h, radius);
        composite_rgba_over_rgb(&mut rgb, ov_r, ov_g, ov_b, ov_alpha);
        if let Some((tr, tg, tb, ta)) = tint_rgba {
            composite_rgba_over_rgb(&mut rgb, tr, tg, tb, ta);
        }
        let baked_bmp = encode_bmp_24(&rgb, w, h);

        #[cfg(target_os = "macos")]
        {
            let ts = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap_or_default()
                .as_nanos();
            let tmp_bmp = std::env::temp_dir().join(format!("agy_gbake_{ts}_{}.bmp", std::process::id()));
            let tmp_jpg = cache_dir.join(format!(".glass_{}_{ts}.jpg.tmp", std::process::id()));
            let _ = fs::write(&tmp_bmp, &baked_bmp);
            let ok = std::process::Command::new("/usr/bin/sips")
                .args([
                    "-s",
                    "format",
                    "jpeg",
                    "-s",
                    "formatOptions",
                    "84",
                    &tmp_bmp.to_string_lossy(),
                    "--out",
                    &tmp_jpg.to_string_lossy(),
                ])
                .stdout(std::process::Stdio::null())
                .stderr(std::process::Stdio::null())
                .status()
                .map(|s| s.success())
                .unwrap_or(false);
            let _ = fs::remove_file(&tmp_bmp);
            if ok && tmp_jpg.is_file() {
                if fs::rename(&tmp_jpg, &cache_path).is_err() {
                    let _ = fs::remove_file(&tmp_jpg);
                }
            } else {
                let _ = fs::remove_file(&tmp_jpg);
                crate::config::atomic_write(&cache_path, &baked_bmp)?;
            }
        }
        #[cfg(not(target_os = "macos"))]
        {
            crate::config::atomic_write(&cache_path, &baked_bmp)?;
        }
        prune_glass_cache(&cache_dir, 24);
        trim_working_set();
    }

    serve_file(stream, &cache_path, None, if_none_match, head_only, cors)
}

fn compute_or_get_sketch_cache(
    paths: &AppPaths,
    src_raw: &str,
    aspect_raw: f64,
    pos_raw: &str,
) -> std::result::Result<PathBuf, (&'static str, &'static str)> {
    let Some((media_path, _clean_rel)) = resolve_media_path_from_input(paths, src_raw) else {
        return Err(("404 Not Found", "Sketch media not found"));
    };
    let aspect_clamped = aspect_raw.clamp(0.4, 3.5);
    let aspect = (aspect_clamped * 50.0).round() / 50.0;
    let pos_norm = if pos_raw.trim().is_empty() {
        "50% 50%".to_string()
    } else {
        pos_raw.trim().to_string()
    };

    let file_name = media_path.file_name().and_then(|n| n.to_str()).unwrap_or("");
    let is_video = get_media_kind(file_name) == Some("video");
    let source_img = if is_video {
        let stem = poster_stem_for_file(file_name);
        let poster_path = paths.user_media_dir.join(".posters").join(format!("{stem}.webp"));
        if poster_path.is_file() {
            poster_path
        } else {
            return Err(("404 Not Found", "Video poster not ready"));
        }
    } else {
        media_path
    };

    let Ok(meta) = fs::metadata(&source_img) else {
        return Err(("404 Not Found", "Sketch source unreadable"));
    };
    let sig = format!(
        "sk_v1|{}|{}|{}|{:.2}|{}",
        source_img.to_string_lossy(),
        meta.len(),
        modified_ms(&meta),
        aspect,
        pos_norm
    );
    let mut hasher = Md5::new();
    hasher.update(sig.as_bytes());
    let hash_hex = hasher.finalize_hex();
    let cache_dir = paths.themes_dir.join(".sketch_cache");
    let _ = fs::create_dir_all(&cache_dir);
    let cache_path = cache_dir.join(format!("sk_{}.agys", &hash_hex[..16]));

    if !cache_path.is_file() {
        let bmp_raw: Option<Vec<u8>> = if source_img
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| e.eq_ignore_ascii_case("bmp"))
            .unwrap_or(false)
        {
            fs::read(&source_img).ok()
        } else {
            #[cfg(target_os = "macos")]
            {
                let ts = SystemTime::now()
                    .duration_since(UNIX_EPOCH)
                    .unwrap_or_default()
                    .as_nanos();
                let tmp_in = std::env::temp_dir().join(format!("agy_sksrc_{ts}_{}.bmp", std::process::id()));
                let ok = std::process::Command::new("/usr/bin/sips")
                    .args([
                        "-Z",
                        "840",
                        "-s",
                        "format",
                        "bmp",
                        &source_img.to_string_lossy(),
                        "--out",
                        &tmp_in.to_string_lossy(),
                    ])
                    .stdout(std::process::Stdio::null())
                    .stderr(std::process::Stdio::null())
                    .status()
                    .map(|s| s.success())
                    .unwrap_or(false);
                let data = if ok { fs::read(&tmp_in).ok() } else { None };
                let _ = fs::remove_file(&tmp_in);
                data
            }
            #[cfg(not(target_os = "macos"))]
            {
                None
            }
        };

        let Some(raw) = bmp_raw else {
            return Err(("500 Internal Server Error", "Failed to decode sketch source"));
        };
        let Some((w, h, rgb)) = decode_bmp_24_rgb(&raw) else {
            return Err(("422 Unprocessable Entity", "Unsupported sketch bitmap"));
        };
        drop(raw);
        let agys_bin = crate::sketch::extract_sketch_binary(&rgb, w, h, aspect, &pos_norm, 1380);
        drop(rgb);
        if crate::config::atomic_write(&cache_path, &agys_bin).is_err() {
            return Err(("500 Internal Server Error", "Failed writing sketch cache"));
        }
        prune_glass_cache(&cache_dir, 32);
        trim_working_set();
    }
    Ok(cache_path)
}

/// Pre-warms the active wallpaper's `AGYS` sketch contour cache in background at daemon startup (no-op if already cached).
pub fn prewarm_sketch_for_config(paths: &AppPaths) {
    let cfg = read_config(&paths.config_json);
    let wp_mode = cfg.get("wpMode").and_then(Value::as_str).unwrap_or("video");
    let src = if wp_mode == "image" {
        cfg.get("customWp").and_then(Value::as_str).unwrap_or("")
    } else {
        cfg.get("customVideo").and_then(Value::as_str).unwrap_or("")
    };
    if src.trim().is_empty() {
        return;
    }
    let cache_dir = paths.themes_dir.join(".sketch_cache");
    let aspect = fs::read_to_string(cache_dir.join(".last_aspect"))
        .ok()
        .and_then(|s| s.trim().parse::<f64>().ok())
        .unwrap_or(1.50);
    let pos = cfg
        .get("bgPos")
        .and_then(Value::as_str)
        .filter(|s| !s.is_empty() && *s != "auto")
        .unwrap_or("50% 50%");
    let _ = compute_or_get_sketch_cache(paths, src, aspect, pos);
}

fn handle_sketch_contours(
    stream: &mut TcpStream,
    query: &str,
    if_none_match: Option<&str>,
    head_only: bool,
    paths: &AppPaths,
    cors: &str,
) -> Result<()> {
    let src_raw = parse_query_param(query, "src").unwrap_or_default();
    let aspect_raw = parse_query_param(query, "aspect")
        .and_then(|s| s.parse::<f64>().ok())
        .unwrap_or(1.6)
        .clamp(0.4, 3.5);
    let pos_norm = parse_query_param(query, "pos")
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "50% 50%".to_string());

    let aspect_q = (aspect_raw * 50.0).round() / 50.0;
    let cache_dir = paths.themes_dir.join(".sketch_cache");
    let last_aspect_path = cache_dir.join(".last_aspect");
    let aspect_str = format!("{aspect_q:.2}");
    if fs::read_to_string(&last_aspect_path).ok().as_deref() != Some(aspect_str.as_str()) {
        let _ = fs::create_dir_all(&cache_dir);
        let _ = fs::write(&last_aspect_path, &aspect_str);
    }

    match compute_or_get_sketch_cache(paths, &src_raw, aspect_raw, &pos_norm) {
        Ok(cache_path) => serve_file(stream, &cache_path, None, if_none_match, head_only, cors),
        Err((status, msg)) => send_text(stream, status, msg, cors),
    }
}

fn analyze_bmp_bytes(raw: &[u8]) -> Option<Value> {
    let (w, h, rgb) = decode_bmp_24_rgb(raw)?;

    const BINS: usize = 36;
    let mut bin_w = [0.0f64; BINS];
    let mut bin_r = [0.0f64; BINS];
    let mut bin_g = [0.0f64; BINS];
    let mut bin_b = [0.0f64; BINS];

    let mut sum_luma = 0.0f64;
    let mut sum_sat = 0.0f64;
    let mut center_luma_sum = 0.0f64;
    let mut center_r_sum = 0.0f64;
    let mut center_g_sum = 0.0f64;
    let mut center_b_sum = 0.0f64;
    let mut center_bright = 0u64;
    let mut center_cnt = 0u64;
    let mut cool_weight = 0.0f64;
    let total_px = (w * h) as f64;

    let cx0 = (w as f64 * 0.24) as usize;
    let cx1 = (w as f64 * 0.76) as usize;
    let cy0 = (h as f64 * 0.20) as usize;
    let cy1 = (h as f64 * 0.78) as usize;

    for y in 0..h {
        let in_cy = y >= cy0 && y < cy1;
        let row_off = y * w * 3;
        for x in 0..w {
            let p = row_off + x * 3;
            let r = rgb[p] as f64 / 255.0;
            let g = rgb[p + 1] as f64 / 255.0;
            let b = rgb[p + 2] as f64 / 255.0;
            let luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            let (hue, sat, val) = rgb_to_hsv(r, g, b);
            sum_luma += luma;
            sum_sat += sat;
            if in_cy && x >= cx0 && x < cx1 {
                center_luma_sum += luma;
                center_r_sum += r;
                center_g_sum += g;
                center_b_sum += b;
                center_cnt += 1;
                if luma > 0.56 {
                    center_bright += 1;
                }
            }
            if sat >= 0.16 && val >= 0.14 {
                let mid_val_boost = (1.0 - (val - 0.68).abs().min(0.55)).max(0.25);
                let weight = sat * sat * mid_val_boost;
                let idx = ((hue / 10.0).floor() as usize) % BINS;
                bin_w[idx] += weight;
                bin_r[idx] += r * weight;
                bin_g[idx] += g * weight;
                bin_b[idx] += b * weight;
                if (175.0..=265.0).contains(&hue) {
                    cool_weight += weight;
                }
            }
        }
    }

    let avg_luma = sum_luma / total_px.max(1.0);
    let avg_sat = sum_sat / total_px.max(1.0);
    let center_luma = if center_cnt > 0 {
        center_luma_sum / (center_cnt as f64)
    } else {
        avg_luma
    };
    let center_rgb = if center_cnt > 0 {
        let cf = center_cnt as f64;
        (
            ((center_r_sum / cf) * 255.0).round().clamp(0.0, 255.0) as u8,
            ((center_g_sum / cf) * 255.0).round().clamp(0.0, 255.0) as u8,
            ((center_b_sum / cf) * 255.0).round().clamp(0.0, 255.0) as u8,
        )
    } else {
        (40, 46, 60)
    };
    let bright_core = if center_cnt > 0 {
        (center_bright as f64) / (center_cnt as f64)
    } else {
        0.0
    };

    // Smooth across ±1 adjacent hue bins to avoid noisy single-bin spikes.
    let mut scores = [0.0f64; BINS];
    let mut best_bin = 0usize;
    let mut best_score = 0.0f64;
    for i in 0..BINS {
        let prev = (i + BINS - 1) % BINS;
        let next = (i + 1) % BINS;
        let sc = bin_w[i] + 0.45 * (bin_w[prev] + bin_w[next]);
        scores[i] = sc;
        if sc > best_score {
            best_score = sc;
            best_bin = i;
        }
    }

    // Secondary chromatic cluster (>= 40 deg away on hue wheel)
    let mut sec_bin = (best_bin + 3) % BINS;
    let mut sec_score = 0.0f64;
    for i in 0..BINS {
        let dist = ((i as isize - best_bin as isize).abs()).min((BINS as isize) - (i as isize - best_bin as isize).abs());
        if dist >= 4 && scores[i] > sec_score {
            sec_score = scores[i];
            sec_bin = i;
        }
    }

    let is_achromatic = best_score < total_px * 0.006;
    let (ui_palette, custom_accent_hex, accent_hex, secondary_hex, tint_rgb, accent_contrast, bubble_name, input_style, mood) = if is_achromatic {
        if cool_weight > total_px * 0.002 {
            let cr = wcag_contrast((148, 163, 184), (11, 15, 25));
            ("gothic_mist", "", "#94a3b8".to_string(), "#cbd5e1".to_string(), "14, 18, 28".to_string(), cr, "Gothic Fog", "gothic_slate", "Misty Steel")
        } else {
            let cr = wcag_contrast((203, 213, 225), (11, 15, 25));
            ("obsidian_ash", "", "#cbd5e1".to_string(), "#94a3b8".to_string(), "13, 15, 21".to_string(), cr, "Obsidian Stealth", "pitch_stealth", "Monochrome Noir")
        }
    } else {
        let bin_avg = |b: usize| {
            let prev = (b + BINS - 1) % BINS;
            let next = (b + 1) % BINS;
            let wsum = bin_w[b] + bin_w[prev] + bin_w[next];
            (
                (bin_r[b] + bin_r[prev] + bin_r[next]) / wsum.max(1e-6),
                (bin_g[b] + bin_g[prev] + bin_g[next]) / wsum.max(1e-6),
                (bin_b[b] + bin_b[prev] + bin_b[next]) / wsum.max(1e-6),
            )
        };
        let (ar, ag, ab) = bin_avg(best_bin);
        let (h, s, v) = rgb_to_hsv(ar, ag, ab);
        let ((rr, gg, bb), cr) = enforce_wcag_accent(h, s.clamp(0.56, 0.84), v.clamp(0.82, 0.96));
        let hex = format!("#{rr:02x}{gg:02x}{bb:02x}");

        let (sr, sg, sb) = if sec_score >= total_px * 0.003 {
            let (xr, xg, xb) = bin_avg(sec_bin);
            let (sh, ss, sv) = rgb_to_hsv(xr, xg, xb);
            enforce_wcag_accent(sh, ss.clamp(0.45, 0.78), sv.clamp(0.76, 0.94)).0
        } else {
            enforce_wcag_accent((h + 28.0) % 360.0, s.clamp(0.42, 0.74), 0.88).0
        };
        let sec_hex = format!("#{sr:02x}{sg:02x}{sb:02x}");
        let tint = format!(
            "{}, {}, {}",
            (8.0 + rr as f64 * 0.065).round() as u8,
            (10.0 + gg as f64 * 0.065).round() as u8,
            (16.0 + bb as f64 * 0.065).round() as u8
        );

        if (220.0..=265.0).contains(&h) && center_luma < 0.26 {
            let cr_ind = wcag_contrast((129, 140, 248), (11, 15, 25));
            ("storm_indigo", "", "#818cf8".to_string(), sec_hex, tint, cr_ind, "Midnight Ink", "smoked_float", "Cobalt Night")
        } else {
            let inp = if center_luma < 0.22 { "smoked_float" } else { "obsidian_glass" };
            let m = if (145.0..=188.0).contains(&h) {
                "Mystic Jade"
            } else if (188.0..=220.0).contains(&h) {
                "Ice Cyan"
            } else if (18.0..=58.0).contains(&h) {
                "Warm Amber"
            } else if !(58.0..=320.0).contains(&h) {
                "Crimson Dusk"
            } else {
                "Chromatic Dark"
            };
            ("custom", "USE_HEX", hex, sec_hex, tint, cr, "Frosted Obsidian", inp, m)
        }
    };

    let custom_hex_out = if custom_accent_hex == "USE_HEX" {
        accent_hex.as_str()
    } else {
        ""
    };
    let mut dimming = (38.0 + center_luma * 44.0 + bright_core * 26.0)
        .round()
        .clamp(42.0, 72.0) as u32;
    let mut ai_card_opacity = (79.0 + center_luma * 14.0 + bright_core * 11.0)
        .round()
        .clamp(80.0, 90.0) as u32;

    // WCAG 2.1 text contrast guard: ensure #f1f5f9 reading text over dimmed AI card achieves >= 7.0:1 (AAA)
    let eval_text_contrast = |dim: u32, card_op: u32| -> f64 {
        let d_a = ((dim as f64) / 100.0 * 0.78).clamp(0.12, 0.92);
        let c_a = ((card_op as f64) / 100.0).clamp(0.30, 0.95);
        let bg_r = (center_rgb.0 as f64) * (1.0 - d_a) + 10.0 * d_a;
        let bg_g = (center_rgb.1 as f64) * (1.0 - d_a) + 12.0 * d_a;
        let bg_b = (center_rgb.2 as f64) * (1.0 - d_a) + 18.0 * d_a;
        let eff_r = (bg_r * (1.0 - c_a) + 9.0 * c_a).round().clamp(0.0, 255.0) as u8;
        let eff_g = (bg_g * (1.0 - c_a) + 12.0 * c_a).round().clamp(0.0, 255.0) as u8;
        let eff_b = (bg_b * (1.0 - c_a) + 20.0 * c_a).round().clamp(0.0, 255.0) as u8;
        wcag_contrast((241, 245, 249), (eff_r, eff_g, eff_b))
    };
    let mut text_contrast = eval_text_contrast(dimming, ai_card_opacity);
    while text_contrast < 7.0 && (dimming < 80 || ai_card_opacity < 93) {
        if dimming < 80 { dimming += 2; }
        if ai_card_opacity < 93 { ai_card_opacity += 1; }
        text_contrast = eval_text_contrast(dimming, ai_card_opacity);
    }
    let wcag_grade = if text_contrast >= 7.0 && accent_contrast >= 4.5 {
        "AAA"
    } else if text_contrast >= 4.5 {
        "AA"
    } else {
        "WARN"
    };

    let _ = parse_hex_rgb(&accent_hex);
    let vignette = (34.0 + center_luma * 22.0 + bright_core * 14.0)
        .round()
        .clamp(34.0, 54.0) as u32;
    let glow_intensity = (18.0 + avg_sat * 20.0 + bright_core * 12.0)
        .round()
        .clamp(16.0, 34.0) as u32;
    let video_contrast = if bright_core > 0.14 {
        97
    } else if avg_luma < 0.18 {
        102
    } else {
        100
    };
    let video_saturate = if bright_core > 0.16 {
        96
    } else if avg_sat < 0.28 {
        105
    } else {
        102
    };
    let ui_radius = if center_luma < 0.22 { 12 } else { 11 };

    Some(json!({
        "profile": {
            "uiPalette": ui_palette,
            "adaptiveHex": "",
            "customAccentHex": custom_hex_out,
            "bubbleName": bubble_name,
            "inputStyle": input_style,
            "dimming": dimming,
            "vignette": vignette,
            "aiCardOpacity": ai_card_opacity,
            "glowIntensity": glow_intensity,
            "videoSpeed": 1.0,
            "bgPos": "center center",
            "bgZoom": 100,
            "uiRadius": ui_radius,
            "codeFont": "sf_mono",
            "zebraTables": true,
            "videoContrast": video_contrast,
            "videoSaturate": video_saturate,
            "smoothLoop": true
        },
        "analysis": {
            "accentHex": accent_hex,
            "secondaryHex": secondary_hex,
            "tintRgb": tint_rgb,
            "textContrast": (text_contrast * 10.0).round() / 10.0,
            "accentContrast": (accent_contrast * 10.0).round() / 10.0,
            "wcagGrade": wcag_grade,
            "centerLumaPct": (center_luma * 100.0).round() as u32,
            "avgLumaPct": (avg_luma * 100.0).round() as u32,
            "brightCorePct": (bright_core * 100.0).round() as u32,
            "mood": mood
        }
    }))
}

fn handle_analyze_media(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    query: &str,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
    cors: &str,
) -> Result<()> {
    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let body_bytes = match read_small_body(&mut reader, content_length, is_chunked, MAX_JSON_BODY) {
        Ok(b) => b,
        Err(msg) => return send_json(stream, "413 Payload Too Large", &json!({ "error": msg }), cors),
    };
    let mut target_input = parse_query_param(query, "url")
        .or_else(|| parse_query_param(query, "name"))
        .unwrap_or_default();
    if target_input.is_empty() && !body_bytes.is_empty() {
        if let Ok(Value::Object(map)) = serde_json::from_slice::<Value>(&body_bytes) {
            target_input = map
                .get("url")
                .or_else(|| map.get("name"))
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_string();
        }
    }

    let Some((media_path, clean_rel)) = resolve_media_path_from_input(paths, &target_input) else {
        return send_json(stream, "404 Not Found", &json!({ "error": "Media file not found" }), cors);
    };

    let file_name = media_path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("");
    let is_video = get_media_kind(file_name) == Some("video");

    let mut temp_files: Vec<PathBuf> = Vec::new();
    let image_to_decode: Option<PathBuf> = if is_video {
        let stem = poster_stem_for_file(file_name);
        let poster_path = paths.user_media_dir.join(".posters").join(format!("{stem}.webp"));
        if poster_path.is_file() {
            Some(poster_path)
        } else {
            #[cfg(target_os = "macos")]
            {
                let ts = SystemTime::now()
                    .duration_since(UNIX_EPOCH)
                    .unwrap_or_default()
                    .as_millis();
                let ql_dir = std::env::temp_dir().join(format!("agy_ql_{ts}_{}", std::process::id()));
                let _ = fs::create_dir_all(&ql_dir);
                let _ = std::process::Command::new("/usr/bin/qlmanage")
                    .args(["-t", "-s", "256", "-o", &ql_dir.to_string_lossy(), &media_path.to_string_lossy()])
                    .stdout(std::process::Stdio::null())
                    .stderr(std::process::Stdio::null())
                    .status();
                let found = fs::read_dir(&ql_dir)
                    .ok()
                    .and_then(|mut it| it.find_map(|e| e.ok().map(|x| x.path()).filter(|p| p.is_file())));
                if let Some(p) = found {
                    temp_files.push(p.clone());
                    temp_files.push(ql_dir);
                    Some(p)
                } else {
                    let _ = fs::remove_dir_all(&ql_dir);
                    None
                }
            }
            #[cfg(not(target_os = "macos"))]
            {
                None
            }
        }
    } else {
        Some(media_path.clone())
    };

    let Some(img_path) = image_to_decode else {
        return send_json(
            stream,
            "422 Unprocessable Entity",
            &json!({ "error": "Chưa có poster cho video này — hãy mở video 1 lần rồi thử lại" }),
            cors,
        );
    };

    let bmp_bytes: Option<Vec<u8>> = if img_path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.eq_ignore_ascii_case("bmp"))
        .unwrap_or(false)
    {
        fs::read(&img_path).ok()
    } else {
        #[cfg(target_os = "macos")]
        {
            let ts = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap_or_default()
                .as_nanos();
            let tmp_bmp = std::env::temp_dir().join(format!("agy_tune_{ts}_{}.bmp", std::process::id()));
            let ok = std::process::Command::new("/usr/bin/sips")
                .args([
                    "-Z",
                    "96",
                    "-s",
                    "format",
                    "bmp",
                    &img_path.to_string_lossy(),
                    "--out",
                    &tmp_bmp.to_string_lossy(),
                ])
                .stdout(std::process::Stdio::null())
                .stderr(std::process::Stdio::null())
                .status()
                .map(|s| s.success())
                .unwrap_or(false);
            let bytes = if ok { fs::read(&tmp_bmp).ok() } else { None };
            let _ = fs::remove_file(&tmp_bmp);
            bytes
        }
        #[cfg(not(target_os = "macos"))]
        {
            None
        }
    };

    for p in temp_files {
        if p.is_dir() {
            let _ = fs::remove_dir_all(&p);
        } else {
            let _ = fs::remove_file(&p);
        }
    }

    let Some(raw) = bmp_bytes else {
        return send_json(stream, "500 Internal Server Error", &json!({ "error": "Failed to decode media frame" }), cors);
    };
    let Some(mut result) = analyze_bmp_bytes(&raw) else {
        trim_working_set();
        return send_json(stream, "422 Unprocessable Entity", &json!({ "error": "Unsupported image format" }), cors);
    };
    drop(raw);
    trim_working_set();
    if let Some(obj) = result.as_object_mut() {
        obj.insert("ok".into(), Value::Bool(true));
        obj.insert("url".into(), Value::String(clean_rel.to_string()));
    }
    send_json(stream, "200 OK", &result, cors)
}

struct OptimizeSlotGuard {
    target: String,
}

impl OptimizeSlotGuard {
    fn lock() -> &'static Mutex<Option<String>> {
        static OPT_SLOT: std::sync::OnceLock<Mutex<Option<String>>> = std::sync::OnceLock::new();
        OPT_SLOT.get_or_init(|| Mutex::new(None))
    }

    fn try_acquire(file_name: &str) -> std::result::Result<Self, String> {
        let mut guard = Self::lock().lock().unwrap_or_else(|e| e.into_inner());
        if let Some(ref active) = *guard {
            if active == file_name {
                return Err("Video này đang được nén, vui lòng đợi xong".into());
            }
            return Err(format!("Đang nén video khác ({active}), hãy đợi vài giây"));
        }
        *guard = Some(file_name.to_string());
        Ok(Self {
            target: file_name.to_string(),
        })
    }
}

impl Drop for OptimizeSlotGuard {
    fn drop(&mut self) {
        if let Ok(mut guard) = Self::lock().lock() {
            if guard.as_deref() == Some(self.target.as_str()) {
                *guard = None;
            }
        }
    }
}

fn handle_optimize_media(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    query: &str,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
    md5_cache: &Md5Cache,
    cors: &str,
) -> Result<()> {
    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let body_bytes = match read_small_body(&mut reader, content_length, is_chunked, MAX_JSON_BODY) {
        Ok(b) => b,
        Err(msg) => return send_json(stream, "413 Payload Too Large", &json!({ "error": msg }), cors),
    };
    let mut target_input = parse_query_param(query, "url")
        .or_else(|| parse_query_param(query, "name"))
        .unwrap_or_default();
    let mut preset_key = parse_query_param(query, "preset").unwrap_or_else(|| "hevc4k".into());
    let mut max_dim: u32 = parse_query_param(query, "maxDim")
        .and_then(|v| v.parse::<u32>().ok())
        .map(|v| v.clamp(1920, 3840))
        .unwrap_or(3840);
    if !body_bytes.is_empty() {
        if let Ok(Value::Object(map)) = serde_json::from_slice::<Value>(&body_bytes) {
            if target_input.is_empty() {
                target_input = map
                    .get("url")
                    .or_else(|| map.get("name"))
                    .and_then(Value::as_str)
                    .unwrap_or("")
                    .to_string();
            }
            if let Some(p) = map.get("preset").and_then(Value::as_str) {
                if !p.trim().is_empty() {
                    preset_key = p.trim().to_string();
                }
            }
            if let Some(d) = map.get("maxDim").and_then(Value::as_u64) {
                max_dim = (d as u32).clamp(1920, 3840);
            }
        }
    }

    let file_name = normalize_user_media_file_name(&target_input);
    if file_name.is_empty() || get_media_kind(&file_name) != Some("video") {
        return send_json(stream, "400 Bad Request", &json!({ "error": "Invalid video target" }), cors);
    }
    let Some(resolved) = resolve_safe_subpath(&paths.user_media_dir, &file_name) else {
        return send_json(stream, "404 Not Found", &json!({ "error": "Video not found" }), cors);
    };
    let _opt_slot = match OptimizeSlotGuard::try_acquire(&file_name) {
        Ok(g) => g,
        Err(msg) => return send_json(stream, "409 Conflict", &json!({ "error": msg }), cors),
    };
    let orig_bytes = fs::metadata(&resolved)?.len();
    let is_smooth = matches!(preset_key.as_str(), "smooth60" | "smooth120");
    let _ = stream.set_write_timeout(Some(Duration::from_secs(if is_smooth { 240 } else { 120 })));

    #[cfg(not(target_os = "macos"))]
    {
        let _ = (&preset_key, is_smooth, md5_cache, orig_bytes);
        return send_json(
            stream,
            "501 Not Implemented",
            &json!({ "error": "Hardware video optimization requires macOS VideoToolbox" }),
            cors,
        );
    }

    #[cfg(target_os = "macos")]
    {
        let ts = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis();
        let tmp_out = paths
            .user_media_dir
            .join(format!(".opt_tmp_{ts}_{}.mp4", std::process::id()));

        let mut used_preset = "";
        let mut encoded_ok = false;

        if is_smooth {
            let helper_path = resolve_vt_smooth_binary(paths);
            let Some(bin) = helper_path else {
                return send_json(
                    stream,
                    "501 Not Implemented",
                    &json!({ "error": "Apple Silicon Optical Flow helper (agy-vt-smooth) chưa sẵn sàng" }),
                    cors,
                );
            };
            let target_fps = if preset_key == "smooth120" { "120" } else { "60" };
            let eff_dim = if preset_key == "smooth120" {
                max_dim.min(2560)
            } else {
                max_dim
            };
            let dim_str = eff_dim.to_string();
            let _ = fs::remove_file(&tmp_out);
            let out = std::process::Command::new(&bin)
                .args([
                    &resolved.to_string_lossy(),
                    &tmp_out.to_string_lossy(),
                    target_fps,
                    &dim_str,
                    "--loop",
                ])
                .output();
            match out {
                Ok(res) if res.status.success() => {
                    if fs::metadata(&tmp_out).map(|m| m.len() > 0).unwrap_or(false) {
                        used_preset = if preset_key == "smooth120" {
                            "VTFlow120fpsHEVC"
                        } else {
                            "VTFlow60fpsHEVC"
                        };
                        encoded_ok = true;
                    }
                }
                Ok(res) => {
                    let _ = fs::remove_file(&tmp_out);
                    let err_msg = String::from_utf8_lossy(&res.stderr).trim().to_string();
                    let short_err = if err_msg.is_empty() {
                        format!("Optical Flow {target_fps}fps failed (exit {:?})", res.status.code())
                    } else {
                        err_msg.lines().last().unwrap_or("Optical Flow failed").to_string()
                    };
                    return send_json(
                        stream,
                        "500 Internal Server Error",
                        &json!({ "error": short_err }),
                        cors,
                    );
                }
                Err(e) => {
                    let _ = fs::remove_file(&tmp_out);
                    return send_json(
                        stream,
                        "500 Internal Server Error",
                        &json!({ "error": format!("Failed to spawn agy-vt-smooth: {e}") }),
                        cors,
                    );
                }
            }
        } else {
            if !Path::new("/usr/bin/avconvert").is_file() {
                return send_json(
                    stream,
                    "501 Not Implemented",
                    &json!({ "error": "/usr/bin/avconvert not found" }),
                    cors,
                );
            }
            let presets: &[&str] = match preset_key.as_str() {
                "1080p" => &["Preset1920x1080"],
                "hevc4k" => &["PresetHEVC3840x2160", "PresetHEVC1920x1080"],
                "hevc1080p" if max_dim < 2400 => &["PresetHEVC1920x1080", "Preset1920x1080"],
                _ if max_dim >= 2400 => &["PresetHEVC3840x2160", "PresetHEVC1920x1080"],
                _ => &["PresetHEVC1920x1080", "Preset1920x1080"],
            };
            for &p in presets {
                let _ = fs::remove_file(&tmp_out);
                let status = std::process::Command::new("/usr/bin/avconvert")
                    .args([
                        "--source",
                        &resolved.to_string_lossy(),
                        "--output",
                        &tmp_out.to_string_lossy(),
                        "--preset",
                        p,
                        "--replace",
                    ])
                    .stdout(std::process::Stdio::null())
                    .stderr(std::process::Stdio::null())
                    .status();
                if status.map(|s| s.success()).unwrap_or(false) {
                    if fs::metadata(&tmp_out).map(|m| m.len() > 0).unwrap_or(false) {
                        used_preset = p;
                        encoded_ok = true;
                        break;
                    }
                }
            }
        }

        if !encoded_ok {
            let _ = fs::remove_file(&tmp_out);
            return send_json(
                stream,
                "500 Internal Server Error",
                &json!({ "error": if is_smooth { "Optical Flow encoder produced empty output" } else { "avconvert failed to encode video" } }),
                cors,
            );
        }

        let new_bytes = fs::metadata(&tmp_out).map(|m| m.len()).unwrap_or(orig_bytes);
        if new_bytes == 0 || (!is_smooth && new_bytes >= orig_bytes) {
            let _ = fs::remove_file(&tmp_out);
            return send_json(
                stream,
                "200 OK",
                &json!({
                    "ok": true,
                    "optimized": false,
                    "reason": "already_optimal",
                    "origBytes": orig_bytes,
                    "newBytes": orig_bytes,
                    "savedBytes": 0,
                    "savedPct": 0,
                    "preset": used_preset
                }),
                cors,
            );
        }

        let new_md5 = crate::md5::md5_file_streaming(&tmp_out)?;
        fs::rename(&tmp_out, &resolved)?;
        let new_meta_fs = fs::metadata(&resolved).ok();
        if let Some(ref meta) = new_meta_fs {
            let mut guard = md5_cache.lock().unwrap();
            guard.insert(
                resolved.to_string_lossy().into_owned(),
                (meta.len(), modified_ms(meta), new_md5),
            );
        }
        let new_vmeta = new_meta_fs
            .as_ref()
            .and_then(|m| cached_video_meta(&resolved, m.len(), modified_ms(m)));
        let saved_bytes = orig_bytes.saturating_sub(new_bytes);
        let saved_pct = if orig_bytes > 0 {
            ((saved_bytes as f64 * 100.0) / (orig_bytes as f64)).round() as u32
        } else {
            0
        };
        let media = scan_user_media(paths, md5_cache);
        let mut resp_obj = json!({
            "ok": true,
            "optimized": true,
            "url": format!("user_media/{}", percent_encode_component(&file_name)),
            "origBytes": orig_bytes,
            "newBytes": new_bytes,
            "savedBytes": saved_bytes,
            "savedPct": saved_pct,
            "preset": used_preset,
            "media": media
        });
        if let Some(vm) = new_vmeta {
            if let Ok(vm_val) = serde_json::to_value(vm) {
                if let Some(obj) = resp_obj.as_object_mut() {
                    obj.insert("videoMeta".into(), vm_val);
                }
            }
        }
        let res = send_json(stream, "200 OK", &resp_obj, cors);
        trim_working_set();
        res
    }
}

#[cfg(target_os = "macos")]
fn resolve_vt_smooth_binary(paths: &AppPaths) -> Option<PathBuf> {
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let sibling = dir.join("agy-vt-smooth");
            if sibling.is_file() {
                return Some(sibling);
            }
        }
    }
    let rel_bin = paths.root.join("target").join("release").join("agy-vt-smooth");
    if rel_bin.is_file() {
        return Some(rel_bin);
    }
    let src = paths.root.join("scripts").join("vt_smooth.m");
    if src.is_file() && Path::new("/usr/bin/clang").is_file() {
        if let Some(parent) = rel_bin.parent() {
            let _ = fs::create_dir_all(parent);
        }
        let ok = std::process::Command::new("/usr/bin/clang")
            .args([
                "-O3",
                "-fobjc-arc",
                "-framework", "Foundation",
                "-framework", "AVFoundation",
                "-framework", "VideoToolbox",
                "-framework", "CoreVideo",
                "-framework", "CoreMedia",
                "-framework", "CoreFoundation",
                &src.to_string_lossy(),
                "-o",
                &rel_bin.to_string_lossy(),
            ])
            .stdout(std::process::Stdio::null())
            .stderr(std::process::Stdio::null())
            .status()
            .map(|s| s.success())
            .unwrap_or(false);
        if ok && rel_bin.is_file() {
            return Some(rel_bin);
        }
    }
    None
}

fn handle_delete_media(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    query: &str,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
    md5_cache: &Md5Cache,
    cors: &str,
) -> Result<()> {
    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let body_bytes = match read_small_body(&mut reader, content_length, is_chunked, MAX_JSON_BODY) {
        Ok(b) => b,
        Err(msg) => return send_json(stream, "413 Payload Too Large", &json!({ "error": msg }), cors),
    };

    let mut target_input = parse_query_param(query, "name").unwrap_or_default();
    if target_input.is_empty() && !body_bytes.is_empty() {
        if let Ok(Value::Object(map)) = serde_json::from_slice::<Value>(&body_bytes) {
            target_input = map
                .get("url")
                .or_else(|| map.get("fileName"))
                .or_else(|| map.get("name"))
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_string();
        }
    }

    let file_name = normalize_user_media_file_name(&target_input);
    if file_name.is_empty() {
        return send_json(
            stream,
            "400 Bad Request",
            &json!({ "error": "Invalid media target" }),
            cors,
        );
    }

    let mut deleted_files = Vec::new();
    if paths.user_media_dir.is_dir() {
        if let Some(resolved) = resolve_safe_subpath(&paths.user_media_dir, &file_name) {
            if let Ok(target_meta) = fs::metadata(&resolved) {
                let target_size = target_meta.len();
                let target_md5 = cached_file_md5(&resolved, target_size, modified_ms(&target_meta), md5_cache).ok();
                if let Ok(entries) = fs::read_dir(&paths.user_media_dir) {
                    for entry in entries.flatten() {
                        let Ok(ft) = entry.file_type() else { continue };
                        if !ft.is_file() {
                            continue;
                        }
                        let candidate = entry.path();
                        let Ok(c_meta) = fs::metadata(&candidate) else { continue };
                        let same_file = fs::canonicalize(&candidate).ok().as_ref() == Some(&resolved);
                        let same_md5 = target_md5.as_ref().is_some_and(|t_md5| {
                            c_meta.len() == target_size
                                && cached_file_md5(&candidate, c_meta.len(), modified_ms(&c_meta), md5_cache)
                                    .ok()
                                    .as_ref()
                                    == Some(t_md5)
                        });
                        if same_file || same_md5 {
                            if fs::remove_file(&candidate).is_ok() {
                                let del_name = entry.file_name().to_string_lossy().into_owned();
                                let p_stem = poster_stem_for_file(&del_name);
                                if !p_stem.is_empty() {
                                    let _ = fs::remove_file(
                                        paths.user_media_dir.join(".posters").join(format!("{p_stem}.webp")),
                                    );
                                }
                                deleted_files.push(del_name);
                            }
                        }
                    }
                }
            }
        }
    }

    let mut deleted_set: HashSet<String> = deleted_files.iter().cloned().collect();
    deleted_set.insert(file_name);

    let cfg = read_config(&paths.config_json);
    let mut patch = Map::new();
    if let Some(v) = cfg.get("customWp").and_then(Value::as_str) {
        if deleted_set.contains(&normalize_user_media_file_name(v)) {
            patch.insert("customWp".into(), Value::String(String::new()));
        }
    }
    if let Some(v) = cfg.get("customVideo").and_then(Value::as_str) {
        if deleted_set.contains(&normalize_user_media_file_name(v)) {
            patch.insert("customVideo".into(), Value::String(String::new()));
        }
    }
    for arr_key in ["savedImages", "savedVideos"] {
        if let Some(Value::Array(arr)) = cfg.get(arr_key) {
            let filtered: Vec<Value> = arr
                .iter()
                .filter(|it| {
                    let u = it.get("url").and_then(Value::as_str).unwrap_or("");
                    !deleted_set.contains(&normalize_user_media_file_name(u))
                })
                .cloned()
                .collect();
            patch.insert(arr_key.into(), Value::Array(filtered));
        }
    }
    if !patch.is_empty() {
        let _ = save_config_merge(&paths.config_json, &patch);
    }

    let media = scan_user_media(paths, md5_cache);
    send_json(
        stream,
        "200 OK",
        &json!({ "ok": true, "deleted": deleted_files, "media": media }),
        cors,
    )
}

fn etag_matches(if_none_match: &str, etag: &str) -> bool {
    fn norm(s: &str) -> &str {
        let t = s.trim();
        t.strip_prefix("W/").unwrap_or(t)
    }
    if if_none_match.trim() == "*" {
        return true;
    }
    let norm_target = norm(etag);
    if_none_match
        .split(',')
        .any(|part| !part.trim().is_empty() && norm(part) == norm_target)
}

fn engine_cache_control(query: &str) -> &'static str {
    let has_v = query
        .split('&')
        .any(|kv| kv.strip_prefix("v=").is_some_and(|v| !v.is_empty()));
    if has_v {
        "public, max-age=31536000, immutable"
    } else {
        "public, max-age=86400"
    }
}

fn serve_engine_cached(
    stream: &mut TcpStream,
    paths: &AppPaths,
    dist_cache: &DistCache,
    rel: &str,
    file_path: &Path,
    if_none_match: Option<&str>,
    accept_gzip: bool,
    head_only: bool,
    cors: &str,
    cache_control: &str,
) -> Result<()> {
    let from_dist = file_path.starts_with(&paths.dist_dir)
        || fs::canonicalize(&paths.dist_dir)
            .ok()
            .is_some_and(|c| file_path.starts_with(c));
    let cached_hit: Option<(Arc<Vec<u8>>, Option<Arc<Vec<u8>>>, String, &'static str)> = if from_dist {
        if let Ok(mut guard) = dist_cache.lock() {
            guard.last_access = Instant::now();
            if guard.watcher.is_none() && paths.dist_dir.is_dir() {
                guard.watcher = crate::sys::DirWatcher::new(&paths.dist_dir);
            }
            if let Some(ref w) = guard.watcher {
                if w.poll_changed() {
                    guard.entries.clear();
                }
                guard.entries.get(rel).map(|e| {
                    (
                        Arc::clone(&e.bytes),
                        e.gzip_bytes.as_ref().map(Arc::clone),
                        e.etag.clone(),
                        e.mime,
                    )
                })
            } else if let Some(entry) = guard.entries.get(rel) {
                let fresh = fs::metadata(file_path).ok().is_some_and(|m| {
                    let mtime_ns = m
                        .modified()
                        .ok()
                        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                        .map(|d| d.as_nanos())
                        .unwrap_or(0);
                    m.len() as usize == entry.bytes.len() && mtime_ns == entry.mtime_ns
                });
                if fresh {
                    Some((
                        Arc::clone(&entry.bytes),
                        entry.gzip_bytes.as_ref().map(Arc::clone),
                        entry.etag.clone(),
                        entry.mime,
                    ))
                } else {
                    guard.entries.remove(rel);
                    None
                }
            } else {
                None
            }
        } else {
            None
        }
    } else {
        None
    };

    let (bytes, gzip_bytes, base_etag, mime) = if let Some(hit) = cached_hit {
        hit
    } else {
        let meta = fs::metadata(file_path)?;
        let size = meta.len();
        let mtime_ns = meta
            .modified()
            .ok()
            .and_then(|m| m.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_nanos())
            .unwrap_or(0);
        let etag = format!("\"{size:x}-{mtime_ns:x}\"");
        let mime = mime_for_path(file_path);
        let raw = fs::read(file_path)?;
        let gzip_bytes = make_cached_gzip(&raw);
        let bytes = Arc::new(raw);
        if from_dist {
            if let Ok(mut guard) = dist_cache.lock() {
                guard.entries.insert(
                    rel.to_string(),
                    CachedEngineAsset {
                        bytes: Arc::clone(&bytes),
                        gzip_bytes: gzip_bytes.as_ref().map(Arc::clone),
                        etag: etag.clone(),
                        mime,
                        mtime_ns,
                    },
                );
                // P38: Enforce soft byte budget by evicting cold non-hot entries first
                let mut total = dist_cache_total_bytes(&guard.entries);
                if total > DIST_CACHE_MAX_BYTES {
                    let evict_keys: Vec<String> = guard
                        .entries
                        .keys()
                        .filter(|k| k.as_str() != rel && !is_hot_dist_asset(k.as_str()))
                        .cloned()
                        .collect();
                    let mut evicted = false;
                    for k in evict_keys {
                        if total <= DIST_CACHE_MAX_BYTES {
                            break;
                        }
                        if let Some(old) = guard.entries.remove(&k) {
                            total = total.saturating_sub(old.bytes.len() + old.gzip_bytes.as_ref().map_or(0, |g| g.len()));
                            evicted = true;
                        }
                    }
                    if evicted {
                        guard.entries.shrink_to_fit();
                    }
                }
            }
            trim_working_set();
        }
        (bytes, gzip_bytes, etag, mime)
    };

    let use_gz = accept_gzip && gzip_bytes.is_some();
    let etag = if use_gz {
        format!("{}-gz\"", base_etag.trim_end_matches('"'))
    } else {
        base_etag
    };

    if let Some(inm) = if_none_match {
        if etag_matches(inm, &etag) {
            let hdr = format!(
                "HTTP/1.1 304 Not Modified\r\n{cors}ETag: {etag}\r\nVary: Accept-Encoding\r\nCache-Control: {cache_control}\r\nContent-Length: 0\r\n\r\n"
            );
            stream.write_all(hdr.as_bytes())?;
            return Ok(());
        }
    }

    let body: &[u8] = if use_gz {
        gzip_bytes.as_deref().map(Vec::as_slice).unwrap_or(&bytes)
    } else {
        &bytes
    };
    let size = body.len();
    let enc_hdr = if use_gz { "Content-Encoding: gzip\r\n" } else { "" };
    let hdr = format!(
        "HTTP/1.1 200 OK\r\n{cors}Accept-Ranges: bytes\r\n{enc_hdr}Vary: Accept-Encoding\r\nETag: {etag}\r\nCache-Control: {cache_control}\r\nContent-Length: {size}\r\nContent-Type: {mime}\r\n\r\n"
    );
    stream.write_all(hdr.as_bytes())?;
    if !head_only {
        stream.write_all(body)?;
    }
    Ok(())
}

fn serve_file(
    stream: &mut TcpStream,
    file_path: &Path,
    range_hdr: Option<&str>,
    if_none_match: Option<&str>,
    head_only: bool,
    cors: &str,
) -> Result<()> {
    let mut file = File::open(file_path)?;
    let meta = file.metadata()?;
    let size = meta.len();
    let mtime_ns = meta
        .modified()
        .ok()
        .and_then(|m| m.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    let etag = format!("\"{size:x}-{mtime_ns:x}\"");
    let mime = mime_for_path(file_path);

    if range_hdr.is_none() {
        if let Some(inm) = if_none_match {
            if etag_matches(inm, &etag) {
                let hdr = format!(
                    "HTTP/1.1 304 Not Modified\r\n{cors}ETag: {etag}\r\nCache-Control: public, max-age=86400\r\nContent-Length: 0\r\n\r\n"
                );
                stream.write_all(hdr.as_bytes())?;
                return Ok(());
            }
        }
    }

    if let Some(range_val) = range_hdr {
        if let Some(spec) = range_val.trim().strip_prefix("bytes=") {
            let mut parts = spec.splitn(2, '-');
            let start_str = parts.next().unwrap_or("").trim();
            let end_str = parts.next().unwrap_or("").trim();
            let parsed = if start_str.is_empty() {
                // Suffix range: bytes=-N
                end_str.parse::<u64>().ok().and_then(|suffix| {
                    if suffix == 0 || size == 0 {
                        None
                    } else {
                        let s = size.saturating_sub(suffix);
                        Some((s, size - 1))
                    }
                })
            } else {
                start_str.parse::<u64>().ok().and_then(|s| {
                    if s >= size {
                        None
                    } else if end_str.is_empty() {
                        Some((s, size - 1))
                    } else {
                        end_str
                            .parse::<u64>()
                            .ok()
                            .filter(|&e| e >= s && e < size)
                            .map(|e| (s, e))
                    }
                })
            };

            let Some((start, end)) = parsed else {
                let hdr = format!(
                    "HTTP/1.1 416 Range Not Satisfiable\r\n{cors}Content-Range: bytes */{size}\r\nContent-Length: 0\r\n\r\n"
                );
                stream.write_all(hdr.as_bytes())?;
                return Ok(());
            };

            let len = end - start + 1;
            let hdr = format!(
                "HTTP/1.1 206 Partial Content\r\n{cors}Content-Range: bytes {start}-{end}/{size}\r\nAccept-Ranges: bytes\r\nETag: {etag}\r\nCache-Control: public, max-age=86400\r\nContent-Length: {len}\r\nContent-Type: {mime}\r\n\r\n"
            );
            stream.write_all(hdr.as_bytes())?;
            if !head_only {
                stream_file_range(&mut file, stream, start, len)?;
            }
            return Ok(());
        }
    }

    let hdr = format!(
        "HTTP/1.1 200 OK\r\n{cors}Accept-Ranges: bytes\r\nETag: {etag}\r\nCache-Control: public, max-age=86400\r\nContent-Length: {size}\r\nContent-Type: {mime}\r\n\r\n"
    );
    stream.write_all(hdr.as_bytes())?;
    if !head_only {
        stream_file_range(&mut file, stream, 0, size)?;
    }
    Ok(())
}

#[cfg(target_os = "macos")]
fn sendfile_macos_exact(
    file: &File,
    stream: &TcpStream,
    mut offset: u64,
    mut remaining: u64,
) -> std::io::Result<u64> {
    use std::os::unix::io::AsRawFd;
    extern "C" {
        fn sendfile(
            fd: std::ffi::c_int,
            s: std::ffi::c_int,
            offset: i64,
            len: *mut i64,
            hdtr: *mut std::ffi::c_void,
            flags: std::ffi::c_int,
        ) -> std::ffi::c_int;
    }
    let fd = file.as_raw_fd();
    let sock = stream.as_raw_fd();
    let mut total_sent = 0u64;
    while remaining > 0 {
        let mut chunk = remaining.min(16 * 1024 * 1024) as i64;
        let rc = unsafe { sendfile(fd, sock, offset as i64, &mut chunk, std::ptr::null_mut(), 0) };
        if chunk > 0 {
            let sent = chunk as u64;
            offset += sent;
            remaining = remaining.saturating_sub(sent);
            total_sent += sent;
        }
        if rc == 0 {
            if chunk == 0 {
                break;
            }
            continue;
        }
        let err = std::io::Error::last_os_error();
        match err.raw_os_error() {
            Some(4) => continue, // EINTR
            Some(35) => {
                // EAGAIN: retry if partial progress was made
                if chunk == 0 {
                    return Err(err);
                }
                continue;
            }
            _ => return Err(err),
        }
    }
    Ok(total_sent)
}

fn stream_file_range(
    file: &mut File,
    stream: &mut TcpStream,
    start: u64,
    len: u64,
) -> Result<()> {
    if len == 0 {
        return Ok(());
    }
    #[cfg(target_os = "macos")]
    {
        match sendfile_macos_exact(file, stream, start, len) {
            Ok(_) => return Ok(()),
            Err(e) if matches!(e.raw_os_error(), Some(22 | 38 | 45)) => {
                // EINVAL / ENOTSOCK / ENOTSUP: fallback cleanly to buffered stream copy
            }
            Err(e) => return Err(e.into()),
        }
    }
    file.seek(SeekFrom::Start(start))?;
    stream_copy_exact(file, stream, len)
}

fn stream_copy_exact(file: &mut File, stream: &mut TcpStream, mut remaining: u64) -> Result<()> {
    let mut buf = [0u8; 32 * 1024];
    while remaining > 0 {
        let want = (remaining as usize).min(buf.len());
        let n = file.read(&mut buf[..want])?;
        if n == 0 {
            break;
        }
        stream.write_all(&buf[..n])?;
        remaining -= n as u64;
    }
    Ok(())
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct TelemetryPayload {
    ok: bool,
    cpu_pct: Option<u8>,
    mem_used_mb: u64,
    mem_total_mb: u64,
    mem_cached_mb: u64,
    mem_compressed_mb: u64,
    mem_free_mb: u64,
    battery_pct: Option<u8>,
    charging: bool,
    low_power: bool,
    thermal_level: u8,
    net_rx_kbps: Option<u32>,
    net_tx_kbps: Option<u32>,
    agy_ram_mb: u64,
    agy_proc_count: u16,
    daemon_ram_kb: u64,
}

impl TelemetryPayload {
    #[inline]
    fn from_sys(t: crate::sys::SystemTelemetry) -> Self {
        Self {
            ok: true,
            cpu_pct: t.cpu_pct,
            mem_used_mb: t.mem_used_mb,
            mem_total_mb: t.mem_total_mb,
            mem_cached_mb: t.mem_cached_mb,
            mem_compressed_mb: t.mem_compressed_mb,
            mem_free_mb: t.mem_free_mb,
            battery_pct: t.battery_pct,
            charging: t.charging,
            low_power: t.low_power,
            thermal_level: t.thermal_level,
            net_rx_kbps: t.net_rx_kbps,
            net_tx_kbps: t.net_tx_kbps,
            agy_ram_mb: t.agy_ram_mb,
            agy_proc_count: t.agy_proc_count,
            daemon_ram_kb: t.daemon_ram_kb,
        }
    }
}

fn user_media_dir_signature(dir: &Path) -> String {
    let Ok(entries) = fs::read_dir(dir) else {
        return String::new();
    };
    let mut rows: Vec<(String, u64, u64)> = Vec::new();
    for entry in entries.flatten() {
        let Ok(ft) = entry.file_type() else { continue };
        if !ft.is_file() {
            continue;
        }
        let name = entry.file_name().to_string_lossy().into_owned();
        if name.starts_with('.') || get_media_kind(&name).is_none() {
            continue;
        }
        if let Ok(meta) = entry.metadata() {
            rows.push((name, meta.len(), modified_ms(&meta)));
        }
    }
    rows.sort_by(|a, b| a.0.cmp(&b.0));
    let mut out = String::with_capacity(rows.len() * 32);
    for (n, sz, mt) in rows {
        out.push_str(&n);
        out.push(':');
        out.push_str(&sz.to_string());
        out.push(':');
        out.push_str(&mt.to_string());
        out.push('|');
    }
    out
}

struct SseSlotGuard {
    counter: Arc<AtomicUsize>,
}

impl SseSlotGuard {
    fn try_acquire(counter: &Arc<AtomicUsize>, max_clients: usize) -> Option<Self> {
        let mut cur = counter.load(Ordering::Relaxed);
        loop {
            if cur >= max_clients {
                return None;
            }
            match counter.compare_exchange_weak(cur, cur + 1, Ordering::SeqCst, Ordering::Relaxed) {
                Ok(_) => return Some(Self { counter: Arc::clone(counter) }),
                Err(next) => cur = next,
            }
        }
    }
}

impl Drop for SseSlotGuard {
    fn drop(&mut self) {
        self.counter.fetch_sub(1, Ordering::SeqCst);
    }
}

fn write_sse_event_buf<T: serde::Serialize + ?Sized>(
    stream: &mut TcpStream,
    buf: &mut Vec<u8>,
    event_name: &str,
    data: &T,
) -> std::io::Result<()> {
    buf.clear();
    let _ = write!(buf, "event: {event_name}\ndata: ");
    if serde_json::to_writer(&mut *buf, data).is_err() {
        buf.extend_from_slice(b"{}");
    }
    buf.extend_from_slice(b"\n\n");
    stream.write_all(buf)?;
    stream.flush()
}

fn handle_sse_events(
    stream: &mut TcpStream,
    paths: &AppPaths,
    md5_cache: &Md5Cache,
    cors: &str,
    shutdown: &AtomicBool,
    sse_wake: &(Mutex<bool>, Condvar),
    _slot: SseSlotGuard,
) -> Result<()> {
    let sse_cors = cors
        .replace("Connection: close\r\n", "")
        .replace("Connection: keep-alive\r\n", "")
        .replace("Keep-Alive: timeout=1, max=16\r\n", "");
    let hdr = format!(
        "HTTP/1.1 200 OK\r\n{sse_cors}Content-Type: text/event-stream; charset=utf-8\r\nCache-Control: no-cache\r\nConnection: keep-alive\r\nX-Accel-Buffering: no\r\n\r\n"
    );
    stream.set_write_timeout(Some(Duration::from_secs(5)))?;
    stream.write_all(hdr.as_bytes())?;
    stream.flush()?;

    let mut sse_buf: Vec<u8> = Vec::with_capacity(512);
    let mut last_t = crate::sys::system_telemetry();
    if write_sse_event_buf(stream, &mut sse_buf, "telemetry", &TelemetryPayload::from_sys(last_t)).is_err() {
        return Ok(());
    }
    let mut last_media_sig = user_media_dir_signature(&paths.user_media_dir);
    let media_watcher = crate::sys::DirWatcher::new(&paths.user_media_dir);
    let mut last_push = std::time::Instant::now();

    while !shutdown.load(Ordering::Relaxed) {
        let mut media_dirty = false;
        if let Some(ref w) = media_watcher {
            // Single 2.5s kqueue wait (10x fewer wakeups than 250ms polling; 0ms latency on media change)
            if w.wait_changed(Duration::from_millis(2500)) {
                media_dirty = true;
            }
        } else if let Ok(guard) = sse_wake.0.lock() {
            if !*guard {
                let _ = sse_wake.1.wait_timeout(guard, Duration::from_millis(2500));
            }
        }
        if shutdown.load(Ordering::Relaxed) {
            return Ok(());
        }

        if media_dirty || media_watcher.is_none() {
            let cur_media_sig = user_media_dir_signature(&paths.user_media_dir);
            if cur_media_sig != last_media_sig {
                last_media_sig = cur_media_sig;
                let media = scan_user_media(paths, md5_cache);
                if write_sse_event_buf(stream, &mut sse_buf, "media", &media).is_err() {
                    return Ok(());
                }
            }
        }

        let cur_t = crate::sys::system_telemetry();
        let cpu_delta = match (cur_t.cpu_pct, last_t.cpu_pct) {
            (Some(a), Some(b)) => a.abs_diff(b) >= 6,
            (a, b) => a != b,
        };
        let ram_delta = cur_t.agy_ram_mb.abs_diff(last_t.agy_ram_mb) >= 48
            || cur_t.mem_used_mb.abs_diff(last_t.mem_used_mb) >= 256
            || cur_t.mem_cached_mb.abs_diff(last_t.mem_cached_mb) >= 256;
        let urgent = cur_t.thermal_level != last_t.thermal_level
            || cur_t.low_power != last_t.low_power
            || cur_t.charging != last_t.charging
            || cur_t.battery_pct != last_t.battery_pct;
        let heartbeat = last_push.elapsed() >= Duration::from_secs(10);

        if urgent || cpu_delta || ram_delta || heartbeat {
            last_t = cur_t;
            last_push = std::time::Instant::now();
            if write_sse_event_buf(stream, &mut sse_buf, "telemetry", &TelemetryPayload::from_sys(cur_t)).is_err() {
                return Ok(());
            }
        }
    }
    Ok(())
}

fn handle_connection(
    mut stream: TcpStream,
    paths: &Arc<AppPaths>,
    md5_cache: &Md5Cache,
    dist_cache: &DistCache,
    media_port: u16,
    auth_token: Option<&str>,
    shutdown: &Arc<AtomicBool>,
    sse_wake: &Arc<(Mutex<bool>, Condvar)>,
    sse_clients: &Arc<AtomicUsize>,
) -> Result<()> {
    const MAX_KEEPALIVE_REQS: usize = 16;
    const MAX_SSE_CLIENTS: usize = 6;

    stream.set_write_timeout(Some(Duration::from_secs(30)))?;
    let _ = stream.set_nodelay(true);

    let mut pending: Vec<u8> = Vec::with_capacity(2048);
    let mut tmp = [0u8; 2048];

    for req_idx in 0..MAX_KEEPALIVE_REQS {
        if shutdown.load(Ordering::Relaxed) {
            return Ok(());
        }
        if req_idx <= 1 {
            let read_timeout = if req_idx == 0 {
                Duration::from_secs(15)
            } else {
                Duration::from_millis(250)
            };
            stream.set_read_timeout(Some(read_timeout))?;
        }

        let header_end = loop {
            if let Some(pos) = pending.windows(4).position(|w| w == b"\r\n\r\n") {
                break pos;
            }
            if pending.len() > 32 * 1024 {
                let cors = cors_headers(None, media_port, false);
                return send_text(&mut stream, "431 Request Header Fields Too Large", "Headers too large", &cors);
            }
            match stream.read(&mut tmp) {
                Ok(0) => return Ok(()),
                Ok(n) => pending.extend_from_slice(&tmp[..n]),
                Err(e)
                    if req_idx > 0
                        && matches!(
                            e.kind(),
                            std::io::ErrorKind::WouldBlock
                                | std::io::ErrorKind::TimedOut
                                | std::io::ErrorKind::ConnectionReset
                                | std::io::ErrorKind::UnexpectedEof
                        ) =>
                {
                    return Ok(());
                }
                Err(e) => return Err(e.into()),
            }
        };

        let header_str = String::from_utf8_lossy(&pending[..header_end]).into_owned();
        let leftover = if pending.len() > header_end + 4 {
            pending.split_off(header_end + 4)
        } else {
            Vec::new()
        };
        pending.clear();

        let mut lines = header_str.lines();
        let req_line = lines.next().unwrap_or("");
        let mut req_parts = req_line.split_whitespace();
        let method = req_parts.next().unwrap_or("");
        let target = req_parts.next().unwrap_or("/");
        let version = req_parts.next().unwrap_or("HTTP/1.1");

        let mut content_length: Option<u64> = None;
        let mut is_chunked = false;
        let mut range_hdr: Option<String> = None;
        let mut if_none_match_hdr: Option<String> = None;
        let mut origin_hdr: Option<String> = None;
        let mut token_hdr: Option<String> = None;
        let mut conn_hdr: Option<String> = None;
        let mut accept_gzip = false;

        for line in lines {
            if let Some((k, v)) = line.split_once(':') {
                let key = k.trim();
                let val = v.trim();
                if key.eq_ignore_ascii_case("content-length") {
                    content_length = val.parse::<u64>().ok();
                } else if key.eq_ignore_ascii_case("transfer-encoding")
                    && val.to_ascii_lowercase().contains("chunked")
                {
                    is_chunked = true;
                } else if key.eq_ignore_ascii_case("range") {
                    range_hdr = Some(val.to_string());
                } else if key.eq_ignore_ascii_case("if-none-match") {
                    if_none_match_hdr = Some(val.to_string());
                } else if key.eq_ignore_ascii_case("origin") {
                    origin_hdr = Some(val.to_string());
                } else if key.eq_ignore_ascii_case("x-agy-token") {
                    token_hdr = Some(val.to_string());
                } else if key.eq_ignore_ascii_case("connection") {
                    conn_hdr = Some(val.to_ascii_lowercase());
                } else if key.eq_ignore_ascii_case("accept-encoding")
                    && val.to_ascii_lowercase().contains("gzip")
                {
                    accept_gzip = true;
                }
            }
        }

        let (raw_path, query) = target.split_once('?').unwrap_or((target, ""));
        if method == "GET" && raw_path == "/health" {
            return send_health_fast(&mut stream, origin_hdr.as_deref(), media_port);
        }
        let pathname = percent_decode(raw_path, false);

        let client_wants_ka = if version.eq_ignore_ascii_case("HTTP/1.0") {
            conn_hdr.as_deref().is_some_and(|c| c.contains("keep-alive"))
        } else {
            !conn_hdr.as_deref().is_some_and(|c| c.contains("close"))
        };
        let keep_alive = client_wants_ka
            && req_idx + 1 < MAX_KEEPALIVE_REQS
            && matches!(method, "GET" | "HEAD" | "OPTIONS")
            && pathname != "/events";
        let cors = cors_headers(origin_hdr.as_deref(), media_port, keep_alive);
        let cors_close = cors_headers(origin_hdr.as_deref(), media_port, false);

        if method == "OPTIONS" {
            if let Some(ref origin) = origin_hdr {
                if !is_allowed_origin(origin, media_port) {
                    return send_text(&mut stream, "403 Forbidden", "Forbidden origin", &cors_close);
                }
            }
            let hdr = format!("HTTP/1.1 204 No Content\r\n{cors}Content-Length: 0\r\n\r\n");
            stream.write_all(hdr.as_bytes())?;
            if keep_alive {
                pending = leftover;
                continue;
            }
            return Ok(());
        }

        let is_protected = (method == "GET"
            && (pathname == "/user_media_list"
                || pathname == "/sys_telemetry"
                || pathname == "/sys_processes"
                || pathname == "/events"
                || pathname == "/local_ports"
                || pathname == "/config_history"))
            || (method == "POST"
                && (pathname == "/upload"
                    || pathname == "/delete_media"
                    || pathname == "/save_poster"
                    || pathname == "/analyze_media"
                    || pathname == "/optimize_media"
                    || pathname == "/rollback_config"
                    || pathname == "/trim_ram"));
        if is_protected {
            if let Some(ref origin) = origin_hdr {
                if !is_allowed_origin(origin, media_port) {
                    return send_json(
                        &mut stream,
                        "403 Forbidden",
                        &json!({ "error": "Forbidden origin" }),
                        &cors_close,
                    );
                }
            }
            if let Some(expected) = auth_token {
                let query_token = if pathname == "/events" {
                    parse_query_param(query, "token")
                } else {
                    None
                };
                let provided = token_hdr.as_deref().or(query_token.as_deref());
                let authorized = provided
                    .map(|got| ct_eq(got.as_bytes(), expected.as_bytes()))
                    .unwrap_or(false);
                if !authorized {
                    return send_json(
                        &mut stream,
                        "403 Forbidden",
                        &json!({ "error": "Unauthorized" }),
                        &cors_close,
                    );
                }
            }
        }

        if method == "GET" && pathname == "/events" {
            let Some(slot) = SseSlotGuard::try_acquire(sse_clients, MAX_SSE_CLIENTS) else {
                return send_json(
                    &mut stream,
                    "503 Service Unavailable",
                    &json!({ "error": "Too many SSE clients" }),
                    &cors_close,
                );
            };
            let p_sse = Arc::clone(paths);
            let c_sse = Arc::clone(md5_cache);
            let sh_sse = Arc::clone(shutdown);
            let sw_sse = Arc::clone(sse_wake);
            let _ = thread::Builder::new()
                .name("agy-media-sse".into())
                .stack_size(256 * 1024)
                .spawn(move || {
                    let _ = handle_sse_events(&mut stream, &p_sse, &c_sse, &cors_close, &sh_sse, &sw_sse, slot);
                });
            return Ok(());
        }

        if method == "GET" && pathname == "/sys_power" {
            send_json(
                &mut stream,
                "200 OK",
                &json!({
                    "ok": true,
                    "lowPower": crate::sys::is_low_power_mode(),
                    "thermalLevel": crate::sys::thermal_pressure_level()
                }),
                &cors,
            )?;
            if keep_alive {
                pending = leftover;
                continue;
            }
            return Ok(());
        }

        if method == "GET" && pathname == "/sys_telemetry" {
            let payload = TelemetryPayload::from_sys(crate::sys::system_telemetry());
            let mut body = Vec::with_capacity(256);
            serde_json::to_writer(&mut body, &payload)?;
            send_json_bytes(&mut stream, "200 OK", &body, &cors)?;
            if keep_alive {
                if !leftover.is_empty() {
                    pending = leftover;
                }
                continue;
            }
            return Ok(());
        }

        if method == "GET" && pathname == "/sys_processes" {
            let fresh = parse_query_param(query, "fresh").as_deref() == Some("1");
            let procs = if fresh {
                crate::sys::top_processes_fresh(6)
            } else {
                crate::sys::top_processes(6)
            };
            let t = if fresh {
                crate::sys::system_telemetry_fresh()
            } else {
                crate::sys::system_telemetry()
            };
            send_json(
                &mut stream,
                "200 OK",
                &json!({
                    "ok": true,
                    "processes": procs,
                    "agyRamMb": t.agy_ram_mb,
                    "agyProcCount": t.agy_proc_count,
                    "daemonRamKb": t.daemon_ram_kb,
                    "memUsedMb": t.mem_used_mb,
                    "memTotalMb": t.mem_total_mb,
                    "memCachedMb": t.mem_cached_mb,
                    "memCompressedMb": t.mem_compressed_mb,
                    "memFreeMb": t.mem_free_mb,
                    "cpuPct": t.cpu_pct,
                    "thermalLevel": t.thermal_level
                }),
                &cors,
            )?;
            if keep_alive {
                pending = leftover;
                continue;
            }
            return Ok(());
        }

        if method == "POST" && pathname == "/trim_ram" {
            let mut reader = BodyReader {
                stream: &mut stream,
                leftover,
                pos: 0,
            };
            let _ = read_small_body(&mut reader, content_length, is_chunked, MAX_JSON_BODY);
            let deep = parse_query_param(query, "deep").as_deref() == Some("1");
            let sys_purge = parse_query_param(query, "sys").as_deref() == Some("1");
            let before_kb = crate::sys::process_memory_stats(std::process::id())
                .map(|m| m.working_set_kb)
                .unwrap_or(0);
            let before_t = if deep || sys_purge {
                Some(crate::sys::system_telemetry_fresh())
            } else {
                None
            };
            prune_glass_cache(&paths.themes_dir.join(".glass_cache"), 12);
            prune_glass_cache(&paths.themes_dir.join(".sketch_cache"), 16);
            if let Ok(mut guard) = md5_cache.lock() {
                if deep || guard.len() > 64 {
                    guard.clear();
                    guard.shrink_to_fit();
                }
            }
            if let Ok(mut guard) = dist_cache.lock() {
                guard.entries.clear();
                guard.entries.shrink_to_fit();
            }
            trim_working_set();
            let cdp_rep = if deep {
                Some(crate::cdp::purge_open_pages_memory())
            } else {
                None
            };
            // Optional opt-in macOS System Purge: Touch ID / Admin prompt that broadcasts kernel-wide memory pressure + drops disk/purgeable caches
            let mut sys_purge_ok = false;
            let mut sys_purge_cancelled = false;
            let mut sys_purge_err: Option<String> = None;
            if sys_purge {
                #[cfg(target_os = "macos")]
                {
                    let script = r#"do shell script "/usr/bin/memory_pressure -S -l warn -s 2 >/dev/null 2>&1; /bin/sleep 0.4; /usr/sbin/purge >/dev/null 2>&1" with prompt "Antigravity Themed — Giải phóng RAM toàn máy macOS (Memory Pressure + Disk Cache Purge)" with administrator privileges"#;
                    match std::process::Command::new("/usr/bin/osascript")
                        .args(["-e", script])
                        .output()
                    {
                        Ok(out) => {
                            if out.status.success() {
                                sys_purge_ok = true;
                            } else {
                                let err_txt = String::from_utf8_lossy(&out.stderr);
                                if err_txt.contains("-128") || err_txt.to_lowercase().contains("cancel") {
                                    sys_purge_cancelled = true;
                                } else {
                                    let first_line = err_txt
                                        .lines()
                                        .find(|l| !l.trim().is_empty())
                                        .unwrap_or("System purge command failed")
                                        .trim();
                                    let clean: String = first_line.chars().take(140).collect();
                                    sys_purge_err = Some(clean);
                                }
                            }
                        }
                        Err(e) => {
                            let clean: String = format!("osascript error: {e}").chars().take(140).collect();
                            sys_purge_err = Some(clean);
                        }
                    }
                }
                #[cfg(not(target_os = "macos"))]
                {
                    sys_purge_err = Some("System purge is only supported on macOS".to_string());
                }
            }
            if sys_purge_ok {
                std::thread::sleep(Duration::from_millis(350));
            } else if deep {
                std::thread::sleep(Duration::from_millis(120));
            }
            let after_t = if deep || sys_purge {
                Some(crate::sys::system_telemetry_fresh())
            } else {
                None
            };
            sse_wake.1.notify_all();
            let after_kb = crate::sys::process_memory_stats(std::process::id())
                .map(|m| m.working_set_kb)
                .unwrap_or(0);
            let mut body = json!({
                "ok": true,
                "beforeKb": before_kb,
                "afterKb": after_kb,
                "freedKb": before_kb.saturating_sub(after_kb)
            });
            if let Some(obj) = body.as_object_mut() {
                if let Some(cr) = cdp_rep {
                    obj.insert("pages".into(), cr["pages"].clone());
                    obj.insert("targets".into(), cr["targets"].clone());
                    obj.insert("pressureCount".into(), cr["pressureCount"].clone());
                    obj.insert("heapBeforeMb".into(), cr["heapBeforeMb"].clone());
                    obj.insert("heapAfterMb".into(), cr["heapAfterMb"].clone());
                    obj.insert("heapFreedMb".into(), cr["heapFreedMb"].clone());
                }
                if let (Some(bt), Some(at)) = (before_t, after_t) {
                    obj.insert("agyBeforeMb".into(), json!(bt.agy_ram_mb));
                    obj.insert("agyAfterMb".into(), json!(at.agy_ram_mb));
                    obj.insert("agyFreedMb".into(), json!(bt.agy_ram_mb.saturating_sub(at.agy_ram_mb)));
                    if sys_purge {
                        obj.insert("sysPurgeRequested".into(), Value::Bool(true));
                        obj.insert("sysPurgeOk".into(), Value::Bool(sys_purge_ok));
                        obj.insert("sysPurgeCancelled".into(), Value::Bool(sys_purge_cancelled));
                        if let Some(ref err_s) = sys_purge_err {
                            obj.insert("sysPurgeErr".into(), json!(err_s));
                        }
                        obj.insert("sysBeforeMb".into(), json!(bt.mem_used_mb));
                        obj.insert("sysAfterMb".into(), json!(at.mem_used_mb));
                        obj.insert("sysFreedMb".into(), json!(bt.mem_used_mb.saturating_sub(at.mem_used_mb)));
                        obj.insert("cacheBeforeMb".into(), json!(bt.mem_cached_mb));
                        obj.insert("cacheAfterMb".into(), json!(at.mem_cached_mb));
                        obj.insert("cacheFreedMb".into(), json!(bt.mem_cached_mb.saturating_sub(at.mem_cached_mb)));
                        obj.insert("freeBeforeMb".into(), json!(bt.mem_free_mb));
                        obj.insert("freeAfterMb".into(), json!(at.mem_free_mb));
                        obj.insert("freeGainedMb".into(), json!(at.mem_free_mb.saturating_sub(bt.mem_free_mb)));
                        obj.insert("compressedBeforeMb".into(), json!(bt.mem_compressed_mb));
                        obj.insert("compressedAfterMb".into(), json!(at.mem_compressed_mb));
                    }
                    obj.insert(
                        "telemetry".into(),
                        json!({
                            "cpuPct": at.cpu_pct,
                            "memUsedMb": at.mem_used_mb,
                            "memTotalMb": at.mem_total_mb,
                            "memCachedMb": at.mem_cached_mb,
                            "memCompressedMb": at.mem_compressed_mb,
                            "memFreeMb": at.mem_free_mb,
                            "agyRamMb": at.agy_ram_mb,
                            "agyProcCount": at.agy_proc_count,
                            "daemonRamKb": at.daemon_ram_kb,
                            "thermalLevel": at.thermal_level
                        }),
                    );
                }
            }
            return send_json(&mut stream, "200 OK", &body, &cors_close);
        }

        if method == "GET" && pathname == "/local_ports" {
            let ports = crate::sys::list_local_listening_ports(media_port);
            send_json(
                &mut stream,
                "200 OK",
                &json!({ "ok": true, "ports": ports }),
                &cors,
            )?;
            if keep_alive {
                pending = leftover;
                continue;
            }
            return Ok(());
        }

        if method == "GET" && pathname == "/config_history" {
            let snaps = list_config_snapshots(&paths.config_json);
            send_json(
                &mut stream,
                "200 OK",
                &json!({ "ok": true, "snapshots": snaps }),
                &cors,
            )?;
            if keep_alive {
                pending = leftover;
                continue;
            }
            return Ok(());
        }

        if method == "POST" && pathname == "/rollback_config" {
            let mut reader = BodyReader {
                stream: &mut stream,
                leftover,
                pos: 0,
            };
            let body_bytes = match read_small_body(&mut reader, content_length, is_chunked, MAX_JSON_BODY) {
                Ok(b) => b,
                Err(msg) => return send_json(&mut stream, "413 Payload Too Large", &json!({ "error": msg }), &cors_close),
            };
            let mut req_id = parse_query_param(query, "id").unwrap_or_default();
            if req_id.is_empty() && !body_bytes.is_empty() {
                if let Ok(Value::Object(map)) = serde_json::from_slice::<Value>(&body_bytes) {
                    req_id = map.get("id").and_then(Value::as_str).unwrap_or("").to_string();
                }
            }
            let target = if req_id.trim().is_empty() { None } else { Some(req_id.as_str()) };
            return match rollback_config_snapshot(&paths.config_json, target) {
                Ok((restored_id, cfg)) => {
                    let snaps = list_config_snapshots(&paths.config_json);
                    send_json(
                        &mut stream,
                        "200 OK",
                        &json!({
                            "ok": true,
                            "restoredId": restored_id,
                            "config": Value::Object(cfg),
                            "remainingCount": snaps.len()
                        }),
                        &cors_close,
                    )
                }
                Err(e) => send_json(
                    &mut stream,
                    "404 Not Found",
                    &json!({ "ok": false, "error": e.to_string() }),
                    &cors_close,
                ),
            };
        }

        if method == "GET" && pathname == "/user_media_list" {
            let mut val = scan_user_media(paths, md5_cache);
            if let Some(obj) = val.as_object_mut() {
                obj.insert("ok".into(), Value::Bool(true));
            }
            send_json(&mut stream, "200 OK", &val, &cors)?;
            if keep_alive {
                pending = leftover;
                continue;
            }
            return Ok(());
        }

        if method == "POST" && pathname == "/upload" {
            return handle_upload(
                &mut stream,
                leftover,
                query,
                content_length,
                is_chunked,
                paths,
                md5_cache,
                &cors_close,
            );
        }

        if method == "POST" && pathname == "/delete_media" {
            return handle_delete_media(
                &mut stream,
                leftover,
                query,
                content_length,
                is_chunked,
                paths,
                md5_cache,
                &cors_close,
            );
        }

        if method == "POST" && pathname == "/save_poster" {
            return handle_save_poster(
                &mut stream,
                leftover,
                query,
                content_length,
                is_chunked,
                paths,
                &cors_close,
            );
        }

        if method == "POST" && pathname == "/analyze_media" {
            return handle_analyze_media(
                &mut stream,
                leftover,
                query,
                content_length,
                is_chunked,
                paths,
                &cors_close,
            );
        }

        if method == "POST" && pathname == "/optimize_media" {
            return handle_optimize_media(
                &mut stream,
                leftover,
                query,
                content_length,
                is_chunked,
                paths,
                md5_cache,
                &cors_close,
            );
        }

        if (method == "GET" || method == "HEAD") && pathname == "/glass_backdrop" {
            handle_glass_backdrop(
                &mut stream,
                query,
                if_none_match_hdr.as_deref(),
                method == "HEAD",
                paths,
                &cors,
            )?;
            if keep_alive {
                pending = leftover;
                continue;
            }
            return Ok(());
        }

        if (method == "GET" || method == "HEAD") && pathname == "/sketch_contours" {
            handle_sketch_contours(
                &mut stream,
                query,
                if_none_match_hdr.as_deref(),
                method == "HEAD",
                paths,
                &cors,
            )?;
            if keep_alive {
                pending = leftover;
                continue;
            }
            return Ok(());
        }

        if method == "GET" || method == "HEAD" {
            let head_only = method == "HEAD";
            if let Some(rel) = pathname.strip_prefix("/engine/") {
                if matches!(rel, "theme_payload.js" | "studio.js" | "boot.js" | "reveal.js" | "palette.js" | "reader.js" | "jarvis.js" | "tools.js" | "ambient.js" | "inspect.js" | "pet.js" | "extras.js" | "base.css" | "reader.css" | "studio.css" | "jarvis.css" | "pet.css" | "overlays.css" | "home.css") {
                    let engine_path = resolve_safe_subpath(&paths.dist_dir, rel)
                        .or_else(|| resolve_safe_subpath(&paths.root.join("engine"), rel));
                    if let Some(file_path) = engine_path {
                        if range_hdr.is_none() {
                            serve_engine_cached(
                                &mut stream,
                                paths,
                                dist_cache,
                                rel,
                                &file_path,
                                if_none_match_hdr.as_deref(),
                                accept_gzip,
                                head_only,
                                &cors,
                                engine_cache_control(query),
                            )?;
                        } else {
                            serve_file(
                                &mut stream,
                                &file_path,
                                range_hdr.as_deref(),
                                if_none_match_hdr.as_deref(),
                                head_only,
                                &cors,
                            )?;
                        }
                        if keep_alive {
                            pending = leftover;
                            continue;
                        }
                        return Ok(());
                    }
                }
            }
            let resolved = if let Some(rel) = pathname.strip_prefix("/assets/") {
                resolve_safe_subpath(&paths.themes_assets_dir, rel)
            } else if let Some(rel) = pathname.strip_prefix("/user_media/") {
                resolve_safe_subpath(&paths.user_media_dir, rel)
            } else {
                None
            };

            if let Some(file_path) = resolved {
                serve_file(
                    &mut stream,
                    &file_path,
                    range_hdr.as_deref(),
                    if_none_match_hdr.as_deref(),
                    head_only,
                    &cors,
                )?;
                if keep_alive {
                    pending = leftover;
                    continue;
                }
                return Ok(());
            }
        }

        return send_text(&mut stream, "404 Not Found", "Not found", &cors_close);
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn http_raw(port: u16, req_bytes: &[u8]) -> (u16, String, Vec<u8>) {
        let mut s = TcpStream::connect(("127.0.0.1", port)).unwrap();
        s.set_read_timeout(Some(Duration::from_secs(3))).unwrap();
        s.write_all(req_bytes).unwrap();
        let mut resp = Vec::new();
        s.read_to_end(&mut resp).unwrap();
        let pos = resp.windows(4).position(|w| w == b"\r\n\r\n").unwrap();
        let hdr = String::from_utf8_lossy(&resp[..pos]).into_owned();
        let status: u16 = hdr
            .lines()
            .next()
            .unwrap()
            .split_whitespace()
            .nth(1)
            .unwrap()
            .parse()
            .unwrap();
        (status, hdr, resp[pos + 4..].to_vec())
    }

    #[test]
    fn serves_assets_and_http_range_206_and_blocks_traversal() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_media_range_{stamp}"));
        let assets = root.join("themes").join("assets");
        fs::create_dir_all(&assets).unwrap();
        fs::write(assets.join("sample.mp4"), b"0123456789ABCDEF").unwrap();
        fs::write(root.join("secret.txt"), b"nope").unwrap();

        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(paths, cache, 0).unwrap();
        let port = srv.port();

        let (st_ok, hdr_ok, body_ok) = http_raw(
            port,
            format!("GET /assets/sample.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_ok, 200);
        assert!(hdr_ok.contains("Content-Type: video/mp4"));
        assert_eq!(body_ok, b"0123456789ABCDEF");
        let etag = hdr_ok
            .lines()
            .find_map(|l| l.strip_prefix("ETag: "))
            .expect("ETag header should be present")
            .trim()
            .to_string();
        let (st_304, _, body_304) = http_raw(
            port,
            format!("GET /assets/sample.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nIf-None-Match: {etag}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_304, 304);
        assert!(body_304.is_empty());

        let (st_part, hdr_part, body_part) = http_raw(
            port,
            format!("GET /assets/sample.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nRange: bytes=2-7\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_part, 206);
        assert!(hdr_part.contains("Content-Range: bytes 2-7/16"));
        assert_eq!(body_part, b"234567");

        let (st_bad_range, _, _) = http_raw(
            port,
            format!("GET /assets/sample.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nRange: bytes=99-120\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_bad_range, 416);

        let (st_trav, _, _) = http_raw(
            port,
            format!("GET /assets/../../secret.txt HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_trav, 404);

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn upload_dedup_list_and_delete_media_roundtrip() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_media_upload_{stamp}"));
        fs::create_dir_all(root.join("themes").join("user_media")).unwrap();
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), cache, 0).unwrap();
        let port = srv.port();

        let payload = b"FAKE_MP4_STREAM_PAYLOAD_1234567890";
        let req1 = [
            format!(
                "POST /upload?name=furina%20clip.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                payload.len()
            )
            .into_bytes(),
            payload.to_vec(),
        ]
        .concat();
        let (st1, _, b1) = http_raw(port, &req1);
        assert_eq!(st1, 200);
        let j1: Value = serde_json::from_slice(&b1).unwrap();
        assert_eq!(j1["ok"], true);
        assert_eq!(j1["duplicate"], false);
        assert_eq!(j1["kind"], "video");
        let url1 = j1["url"].as_str().unwrap().to_string();

        // Save reference in theme_config.json to verify delete_media cleans config too
        let mut cfg_patch = Map::new();
        cfg_patch.insert("customVideo".into(), Value::String(url1.clone()));
        save_config_merge(&paths.config_json, &cfg_patch).unwrap();

        // Duplicate upload must return duplicate: true and not write a second file
        let (st2, _, b2) = http_raw(port, &req1);
        assert_eq!(st2, 200);
        let j2: Value = serde_json::from_slice(&b2).unwrap();
        assert_eq!(j2["duplicate"], true);
        assert_eq!(j2["url"], url1);

        // List endpoint returns 1 video
        let (st_list, _, b_list) = http_raw(
            port,
            format!("GET /user_media_list HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_list, 200);
        let j_list: Value = serde_json::from_slice(&b_list).unwrap();
        assert_eq!(j_list["videos"].as_array().unwrap().len(), 1);

        // Delete endpoint removes file & clears customVideo in config
        let del_body = serde_json::to_vec(&json!({ "url": url1 })).unwrap();
        let req_del = [
            format!(
                "POST /delete_media HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                del_body.len()
            )
            .into_bytes(),
            del_body,
        ]
        .concat();
        let (st_del, _, b_del) = http_raw(port, &req_del);
        assert_eq!(st_del, 200);
        let j_del: Value = serde_json::from_slice(&b_del).unwrap();
        assert_eq!(j_del["media"]["videos"].as_array().unwrap().len(), 0);
        let cfg_after = read_config(&paths.config_json);
        assert_eq!(cfg_after.get("customVideo"), Some(&Value::String(String::new())));

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn analyzes_bmp_color_and_luminance_profiles() {
        fn make_bmp(w: u32, h: u32, r: u8, g: u8, b: u8) -> Vec<u8> {
            let stride = ((w * 3) + 3) & !3;
            let px_size = stride * h;
            let file_size = 54 + px_size;
            let mut out = vec![0u8; file_size as usize];
            out[0] = b'B';
            out[1] = b'M';
            out[2..6].copy_from_slice(&file_size.to_le_bytes());
            out[10..14].copy_from_slice(&54u32.to_le_bytes());
            out[14..18].copy_from_slice(&40u32.to_le_bytes());
            out[18..22].copy_from_slice(&(w as i32).to_le_bytes());
            out[22..26].copy_from_slice(&(h as i32).to_le_bytes());
            out[26..28].copy_from_slice(&1u16.to_le_bytes());
            out[28..30].copy_from_slice(&24u16.to_le_bytes());
            for y in 0..h {
                for x in 0..w {
                    let p = (54 + y * stride + x * 3) as usize;
                    out[p] = b;
                    out[p + 1] = g;
                    out[p + 2] = r;
                }
            }
            out
        }

        // Bright glowing ice-cyan scene -> high dimming & custom cyan accent
        let bright = analyze_bmp_bytes(&make_bmp(24, 16, 90, 220, 255)).expect("analyze bright cyan");
        let bright_dim = bright["profile"]["dimming"].as_u64().unwrap();
        assert!(bright_dim >= 60, "bright scene should get >=60% dim, got {bright_dim}");
        assert_eq!(bright["profile"]["uiPalette"].as_str(), Some("custom"));

        // Dark calm cobalt night sky -> lower dimming & storm_indigo
        let dark = analyze_bmp_bytes(&make_bmp(24, 16, 20, 32, 82)).expect("analyze dark cobalt");
        let dark_dim = dark["profile"]["dimming"].as_u64().unwrap();
        assert!(dark_dim < bright_dim, "dark scene dim ({dark_dim}) should be lower than bright ({bright_dim})");
        assert_eq!(dark["profile"]["uiPalette"].as_str(), Some("storm_indigo"));
    }

    #[test]
    fn optimize_slot_guard_prevents_concurrent_runs() {
        let g1 = OptimizeSlotGuard::try_acquire("clip_a.mp4").expect("first acquire should succeed");
        assert!(OptimizeSlotGuard::try_acquire("clip_a.mp4").is_err(), "duplicate same-file run must block");
        assert!(OptimizeSlotGuard::try_acquire("clip_b.mp4").is_err(), "concurrent encode must block");
        drop(g1);
        let g2 = OptimizeSlotGuard::try_acquire("clip_b.mp4").expect("acquire after RAII drop should succeed");
        drop(g2);
    }

    #[test]
    fn parses_synthetic_mp4_moov_metadata() {
        fn mp4_box(btype: &[u8; 4], payload: &[u8]) -> Vec<u8> {
            let mut out = Vec::with_capacity(8 + payload.len());
            out.extend_from_slice(&((8 + payload.len()) as u32).to_be_bytes());
            out.extend_from_slice(btype);
            out.extend_from_slice(payload);
            out
        }
        // mvhd v0: timescale=1000, duration=10000 (10s)
        let mut mvhd_p = vec![0u8; 24];
        mvhd_p[12..16].copy_from_slice(&1000u32.to_be_bytes());
        mvhd_p[16..20].copy_from_slice(&10000u32.to_be_bytes());
        // hdlr: vide
        let mut hdlr_p = vec![0u8; 16];
        hdlr_p[8..12].copy_from_slice(b"vide");
        // mdhd v0: timescale=60000, duration=600000 (10s)
        let mut mdhd_p = vec![0u8; 24];
        mdhd_p[12..16].copy_from_slice(&60000u32.to_be_bytes());
        mdhd_p[16..20].copy_from_slice(&600000u32.to_be_bytes());
        // stsd: 1 entry, fourcc = hvc1, width=1920, height=1080
        let mut stsd_p = vec![0u8; 64];
        stsd_p[4..8].copy_from_slice(&1u32.to_be_bytes());
        stsd_p[8..12].copy_from_slice(&56u32.to_be_bytes());
        stsd_p[12..16].copy_from_slice(b"hvc1");
        stsd_p[40..42].copy_from_slice(&1920u16.to_be_bytes());
        stsd_p[42..44].copy_from_slice(&1080u16.to_be_bytes());
        // stsz: sample_count=600 (60 fps over 10s)
        let mut stsz_p = vec![0u8; 12];
        stsz_p[8..12].copy_from_slice(&600u32.to_be_bytes());

        let stbl = mp4_box(b"stbl", &[mp4_box(b"stsd", &stsd_p), mp4_box(b"stsz", &stsz_p)].concat());
        let minf = mp4_box(b"minf", &stbl);
        let mdia = mp4_box(b"mdia", &[mp4_box(b"hdlr", &hdlr_p), mp4_box(b"mdhd", &mdhd_p), minf].concat());
        let trak = mp4_box(b"trak", &mdia);
        let moov_payload = [mp4_box(b"mvhd", &mvhd_p), trak].concat();

        let meta = parse_moov_metadata(&moov_payload, 8_000_000).expect("should parse synthetic moov");
        assert_eq!(meta.width, 1920);
        assert_eq!(meta.height, 1080);
        assert_eq!(meta.res_label, "1080p");
        assert_eq!(meta.fps, 60);
        assert_eq!(meta.codec, "HEVC");
        assert_eq!(meta.duration_sec, 10.0);
        assert!(!meta.heavy);
    }

    #[test]
    fn glass_backdrop_blurs_caches_and_wcag_guards_bright_media() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_glass_test_{stamp}"));
        let um = root.join("themes").join("user_media");
        fs::create_dir_all(&um).unwrap();

        // Build a 32x24 high-contrast checkerboard BMP (white & bright teal)
        let w = 32usize;
        let h = 24usize;
        let mut rgb = vec![0u8; w * h * 3];
        for y in 0..h {
            for x in 0..w {
                let p = (y * w + x) * 3;
                if (x + y) % 2 == 0 {
                    rgb[p] = 250;
                    rgb[p + 1] = 252;
                    rgb[p + 2] = 255;
                } else {
                    rgb[p] = 40;
                    rgb[p + 1] = 225;
                    rgb[p + 2] = 210;
                }
            }
        }
        let bmp = encode_bmp_24(&rgb, w, h);
        // Verify WCAG guard & multi-color fields on bright media
        let analyzed = analyze_bmp_bytes(&bmp).expect("analyze bright checkerboard");
        assert!(analyzed["analysis"]["secondaryHex"].as_str().unwrap_or("").starts_with('#'));
        assert!(analyzed["analysis"]["textContrast"].as_f64().unwrap_or(0.0) >= 7.0);
        assert!(analyzed["analysis"]["accentContrast"].as_f64().unwrap_or(0.0) >= 4.5);
        assert_eq!(analyzed["analysis"]["wcagGrade"].as_str(), Some("AAA"));

        // Verify pure-Rust 3-pass box blur smooths variance without panicking
        let mut blurred = rgb.clone();
        box_blur_rgb_3pass(&mut blurred, w, h, 3);
        let center_diff = blurred[(12 * w + 16) * 3].abs_diff(blurred[(12 * w + 17) * 3]);
        assert!(center_diff < 20, "checkerboard should blur smoothly, diff={center_diff}");

        // Serve via /glass_backdrop and verify 200 -> ETag -> 304
        fs::write(um.join("check.bmp"), &bmp).unwrap();
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start_with_token(Arc::clone(&paths), cache, 0, Some("tok123".into())).unwrap();
        let port = srv.port();

        let (st1, hdr1, body1) = http_raw(
            port,
            format!("GET /glass_backdrop?src=user_media/check.bmp&blur=4&rgb=10,12,18&alpha=0.5 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st1, 200);
        assert!(!body1.is_empty());
        let etag = hdr1
            .lines()
            .find_map(|l| l.strip_prefix("ETag: "))
            .expect("glass backdrop ETag")
            .trim()
            .to_string();

        let (st304, _, body304) = http_raw(
            port,
            format!("GET /glass_backdrop?src=user_media/check.bmp&blur=4&rgb=10,12,18&alpha=0.5 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nIf-None-Match: {etag}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st304, 304);
        assert!(body304.is_empty());

        // SSE auth enforcement: missing token -> 403, valid ?token -> 200 text/event-stream + initial telemetry event
        let (st_no_tok, _, _) = http_raw(
            port,
            format!("GET /events HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_no_tok, 403);

        let mut s = TcpStream::connect(("127.0.0.1", port)).unwrap();
        s.set_read_timeout(Some(Duration::from_secs(3))).unwrap();
        s.write_all(
            format!("GET /events?token=tok123 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\n\r\n").as_bytes(),
        )
        .unwrap();
        let mut buf = [0u8; 2048];
        let mut collected = String::new();
        for _ in 0..4 {
            match s.read(&mut buf) {
                Ok(0) => break,
                Ok(n) => {
                    collected.push_str(&String::from_utf8_lossy(&buf[..n]));
                    if collected.contains("event: telemetry") && collected.contains("\n\n") {
                        break;
                    }
                }
                Err(_) => break,
            }
        }
        drop(s);
        assert!(collected.contains("200 OK"), "SSE expected 200 OK, got: {collected}");
        assert!(collected.contains("text/event-stream"), "SSE content-type missing");
        assert!(collected.contains("event: telemetry"), "SSE initial telemetry missing");

        // Sketch contours endpoint: 200 AGYS binary -> strong ETag -> 304 Not Modified
        let (st_sk, hdr_sk, body_sk) = http_raw(
            port,
            format!("GET /sketch_contours?src=user_media/check.bmp&aspect=1.5&pos=50%25%2050%25 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_sk, 200);
        assert!(body_sk.starts_with(b"AGYS"), "expected AGYS header");
        assert!(crate::sketch::decode_agys_summary(&body_sk).is_some());
        let sk_etag = hdr_sk
            .lines()
            .find_map(|l| l.strip_prefix("ETag: "))
            .expect("sketch ETag")
            .trim()
            .to_string();
        assert!(!sk_etag.starts_with("W/"), "strong ETag expected, got {sk_etag}");
        let (st_sk304, _, body_sk304) = http_raw(
            port,
            format!("GET /sketch_contours?src=user_media/check.bmp&aspect=1.5&pos=50%25%2050%25 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nIf-None-Match: {sk_etag}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_sk304, 304);
        assert!(body_sk304.is_empty());

        // HTTP/1.1 Keep-Alive reuse: 2 sequential GETs over a single TcpStream
        let mut ka = TcpStream::connect(("127.0.0.1", port)).unwrap();
        ka.set_read_timeout(Some(Duration::from_secs(3))).unwrap();
        ka.write_all(
            format!("GET /sys_power HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: keep-alive\r\n\r\nGET /sys_power HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        ).unwrap();
        let mut ka_resp = Vec::new();
        ka.read_to_end(&mut ka_resp).unwrap();
        let ka_txt = String::from_utf8_lossy(&ka_resp);
        assert_eq!(ka_txt.matches("HTTP/1.1 200 OK").count(), 2, "expected 2 responses on 1 keep-alive socket: {ka_txt}");
        assert!(ka_txt.contains("Connection: keep-alive"));

        // Protected /sys_processes and /trim_ram auth checks
        let (st_p403, _, _) = http_raw(
            port,
            format!("GET /sys_processes HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_p403, 403);
        let (st_p200, _, body_p200) = http_raw(
            port,
            format!("GET /sys_processes?fresh=1 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nX-Agy-Token: tok123\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_p200, 200);
        let jp: Value = serde_json::from_slice(&body_p200).unwrap();
        assert_eq!(jp["ok"], true);
        assert!(jp["processes"].is_array());
        assert!(jp["memCachedMb"].is_u64());
        assert!(jp["memCompressedMb"].is_u64());
        assert!(jp["memFreeMb"].is_u64());

        let (st_t403, _, _) = http_raw(
            port,
            format!("POST /trim_ram HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_t403, 403);
        let (st_t200, _, body_t200) = http_raw(
            port,
            format!("POST /trim_ram HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nX-Agy-Token: tok123\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_t200, 200);
        let jt: Value = serde_json::from_slice(&body_t200).unwrap();
        assert_eq!(jt["ok"], true);
        assert!(jt["afterKb"].is_u64());

        // In-memory dist/ asset cache + kqueue auto-invalidation on file update
        fs::create_dir_all(&paths.dist_dir).unwrap();
        let css_path = paths.dist_dir.join("base.css");
        fs::write(&css_path, b"body{color:#fff}").unwrap();
        let (st_c1, hdr_c1, body_c1) = http_raw(
            port,
            format!("GET /engine/base.css HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_c1, 200);
        assert_eq!(body_c1, b"body{color:#fff}");
        assert!(hdr_c1.contains("text/css"));
        let css_etag = hdr_c1
            .lines()
            .find_map(|l| l.strip_prefix("ETag: "))
            .expect("base.css ETag")
            .trim()
            .to_string();
        let (st_c304, _, _) = http_raw(
            port,
            format!("GET /engine/base.css HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nIf-None-Match: {css_etag}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_c304, 304);
        // Atomic replacement / rewrite in dist/ triggers kqueue invalidation
        let css_tmp = paths.dist_dir.join("base.css.tmp");
        fs::write(&css_tmp, b"body{color:#000;opacity:1}").unwrap();
        fs::rename(&css_tmp, &css_path).unwrap();
        let (st_c2, _, body_c2) = http_raw(
            port,
            format!("GET /engine/base.css HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_c2, 200);
        assert_eq!(body_c2, b"body{color:#000;opacity:1}");

        // Pre-compressed gzip RAM cache + Content-Encoding + Vary + distinct ETag/304
        let big_css = "body{color:#fff;background:#000;}\n".repeat(60);
        fs::write(&css_tmp, big_css.as_bytes()).unwrap();
        fs::rename(&css_tmp, &css_path).unwrap();
        let (st_gz, hdr_gz, body_gz) = http_raw(
            port,
            format!("GET /engine/base.css HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nAccept-Encoding: gzip\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_gz, 200);
        assert!(hdr_gz.contains("Content-Encoding: gzip"));
        assert!(hdr_gz.contains("Vary: Accept-Encoding"));
        assert!(body_gz.len() < big_css.len() / 2);
        let gz_etag = hdr_gz
            .lines()
            .find_map(|l| l.strip_prefix("ETag: "))
            .expect("gzip ETag")
            .trim()
            .to_string();
        let (st_gz304, _, _) = http_raw(
            port,
            format!("GET /engine/base.css HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nAccept-Encoding: gzip\r\nIf-None-Match: {gz_etag}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_gz304, 304);

        // Zero-copy sendfile(2) verification: full 200 OK & mid-file 206 Range on 12 KiB binary
        let big_bin: Vec<u8> = (0..12288usize).map(|i| ((i * 37 + 13) & 0xff) as u8).collect();
        fs::write(paths.user_media_dir.join("sendfile_check.mp4"), &big_bin).unwrap();
        let (st_sf1, _, body_sf1) = http_raw(
            port,
            format!("GET /user_media/sendfile_check.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_sf1, 200);
        assert_eq!(body_sf1, big_bin);
        let (st_sf2, hdr_sf2, body_sf2) = http_raw(
            port,
            format!("GET /user_media/sendfile_check.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nRange: bytes=1024-5119\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_sf2, 206);
        assert!(hdr_sf2.contains("Content-Range: bytes 1024-5119/12288"));
        assert_eq!(body_sf2, &big_bin[1024..5120]);

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn cold_boot_preload_adapts_to_jarvis_mode() {
        let normal = cold_boot_preload_assets(false);
        assert_eq!(normal.len(), 3);
        assert!(normal.contains(&("base.css", "text/css; charset=utf-8")));
        assert!(normal.contains(&("reader.css", "text/css; charset=utf-8")));
        assert!(normal.contains(&("reader.js", "application/javascript; charset=utf-8")));

        let jarvis = cold_boot_preload_assets(true);
        assert_eq!(jarvis.len(), 5);
        assert!(jarvis.contains(&("reader.js", "application/javascript; charset=utf-8")));
        assert!(jarvis.contains(&("jarvis.css", "text/css; charset=utf-8")));
        assert!(jarvis.contains(&("jarvis.js", "application/javascript; charset=utf-8")));
    }

    #[test]
    fn tiered_dist_cache_eviction_keeps_hot_then_flushes_all() {
        let root = std::env::temp_dir().join(format!(
            "agy_tiered_{}_{}",
            std::process::id(),
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        fs::create_dir_all(&paths.dist_dir).unwrap();
        let md5_cache: Md5Cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), Arc::clone(&md5_cache), 0).unwrap();

        let mk_entry = || CachedEngineAsset {
            bytes: Arc::new(b"body{}".to_vec()),
            gzip_bytes: None,
            etag: "\"1\"".to_string(),
            mime: "text/css; charset=utf-8",
            mtime_ns: 1,
        };
        {
            let mut g = srv.dist_cache.lock().unwrap();
            for name in ["base.css", "reader.css", "studio.js", "overlays.css"] {
                g.entries.insert(name.to_string(), mk_entry());
            }
            g.last_access = Instant::now() - Duration::from_secs(75);
        }
        md5_cache
            .lock()
            .unwrap()
            .insert("vid.mp4".into(), (100, 1, "abc".into()));

        // Soft idle (60s..300s): retains base.css + reader.css, drops cold lazy assets, keeps Md5Cache
        let soft_removed = srv.evict_tiered_idle(Duration::from_secs(60), Duration::from_secs(300));
        assert_eq!(soft_removed, 2);
        {
            let g = srv.dist_cache.lock().unwrap();
            assert!(g.entries.contains_key("base.css"));
            assert!(g.entries.contains_key("reader.css"));
            assert!(!g.entries.contains_key("studio.js"));
            assert!(!g.entries.contains_key("overlays.css"));
            drop(g);
        }
        assert_eq!(md5_cache.lock().unwrap().len(), 1);

        // Deep idle (>=300s): flushes both DistCache and Md5Cache completely
        {
            let mut g = srv.dist_cache.lock().unwrap();
            g.last_access = Instant::now() - Duration::from_secs(320);
        }
        let deep_removed = srv.evict_tiered_idle(Duration::from_secs(60), Duration::from_secs(300));
        assert_eq!(deep_removed, 3);
        assert!(srv.dist_cache.lock().unwrap().entries.is_empty());
        assert!(md5_cache.lock().unwrap().is_empty());

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn health_fast_path_zero_alloc_and_cors() {
        let root = std::env::temp_dir().join(format!(
            "agy_health_{}_{}",
            std::process::id(),
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let md5_cache: Md5Cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), md5_cache, 0).unwrap();
        let port = srv.port();

        let (st1, hdr1, body1) = http_raw(
            port,
            format!("GET /health HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\n\r\n").as_bytes(),
        );
        assert_eq!(st1, 200);
        assert!(hdr1.contains("Content-Length: 11"));
        assert!(hdr1.contains("Vary: Origin"));
        assert_eq!(body1, b"{\"ok\":true}");

        let origin = format!("http://127.0.0.1:{port}");
        let req2 = format!(
            "GET /health HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nOrigin: {origin}\r\n\r\n"
        );
        let (st2, hdr2, body2) = http_raw(port, req2.as_bytes());
        assert_eq!(st2, 200);
        assert!(hdr2.contains(&format!("Access-Control-Allow-Origin: {origin}")));
        assert_eq!(body2, b"{\"ok\":true}");

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn engine_theme_payload_served_from_dist_cache_with_gzip_and_etag() {
        let root = std::env::temp_dir().join(format!(
            "agy_tp_gz_{}_{}",
            std::process::id(),
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        fs::create_dir_all(&paths.dist_dir).unwrap();
        let big_js = "(()=>{console.log('agy-theme-payload');})();\n".repeat(45);
        fs::write(paths.dist_dir.join("theme_payload.js"), big_js.as_bytes()).unwrap();

        let md5_cache: Md5Cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), md5_cache, 0).unwrap();
        let port = srv.port();

        let (st1, hdr1, body1) = http_raw(
            port,
            format!("GET /engine/theme_payload.js HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nAccept-Encoding: gzip\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st1, 200);
        assert!(hdr1.contains("Content-Encoding: gzip"));
        assert!(body1.len() < big_js.len() / 2);
        let etag = hdr1
            .lines()
            .find_map(|l| l.strip_prefix("ETag: "))
            .expect("theme_payload ETag")
            .trim()
            .to_string();

        let (st304, _, _) = http_raw(
            port,
            format!("GET /engine/theme_payload.js HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nAccept-Encoding: gzip\r\nIf-None-Match: {etag}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st304, 304);

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn dist_cache_enforces_byte_budget_keeping_hot_assets() {
        let root = std::env::temp_dir().join(format!(
            "agy_budget_{}_{}",
            std::process::id(),
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        fs::create_dir_all(&paths.dist_dir).unwrap();
        let huge = vec![b'a'; 400 * 1024];
        fs::write(paths.dist_dir.join("base.css"), b"body{color:#fff}").unwrap();
        fs::write(paths.dist_dir.join("reader.css"), b"body{margin:0}").unwrap();
        fs::write(paths.dist_dir.join("studio.js"), &huge).unwrap();
        fs::write(paths.dist_dir.join("palette.js"), &huge).unwrap();
        fs::write(paths.dist_dir.join("inspect.js"), &huge).unwrap();

        let md5_cache: Md5Cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), md5_cache, 0).unwrap();
        let port = srv.port();

        for name in ["base.css", "reader.css", "studio.js", "palette.js", "inspect.js"] {
            let (st, _, _) = http_raw(
                port,
                format!("GET /engine/{name} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
            );
            assert_eq!(st, 200);
        }

        let g = srv.dist_cache.lock().unwrap();
        assert!(g.entries.contains_key("base.css"));
        assert!(g.entries.contains_key("reader.css"));
        assert!(g.entries.contains_key("inspect.js"));
        assert!(dist_cache_total_bytes(&g.entries) <= DIST_CACHE_MAX_BYTES + huge.len());
        assert!(g.entries.len() < 5, "expected at least one cold asset evicted, remaining={}", g.entries.len());
        drop(g);

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn test_engine_cache_control_helper() {
        assert_eq!(
            engine_cache_control("v=abc123"),
            "public, max-age=31536000, immutable"
        );
        assert_eq!(
            engine_cache_control("foo=1&v=9f2"),
            "public, max-age=31536000, immutable"
        );
        assert_eq!(engine_cache_control(""), "public, max-age=86400");
        assert_eq!(engine_cache_control("v="), "public, max-age=86400");
        assert_eq!(engine_cache_control("foo=bar"), "public, max-age=86400");
    }

    #[test]
    fn engine_versioned_query_uses_immutable_cache_control() {
        let root = std::env::temp_dir().join(format!(
            "agy_imm_{}_{}",
            std::process::id(),
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        fs::create_dir_all(&paths.dist_dir).unwrap();
        fs::write(paths.dist_dir.join("base.css"), b"body{color:#fff}").unwrap();

        let md5_cache: Md5Cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), md5_cache, 0).unwrap();
        let port = srv.port();

        let (st1, hdr1, _) = http_raw(
            port,
            format!("GET /engine/base.css?v=test123 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st1, 200);
        assert!(
            hdr1.contains("Cache-Control: public, max-age=31536000, immutable"),
            "unexpected headers for versioned asset: {hdr1}"
        );
        let etag = hdr1
            .lines()
            .find_map(|l| l.strip_prefix("ETag: "))
            .expect("base.css ETag")
            .trim()
            .to_string();

        let (st304, hdr304, _) = http_raw(
            port,
            format!("GET /engine/base.css?v=test123 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nIf-None-Match: {etag}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st304, 304);
        assert!(hdr304.contains("Cache-Control: public, max-age=31536000, immutable"));

        let (st2, hdr2, _) = http_raw(
            port,
            format!("GET /engine/base.css HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st2, 200);
        assert!(
            hdr2.contains("Cache-Control: public, max-age=86400\r\n"),
            "unexpected headers for unversioned asset: {hdr2}"
        );

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn sys_telemetry_returns_camel_case_json() {
        let root = std::env::temp_dir().join(format!(
            "agy_tel_{}_{}",
            std::process::id(),
            SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos()
        ));
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let md5_cache: Md5Cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), md5_cache, 0).unwrap();
        let port = srv.port();

        let (st, hdr, body) = http_raw(
            port,
            format!("GET /sys_telemetry HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st, 200, "hdr={hdr}");
        assert!(hdr.contains("Content-Type: application/json"), "hdr={hdr}");
        let v: Value = serde_json::from_slice(&body).expect("valid sys_telemetry json");
        assert_eq!(v.get("ok").and_then(|x| x.as_bool()), Some(true));
        for key in [
            "cpuPct",
            "memUsedMb",
            "memTotalMb",
            "batteryPct",
            "charging",
            "lowPower",
            "thermalLevel",
            "netRxKbps",
            "netTxKbps",
            "agyRamMb",
            "agyProcCount",
            "daemonRamKb",
        ] {
            assert!(v.get(key).is_some(), "missing key {key} in {v}");
        }

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }
}
