//! Pure-Rust Local HTTP Media Server for Antigravity Themed (Dark Studio Edition).
//! Serves `/assets/*` and `/user_media/*` with 64 KiB streaming + HTTP `Range` (206),
//! plus `/user_media_list`, `/upload` (64 KiB streaming MD5 dedup), and `/delete_media`.

use crate::config::{read_config, save_config_merge};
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
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::thread::{self, JoinHandle};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const MAX_UPLOAD_BYTES: u64 = 100 * 1024 * 1024;
const MAX_JSON_BODY: usize = 64 * 1024;
const STREAM_CHUNK: usize = 64 * 1024;

pub type Md5Cache = Arc<Mutex<HashMap<String, (u64, u64, String)>>>;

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

pub struct MediaServer {
    port: u16,
    auth_token: Option<String>,
    shutdown: Arc<AtomicBool>,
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
        let token_arc = Arc::new(auth_token.clone());
        let handle = thread::Builder::new()
            .name("agy-media-http".into())
            .stack_size(256 * 1024)
            .spawn(move || {
                loop {
                    match listener.accept() {
                        Ok((stream, _)) => {
                            if flag.load(Ordering::Relaxed) {
                                break;
                            }
                            let p = Arc::clone(&paths);
                            let c = Arc::clone(&md5_cache);
                            let t = Arc::clone(&token_arc);
                            let _ = thread::Builder::new()
                                .name("agy-media-req".into())
                                .stack_size(256 * 1024)
                                .spawn(move || {
                                    let _ = handle_connection(stream, &p, &c, port, t.as_deref());
                                });
                        }
                        Err(_) => {
                            if flag.load(Ordering::Relaxed) {
                                break;
                            }
                            thread::sleep(Duration::from_millis(50));
                        }
                    }
                }
            })?;

        Ok(Self {
            port,
            auth_token,
            shutdown,
            handle: Some(handle),
        })
    }

    pub fn port(&self) -> u16 {
        self.port
    }

    pub fn token(&self) -> Option<&str> {
        self.auth_token.as_deref()
    }

    pub fn stop(&mut self) {
        self.shutdown.store(true, Ordering::SeqCst);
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

#[derive(Clone)]
struct ScannedItem {
    url: String,
    file_name: String,
    name: String,
    kind: &'static str,
    size: u64,
    added_at: u64,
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
        let item = ScannedItem {
            url: format!("user_media/{}", percent_encode_component(&file_name)),
            name: strip_media_timestamp(&file_name),
            file_name: file_name.clone(),
            kind,
            size,
            added_at: mtime,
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
        let val = json!({
            "url": item.url,
            "fileName": item.file_name,
            "name": item.name,
            "kind": item.kind,
            "size": item.size,
            "addedAt": item.added_at,
        });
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

fn cors_headers(origin: Option<&str>, media_port: u16) -> String {
    if let Some(o) = origin {
        if is_allowed_origin(o, media_port) {
            return format!(
                "Access-Control-Allow-Origin: {o}\r\nVary: Origin\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type, Range, X-Agy-Token\r\nConnection: close\r\n"
            );
        }
    }
    "Vary: Origin\r\nConnection: close\r\n".to_string()
}

fn send_json(stream: &mut TcpStream, status: &str, value: &Value, cors: &str) -> Result<()> {
    let body = serde_json::to_vec(value)?;
    let hdr = format!(
        "HTTP/1.1 {status}\r\n{cors}Content-Type: application/json\r\nContent-Length: {}\r\n\r\n",
        body.len()
    );
    stream.write_all(hdr.as_bytes())?;
    stream.write_all(&body)?;
    Ok(())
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
        let is_video = get_media_kind(&final_name) == Some("video");
        const AUTO_OPT_THRESHOLD: u64 = 15 * 1024 * 1024;
        if want_opt && is_video && total_written > AUTO_OPT_THRESHOLD && Path::new("/usr/bin/avconvert").is_file() {
            let opt_tmp = paths
                .user_media_dir
                .join(format!(".upload_opt_{ts}_{}.mp4", std::process::id()));
            let status = std::process::Command::new("/usr/bin/avconvert")
                .args([
                    "--source",
                    &tmp_path.to_string_lossy(),
                    "--output",
                    &opt_tmp.to_string_lossy(),
                    "--preset",
                    "Preset1920x1080",
                    "--replace",
                ])
                .stdout(std::process::Stdio::null())
                .stderr(std::process::Stdio::null())
                .status();
            if let Ok(st) = status {
                if st.success() {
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

fn analyze_bmp_bytes(raw: &[u8]) -> Option<Value> {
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
    let top_down = height_raw < 0;
    let bytes_per_px = bpp / 8;
    let stride = (w * bytes_per_px + 3) & !3;
    if px_off + stride * h > raw.len() {
        return None;
    }

    const BINS: usize = 36;
    let mut bin_w = [0.0f64; BINS];
    let mut bin_r = [0.0f64; BINS];
    let mut bin_g = [0.0f64; BINS];
    let mut bin_b = [0.0f64; BINS];

    let mut sum_luma = 0.0f64;
    let mut sum_sat = 0.0f64;
    let mut center_luma_sum = 0.0f64;
    let mut center_bright = 0u64;
    let mut center_cnt = 0u64;
    let mut cool_weight = 0.0f64;
    let total_px = (w * h) as f64;

    let cx0 = (w as f64 * 0.24) as usize;
    let cx1 = (w as f64 * 0.76) as usize;
    let cy0 = (h as f64 * 0.20) as usize;
    let cy1 = (h as f64 * 0.78) as usize;

    for y in 0..h {
        let src_row = if top_down { y } else { h - 1 - y };
        let row_off = px_off + src_row * stride;
        let in_cy = y >= cy0 && y < cy1;
        for x in 0..w {
            let p = row_off + x * bytes_per_px;
            let b = raw[p] as f64 / 255.0;
            let g = raw[p + 1] as f64 / 255.0;
            let r = raw[p + 2] as f64 / 255.0;
            let luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            let (hue, sat, val) = rgb_to_hsv(r, g, b);
            sum_luma += luma;
            sum_sat += sat;
            if in_cy && x >= cx0 && x < cx1 {
                center_luma_sum += luma;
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
    let bright_core = if center_cnt > 0 {
        (center_bright as f64) / (center_cnt as f64)
    } else {
        0.0
    };

    // Smooth across ±1 adjacent hue bins to avoid noisy single-bin spikes.
    let mut best_bin = 0usize;
    let mut best_score = 0.0f64;
    for i in 0..BINS {
        let prev = (i + BINS - 1) % BINS;
        let next = (i + 1) % BINS;
        let sc = bin_w[i] + 0.45 * (bin_w[prev] + bin_w[next]);
        if sc > best_score {
            best_score = sc;
            best_bin = i;
        }
    }

    let is_achromatic = best_score < total_px * 0.006;
    let (ui_palette, custom_accent_hex, accent_hex, bubble_name, input_style, mood) = if is_achromatic {
        if cool_weight > total_px * 0.002 {
            ("gothic_mist", "", "#94a3b8".to_string(), "Gothic Fog", "gothic_slate", "Misty Steel")
        } else {
            ("obsidian_ash", "", "#cbd5e1".to_string(), "Obsidian Stealth", "pitch_stealth", "Monochrome Noir")
        }
    } else {
        let prev = (best_bin + BINS - 1) % BINS;
        let next = (best_bin + 1) % BINS;
        let wsum = bin_w[best_bin] + bin_w[prev] + bin_w[next];
        let ar = (bin_r[best_bin] + bin_r[prev] + bin_r[next]) / wsum.max(1e-6);
        let ag = (bin_g[best_bin] + bin_g[prev] + bin_g[next]) / wsum.max(1e-6);
        let ab = (bin_b[best_bin] + bin_b[prev] + bin_b[next]) / wsum.max(1e-6);
        let (h, s, v) = rgb_to_hsv(ar, ag, ab);
        let (rr, gg, bb) = hsv_to_rgb(h, s.clamp(0.56, 0.84), v.clamp(0.82, 0.96));
        let hex = format!("#{rr:02x}{gg:02x}{bb:02x}");
        if (220.0..=265.0).contains(&h) && center_luma < 0.26 {
            ("storm_indigo", "", "#818cf8".to_string(), "Midnight Ink", "smoked_float", "Cobalt Night")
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
            ("custom", "USE_HEX", hex, "Frosted Obsidian", inp, m)
        }
    };

    let custom_hex_out = if custom_accent_hex == "USE_HEX" {
        accent_hex.as_str()
    } else {
        ""
    };
    let dimming = (38.0 + center_luma * 44.0 + bright_core * 26.0)
        .round()
        .clamp(42.0, 72.0) as u32;
    let ai_card_opacity = (79.0 + center_luma * 14.0 + bright_core * 11.0)
        .round()
        .clamp(80.0, 90.0) as u32;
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
            "videoSpeed": 0.85,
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

    let trimmed = target_input.trim();
    let stripped = trimmed
        .strip_prefix("http://127.0.0.1:")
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
    };

    let Some(media_path) = src_file else {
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
        return send_json(stream, "422 Unprocessable Entity", &json!({ "error": "Unsupported image format" }), cors);
    };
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
    let mut preset_key = parse_query_param(query, "preset").unwrap_or_else(|| "hevc1080p".into());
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
    let _ = stream.set_write_timeout(Some(Duration::from_secs(120)));

    #[cfg(not(target_os = "macos"))]
    {
        let _ = (&preset_key, md5_cache, orig_bytes);
        return send_json(
            stream,
            "501 Not Implemented",
            &json!({ "error": "Hardware video optimization requires macOS avconvert" }),
            cors,
        );
    }

    #[cfg(target_os = "macos")]
    {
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
            _ => &["PresetHEVC1920x1080", "Preset1920x1080"],
        };
        let ts = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis();
        let tmp_out = paths
            .user_media_dir
            .join(format!(".opt_tmp_{ts}_{}.mp4", std::process::id()));

        let mut used_preset = "";
        let mut encoded_ok = false;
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

        if !encoded_ok {
            let _ = fs::remove_file(&tmp_out);
            return send_json(
                stream,
                "500 Internal Server Error",
                &json!({ "error": "avconvert failed to encode video" }),
                cors,
            );
        }

        let new_bytes = fs::metadata(&tmp_out).map(|m| m.len()).unwrap_or(orig_bytes);
        if new_bytes == 0 || new_bytes >= orig_bytes {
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
        if let Ok(meta) = fs::metadata(&resolved) {
            let mut guard = md5_cache.lock().unwrap();
            guard.insert(
                resolved.to_string_lossy().into_owned(),
                (meta.len(), modified_ms(&meta), new_md5),
            );
        }
        let saved_bytes = orig_bytes.saturating_sub(new_bytes);
        let saved_pct = if orig_bytes > 0 {
            ((saved_bytes as f64 * 100.0) / (orig_bytes as f64)).round() as u32
        } else {
            0
        };
        let media = scan_user_media(paths, md5_cache);
        send_json(
            stream,
            "200 OK",
            &json!({
                "ok": true,
                "optimized": true,
                "url": format!("user_media/{}", percent_encode_component(&file_name)),
                "origBytes": orig_bytes,
                "newBytes": new_bytes,
                "savedBytes": saved_bytes,
                "savedPct": saved_pct,
                "preset": used_preset,
                "media": media
            }),
            cors,
        )
    }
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
    for arr_key in ["savedImages", "savedVideos", "taskVoices"] {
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
    let etag = format!("W/\"{size:x}-{mtime_ns:x}\"");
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
                file.seek(SeekFrom::Start(start))?;
                stream_copy_exact(&mut file, stream, len)?;
            }
            return Ok(());
        }
    }

    let hdr = format!(
        "HTTP/1.1 200 OK\r\n{cors}Accept-Ranges: bytes\r\nETag: {etag}\r\nCache-Control: public, max-age=86400\r\nContent-Length: {size}\r\nContent-Type: {mime}\r\n\r\n"
    );
    stream.write_all(hdr.as_bytes())?;
    if !head_only {
        stream_copy_exact(&mut file, stream, size)?;
    }
    Ok(())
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

fn handle_connection(
    mut stream: TcpStream,
    paths: &AppPaths,
    md5_cache: &Md5Cache,
    media_port: u16,
    auth_token: Option<&str>,
) -> Result<()> {
    stream.set_read_timeout(Some(Duration::from_secs(15)))?;
    stream.set_write_timeout(Some(Duration::from_secs(30)))?;
    let _ = stream.set_nodelay(true);

    let mut raw = Vec::with_capacity(2048);
    let mut tmp = [0u8; 2048];
    let header_end = loop {
        let n = stream.read(&mut tmp)?;
        if n == 0 {
            return Ok(());
        }
        raw.extend_from_slice(&tmp[..n]);
        if let Some(pos) = raw.windows(4).position(|w| w == b"\r\n\r\n") {
            break pos;
        }
        if raw.len() > 32 * 1024 {
            let cors = cors_headers(None, media_port);
            return send_text(&mut stream, "431 Request Header Fields Too Large", "Headers too large", &cors);
        }
    };

    let header_str = String::from_utf8_lossy(&raw[..header_end]).into_owned();
    let leftover = raw[header_end + 4..].to_vec();

    let mut lines = header_str.lines();
    let req_line = lines.next().unwrap_or("");
    let mut req_parts = req_line.split_whitespace();
    let method = req_parts.next().unwrap_or("");
    let target = req_parts.next().unwrap_or("/");

    let mut content_length: Option<u64> = None;
    let mut is_chunked = false;
    let mut range_hdr: Option<String> = None;
    let mut if_none_match_hdr: Option<String> = None;
    let mut origin_hdr: Option<String> = None;
    let mut token_hdr: Option<String> = None;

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
            }
        }
    }

    let cors = cors_headers(origin_hdr.as_deref(), media_port);

    if method == "OPTIONS" {
        if let Some(ref origin) = origin_hdr {
            if !is_allowed_origin(origin, media_port) {
                return send_text(&mut stream, "403 Forbidden", "Forbidden origin", &cors);
            }
        }
        let hdr = format!("HTTP/1.1 204 No Content\r\n{cors}Content-Length: 0\r\n\r\n");
        stream.write_all(hdr.as_bytes())?;
        return Ok(());
    }

    let (raw_path, query) = target.split_once('?').unwrap_or((target, ""));
    let pathname = percent_decode(raw_path, false);

    let is_protected = (method == "GET" && (pathname == "/user_media_list" || pathname == "/sys_telemetry"))
        || (method == "POST"
            && (pathname == "/upload"
                || pathname == "/delete_media"
                || pathname == "/save_poster"
                || pathname == "/analyze_media"
                || pathname == "/optimize_media"));
    if is_protected {
        if let Some(ref origin) = origin_hdr {
            if !is_allowed_origin(origin, media_port) {
                return send_json(
                    &mut stream,
                    "403 Forbidden",
                    &json!({ "error": "Forbidden origin" }),
                    &cors,
                );
            }
        }
        if let Some(expected) = auth_token {
            let authorized = token_hdr
                .as_deref()
                .map(|got| ct_eq(got.as_bytes(), expected.as_bytes()))
                .unwrap_or(false);
            if !authorized {
                return send_json(
                    &mut stream,
                    "403 Forbidden",
                    &json!({ "error": "Unauthorized" }),
                    &cors,
                );
            }
        }
    }

    if method == "GET" && pathname == "/sys_power" {
        return send_json(
            &mut stream,
            "200 OK",
            &json!({
                "ok": true,
                "lowPower": crate::sys::is_low_power_mode(),
                "thermalLevel": crate::sys::thermal_pressure_level()
            }),
            &cors,
        );
    }

    if method == "GET" && pathname == "/sys_telemetry" {
        let t = crate::sys::system_telemetry();
        return send_json(
            &mut stream,
            "200 OK",
            &json!({
                "ok": true,
                "cpuPct": t.cpu_pct,
                "memUsedMb": t.mem_used_mb,
                "memTotalMb": t.mem_total_mb,
                "batteryPct": t.battery_pct,
                "charging": t.charging,
                "lowPower": t.low_power,
                "thermalLevel": t.thermal_level,
                "netRxKbps": t.net_rx_kbps,
                "netTxKbps": t.net_tx_kbps,
                "agyRamMb": t.agy_ram_mb,
                "agyProcCount": t.agy_proc_count,
                "daemonRamKb": t.daemon_ram_kb
            }),
            &cors,
        );
    }

    if method == "GET" && pathname == "/user_media_list" {
        let mut val = scan_user_media(paths, md5_cache);
        if let Some(obj) = val.as_object_mut() {
            obj.insert("ok".into(), Value::Bool(true));
        }
        return send_json(&mut stream, "200 OK", &val, &cors);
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
            &cors,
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
            &cors,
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
            &cors,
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
            &cors,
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
            &cors,
        );
    }

    if method == "GET" || method == "HEAD" {
        let head_only = method == "HEAD";
        let resolved = if let Some(rel) = pathname.strip_prefix("/assets/") {
            resolve_safe_subpath(&paths.themes_assets_dir, rel)
        } else if let Some(rel) = pathname.strip_prefix("/user_media/") {
            resolve_safe_subpath(&paths.user_media_dir, rel)
        } else if let Some(rel) = pathname.strip_prefix("/engine/") {
            if matches!(rel, "studio.js" | "boot.js" | "reveal.js" | "palette.js" | "reader.js") {
                resolve_safe_subpath(&paths.dist_dir, rel)
                    .or_else(|| resolve_safe_subpath(&paths.root.join("engine"), rel))
            } else {
                None
            }
        } else {
            None
        };

        if let Some(file_path) = resolved {
            return serve_file(
                &mut stream,
                &file_path,
                range_hdr.as_deref(),
                if_none_match_hdr.as_deref(),
                head_only,
                &cors,
            );
        }
    }

    send_text(&mut stream, "404 Not Found", "Not found", &cors)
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
}
