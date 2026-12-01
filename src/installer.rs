use crate::builder::{build_payload, BuildOptions};
use crate::cdp::{audit_selectors, cleanup_open_pages, evaluate_once, fetch_targets, filter_antigravity_pages};
use crate::paths::{read_port_info, resolve_daemon_exe, resolve_port_file, AppPaths};
use crate::sys::{is_pid_alive, process_memory_stats, spawn_detached, terminate_pid};
use crate::Result;
use std::fs;
#[cfg(unix)]
use std::path::Path;
use std::thread;
use std::time::{Duration, Instant};

#[cfg(target_os = "macos")]
const SERVICE_LABEL: &str = "io.antigravity.custom-theme";
#[cfg(all(unix, not(target_os = "macos")))]
const SYSTEMD_UNIT: &str = "antigravity-custom-theme.service";
#[cfg(windows)]
const WIN_TASK_NAME: &str = "AntigravityCustomTheme";

pub fn read_running_pid(paths: &AppPaths) -> Option<u32> {
    let raw = fs::read_to_string(&paths.pid_file).ok()?;
    let pid: u32 = raw.trim().parse().ok()?;
    if pid > 0 && is_pid_alive(pid) {
        Some(pid)
    } else {
        None
    }
}

pub fn stop_daemon(paths: &AppPaths) -> Result<Option<u32>> {
    if !paths.pid_file.is_file() {
        return Ok(None);
    }
    let raw = fs::read_to_string(&paths.pid_file).unwrap_or_default();
    let pid: u32 = raw.trim().parse().unwrap_or(0);
    let stopped = if pid > 0 && is_pid_alive(pid) {
        terminate_pid(pid);
        for _ in 0..10 {
            thread::sleep(Duration::from_millis(80));
            if !is_pid_alive(pid) {
                break;
            }
        }
        Some(pid)
    } else {
        None
    };
    let _ = fs::remove_file(&paths.pid_file);
    Ok(stopped)
}

#[cfg(windows)]
fn decode_schtasks_xml(bytes: &[u8]) -> String {
    if bytes.starts_with(&[0xFF, 0xFE]) {
        let u16s: Vec<u16> = bytes[2..]
            .chunks_exact(2)
            .map(|c| u16::from_le_bytes([c[0], c[1]]))
            .collect();
        String::from_utf16_lossy(&u16s)
    } else if bytes.len() >= 4 && bytes[1] == 0 && bytes[3] == 0 {
        let u16s: Vec<u16> = bytes
            .chunks_exact(2)
            .map(|c| u16::from_le_bytes([c[0], c[1]]))
            .collect();
        String::from_utf16_lossy(&u16s)
    } else {
        String::from_utf8_lossy(bytes).into_owned()
    }
}

#[cfg(windows)]
fn try_start_via_windows_task(paths: &AppPaths, daemon_exe: &std::path::Path) -> Option<u32> {
    use std::os::windows::process::CommandExt;
    use std::process::Command;
    const CREATE_NO_WINDOW: u32 = 0x0800_0000;

    if std::env::var_os("AGY_NO_SCHTASKS").is_some() {
        return None;
    }

    let query = Command::new("schtasks.exe")
        .args(["/query", "/tn", WIN_TASK_NAME, "/xml"])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .ok()?;
    if !query.status.success() {
        return None;
    }

    let xml_lower = decode_schtasks_xml(&query.stdout).to_lowercase();
    let daemon_lower = daemon_exe.to_string_lossy().to_lowercase();
    let root_lower = paths.root.to_string_lossy().to_lowercase();
    if !xml_lower.contains(&daemon_lower) || !xml_lower.contains(&root_lower) {
        return None;
    }

    let run = Command::new("schtasks.exe")
        .args(["/run", "/tn", WIN_TASK_NAME])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .ok()?;
    if !run.status.success() {
        return None;
    }

    for _ in 0..16 {
        thread::sleep(Duration::from_millis(50));
        if let Some(pid) = read_running_pid(paths) {
            return Some(pid);
        }
    }
    None
}

#[cfg(target_os = "macos")]
fn try_start_via_macos_launchagent(paths: &AppPaths, daemon_exe: &Path) -> Option<u32> {
    use std::process::Command;

    if std::env::var_os("AGY_NO_LAUNCHD").is_some() {
        return None;
    }
    let home = std::env::var("HOME").ok()?;
    let plist_path = Path::new(&home)
        .join("Library/LaunchAgents")
        .join(format!("{SERVICE_LABEL}.plist"));
    let plist_text = fs::read_to_string(&plist_path).ok()?;
    let daemon_str = daemon_exe.to_string_lossy();
    let root_str = paths.root.to_string_lossy();
    if !plist_text.contains(daemon_str.as_ref()) || !plist_text.contains(root_str.as_ref()) {
        return None;
    }
    let uid = Command::new("id")
        .arg("-u")
        .output()
        .ok()
        .and_then(|o| String::from_utf8(o.stdout).ok())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())?;
    let target = format!("gui/{uid}/{SERVICE_LABEL}");
    let out = Command::new("launchctl")
        .args(["kickstart", "-k", &target])
        .output()
        .ok()?;
    if !out.status.success() {
        return None;
    }
    for _ in 0..16 {
        thread::sleep(Duration::from_millis(50));
        if let Some(pid) = read_running_pid(paths) {
            return Some(pid);
        }
    }
    None
}

pub fn start_daemon(paths: &AppPaths, watch_themes: bool) -> Result<u32> {
    if !paths.payload_js.is_file() {
        println!("[agy-theme] dist/theme_payload.js missing; building payload...");
        let rep = build_payload(&BuildOptions {
            themes_path: paths.themes_json.clone(),
            engine_path: paths.engine_js.clone(),
            out_path: paths.payload_js.clone(),
        })?;
        println!(
            "[agy-theme] Built {} ({:.1} KB in {} ms).",
            rep.out_path.display(),
            rep.size_bytes as f64 / 1024.0,
            rep.elapsed_ms
        );
    }

    if let Some(old_pid) = stop_daemon(paths)? {
        println!("[agy-theme] Stopped previous daemon (PID {old_pid}).");
    }

    let daemon_exe = resolve_daemon_exe();
    #[cfg(windows)]
    if !watch_themes {
        if let Some(pid) = try_start_via_windows_task(paths, &daemon_exe) {
            return Ok(pid);
        }
    }
    #[cfg(target_os = "macos")]
    if !watch_themes {
        if let Some(pid) = try_start_via_macos_launchagent(paths, &daemon_exe) {
            return Ok(pid);
        }
    }

    let root_str = paths.root.to_string_lossy().to_string();
    let is_dedicated_daemon = daemon_exe
        .file_stem()
        .and_then(|s| s.to_str())
        .map(|s| s.eq_ignore_ascii_case("agy-theme-daemon"))
        .unwrap_or(false);

    let mut args: Vec<&str> = Vec::new();
    if !is_dedicated_daemon {
        args.push("daemon");
    }
    args.push("--root");
    args.push(&root_str);
    if watch_themes {
        args.push("--watch-themes");
    }

    let _spawned_pid = spawn_detached(&daemon_exe, &args, &paths.root)?;

    for _ in 0..20 {
        thread::sleep(Duration::from_millis(150));
        if let Some(pid) = read_running_pid(paths) {
            return Ok(pid);
        }
    }

    Err(format!(
        "Daemon did not write daemon.pid in time. Check {}",
        paths.log_file.display()
    )
    .into())
}

pub fn print_status(paths: &AppPaths) {
    println!("Root:        {}", paths.root.display());
    println!(
        "Payload:     {} ({})",
        paths.payload_js.display(),
        if let Ok(m) = fs::metadata(&paths.payload_js) {
            format!("{:.1} KB", m.len() as f64 / 1024.0)
        } else {
            "not built".to_string()
        }
    );

    if let Some(pid) = read_running_pid(paths) {
        let mem_str = match process_memory_stats(pid) {
            Some(ms) => match ms.private_kb {
                Some(priv_kb) => format!(
                    "WorkingSet {:.2} MB | Private {:.2} MB",
                    ms.working_set_kb as f64 / 1024.0,
                    priv_kb as f64 / 1024.0
                ),
                None => format!("RSS {:.2} MB", ms.working_set_kb as f64 / 1024.0),
            },
            None => "RAM unavailable".to_string(),
        };
        println!("Daemon:      RUNNING (PID {pid} | {mem_str})");
    } else {
        println!("Daemon:      STOPPED");
    }

    match read_port_info() {
        Some(info) => {
            let pages = fetch_targets(info.port, Duration::from_millis(1200))
                .map(filter_antigravity_pages)
                .map(|v| v.len())
                .unwrap_or(0);
            println!(
                "Antigravity: CDP port {} active ({} matching page(s)) [{}]",
                info.port,
                pages,
                info.port_file.display()
            );
        }
        None => {
            println!(
                "Antigravity: CDP port NOT found (expected at {})",
                resolve_port_file().display()
            );
        }
    }
}

pub fn run_doctor(paths: &AppPaths, sync_icon: bool, bench: bool) -> Result<bool> {
    use std::io::{Read, Write};
    use std::net::TcpStream;

    let mut healthy = true;
    println!("=== agy-theme doctor ===");

    // 1. Payload & lazy modules
    match fs::metadata(&paths.payload_js) {
        Ok(m) => {
            let sz = m.len();
            let ok = sz < 200_000;
            if !ok {
                healthy = false;
            }
            println!(
                "[{}] Payload: {:.1} KB ({} / 200,000 bytes)",
                if ok { "OK" } else { "WARN" },
                sz as f64 / 1024.0,
                sz
            );
        }
        Err(_) => {
            healthy = false;
            println!("[FAIL] Payload missing: {} (run 'agy-theme build')", paths.payload_js.display());
        }
    }
    let mut missing_mods = Vec::new();
    for m in ["studio.js", "boot.js", "reveal.js", "palette.js", "reader.js", "jarvis.js", "tools.js", "ambient.js", "inspect.js", "pet.js", "extras.js"] {
        if !paths.dist_dir.join(m).is_file() {
            missing_mods.push(m);
        }
    }
    if missing_mods.is_empty() {
        println!("[OK] Lazy modules: studio.js, boot.js, reveal.js, palette.js, reader.js, jarvis.js, tools.js, ambient.js, inspect.js, pet.js, extras.js present");
    } else {
        healthy = false;
        println!("[WARN] Missing lazy module(s): {}", missing_mods.join(", "));
    }

    // 2. Daemon & RAM
    if let Some(pid) = read_running_pid(paths) {
        let ram = process_memory_stats(pid)
            .map(|ms| format!("{:.2} MB RSS", ms.working_set_kb as f64 / 1024.0))
            .unwrap_or_else(|| "RAM n/a".into());
        println!("[OK] Daemon: RUNNING (PID {pid}, {ram})");
    } else {
        healthy = false;
        println!("[FAIL] Daemon: STOPPED (run 'agy-theme start')");
    }

    // 3. Media server token auth check
    let media_port: u16 = std::env::var("AGY_MEDIA_PORT")
        .ok()
        .and_then(|v| v.trim().parse().ok())
        .unwrap_or(47821);
    match TcpStream::connect_timeout(
        &std::net::SocketAddr::from(([127, 0, 0, 1], media_port)),
        Duration::from_millis(600),
    ) {
        Ok(mut s) => {
            let _ = s.set_read_timeout(Some(Duration::from_millis(800)));
            let req = format!(
                "GET /user_media_list HTTP/1.1\r\nHost: 127.0.0.1:{media_port}\r\nOrigin: https://evil.example\r\nConnection: close\r\n\r\n"
            );
            let _ = s.write_all(req.as_bytes());
            let mut resp = [0u8; 256];
            let n = s.read(&mut resp).unwrap_or(0);
            let first = String::from_utf8_lossy(&resp[..n]);
            if first.starts_with("HTTP/1.1 403") {
                println!("[OK] Media Server (127.0.0.1:{media_port}): Auth token + Origin allowlist ENFORCED (403 on unauthorized)");
            } else {
                healthy = false;
                println!("[WARN] Media Server (127.0.0.1:{media_port}): Unexpected response without token");
            }
        }
        Err(_) => {
            healthy = false;
            println!("[FAIL] Media Server unreachable on 127.0.0.1:{media_port}");
        }
    }

    // 4. CDP status & live UI selector drift check
    match read_port_info() {
        Some(info) => {
            let pages = fetch_targets(info.port, Duration::from_millis(1200))
                .map(filter_antigravity_pages)
                .map(|v| v.len())
                .unwrap_or(0);
            println!("[OK] Antigravity CDP: port {} active ({} page(s))", info.port, pages);
            if pages > 0 {
                if let Ok(Some((_, audit))) = audit_selectors() {
                    let matched = audit.get("matched").and_then(|v| v.as_u64()).unwrap_or(0);
                    let total = audit.get("total").and_then(|v| v.as_u64()).unwrap_or(0);
                    let missing: Vec<&str> = audit
                        .get("missing")
                        .and_then(|v| v.as_array())
                        .map(|arr| arr.iter().filter_map(|x| x.as_str()).collect())
                        .unwrap_or_default();
                    let promo_css = audit.get("hidePromoRule").and_then(|v| v.as_bool()).unwrap_or(false);
                    if missing.is_empty() && total > 0 {
                        println!(
                            "[OK] UI Selectors: {matched}/{total} core Antigravity anchors matched (0 drift{})",
                            if promo_css { ", AI Pro promo CSS hidden" } else { "" }
                        );
                    } else {
                        healthy = false;
                        println!(
                            "[WARN] UI Selector drift ({matched}/{total}): missing {}",
                            missing.join(", ")
                        );
                    }
                }
            }
        }
        None => {
            println!("[INFO] Antigravity CDP: not active (launch via Antigravity Themed.app)");
        }
    }

    // 5. User media health & heavy video audit
    let mut vid_cnt = 0usize;
    let mut img_cnt = 0usize;
    let mut aud_cnt = 0usize;
    let mut total_bytes = 0u64;
    let mut heavy_videos: Vec<(String, u64)> = Vec::new();
    if let Ok(entries) = fs::read_dir(&paths.user_media_dir) {
        for e in entries.flatten() {
            let Ok(ft) = e.file_type() else { continue };
            if !ft.is_file() {
                continue;
            }
            let name = e.file_name().to_string_lossy().into_owned();
            if name.starts_with('.') {
                continue;
            }
            let sz = e.metadata().map(|m| m.len()).unwrap_or(0);
            total_bytes += sz;
            let low = name.to_ascii_lowercase();
            if low.ends_with(".mp4") || low.ends_with(".webm") || low.ends_with(".mov") {
                vid_cnt += 1;
                let meta = crate::media::inspect_mp4_metadata(&e.path(), sz);
                let is_heavy = if let Some(ref m) = meta {
                    let max_dim = m.width.max(m.height);
                    (max_dim >= 3000 && m.codec != "HEVC" && sz > 16 * 1024 * 1024)
                        || sz > 30 * 1024 * 1024
                        || (m.bitrate_kbps >= 18_000 && m.codec != "HEVC")
                } else {
                    sz > 24 * 1024 * 1024
                };
                if is_heavy {
                    heavy_videos.push((name, sz));
                }
            } else if low.ends_with(".mp3") || low.ends_with(".wav") || low.ends_with(".ogg") || low.ends_with(".m4a") {
                aud_cnt += 1;
            } else {
                img_cnt += 1;
            }
        }
    }
    let poster_cnt = fs::read_dir(paths.user_media_dir.join(".posters"))
        .map(|it| it.flatten().filter(|e| e.file_type().map(|t| t.is_file()).unwrap_or(false)).count())
        .unwrap_or(0);
    println!(
        "[OK] User Media: {} video(s), {} image(s), {} audio(s), {} cached poster(s) ({:.2} MB total)",
        vid_cnt,
        img_cnt,
        aud_cnt,
        poster_cnt,
        total_bytes as f64 / 1_048_576.0
    );
    for (vname, vsz) in &heavy_videos {
        println!(
            "  [TIP] Heavy video ({:.1} MB): {} — run scripts/optimize-video.sh to shrink & lower GPU load",
            *vsz as f64 / 1_048_576.0,
            vname
        );
    }

    // 6. macOS LaunchAgent + Antigravity Themed.app icon sync check
    #[cfg(target_os = "macos")]
    {
        if let Ok(home) = std::env::var("HOME") {
            let plist = Path::new(&home)
                .join("Library/LaunchAgents")
                .join(format!("{SERVICE_LABEL}.plist"));
            if plist.is_file() {
                println!("[OK] LaunchAgent plist installed: {}", plist.display());
            } else {
                println!("[WARN] LaunchAgent plist not found at {}", plist.display());
            }
        }

        let orig_app = Path::new("/Applications/Antigravity.app");
        let themed_app = Path::new("/Applications/Antigravity Themed.app");
        let launcher_bin = themed_app.join("Contents/MacOS/AntigravityThemed");
        if launcher_bin.is_file() {
            let has_usr1 = fs::read_to_string(&launcher_bin)
                .map(|s| s.contains("kill -USR1"))
                .unwrap_or(false);
            println!(
                "[{}] Launcher: {} ({})",
                if has_usr1 { "OK" } else { "WARN" },
                themed_app.display(),
                if has_usr1 { "SIGUSR1 35ms sprint enabled" } else { "missing SIGUSR1 hook" }
            );

            let orig_icns = fs::read_dir(orig_app.join("Contents/Resources"))
                .ok()
                .and_then(|it| {
                    it.flatten()
                        .map(|e| e.path())
                        .find(|p| p.extension().and_then(|s| s.to_str()) == Some("icns"))
                });
            let themed_icns = themed_app.join("Contents/Resources/AppIcon.icns");
            if let Some(src_icns) = orig_icns {
                let src_sz = fs::metadata(&src_icns).map(|m| m.len()).unwrap_or(0);
                let dst_sz = fs::metadata(&themed_icns).map(|m| m.len()).unwrap_or(0);
                if src_sz != dst_sz {
                    if sync_icon {
                        fs::copy(&src_icns, &themed_icns)?;
                        let _ = std::process::Command::new("/usr/bin/codesign")
                            .args(["--force", "--deep", "--sign", "-", "/Applications/Antigravity Themed.app"])
                            .status();
                        let _ = std::process::Command::new("/usr/bin/touch")
                            .arg("/Applications/Antigravity Themed.app")
                            .status();
                        println!("[OK] Synced updated icon from Antigravity.app and re-signed Antigravity Themed.app");
                    } else {
                        println!("[INFO] Antigravity.app icon changed ({src_sz} vs {dst_sz} bytes). Run 'agy-theme doctor --sync-icon' to sync.");
                    }
                } else {
                    println!("[OK] Launcher icon is in sync with Antigravity.app");
                }
            }
        }
    }
    #[cfg(not(target_os = "macos"))]
    let _ = sync_icon;

    if bench {
        run_doctor_bench(paths, media_port);
    }

    Ok(healthy)
}

pub fn summarize_latency_us(samples_us: &[u128]) -> Option<(f64, f64, f64)> {
    if samples_us.is_empty() {
        return None;
    }
    let min = *samples_us.iter().min().unwrap_or(&0) as f64 / 1000.0;
    let max = *samples_us.iter().max().unwrap_or(&0) as f64 / 1000.0;
    let sum: u128 = samples_us.iter().copied().sum();
    let avg = (sum as f64 / samples_us.len() as f64) / 1000.0;
    Some((min, avg, max))
}

fn run_doctor_bench(paths: &AppPaths, media_port: u16) {
    use std::io::{Read, Write};
    use std::net::{SocketAddr, TcpStream};

    println!("\n=== agy-theme doctor --bench ===");
    let payload_sz = fs::metadata(&paths.payload_js).map(|m| m.len()).unwrap_or(0);
    let lazy_mods = [
        "studio.js", "boot.js", "reveal.js", "palette.js", "reader.js",
        "jarvis.js", "tools.js", "ambient.js", "inspect.js", "pet.js", "extras.js",
    ];
    let mut lazy_total = 0u64;
    let mut lazy_present = 0usize;
    for m in lazy_mods {
        if let Ok(md) = fs::metadata(paths.dist_dir.join(m)) {
            lazy_total += md.len();
            lazy_present += 1;
        }
    }
    let css_mods = ["base.css", "reader.css", "studio.css", "jarvis.css", "pet.css", "overlays.css", "home.css"];
    let mut css_total = 0u64;
    let mut css_present = 0usize;
    for c in css_mods {
        if let Ok(md) = fs::metadata(paths.dist_dir.join(c)) {
            css_total += md.len();
            css_present += 1;
        }
    }
    println!(
        "[BENCH] Bundle footprint: payload {:.1} KB + {} lazy JS {:.1} KB + {} CSS {:.1} KB = {:.1} KB total",
        payload_sz as f64 / 1024.0,
        lazy_present,
        lazy_total as f64 / 1024.0,
        css_present,
        css_total as f64 / 1024.0,
        (payload_sz + lazy_total + css_total) as f64 / 1024.0
    );

    if let Some(pid) = read_running_pid(paths) {
        if let Some(ms) = process_memory_stats(pid) {
            println!(
                "[BENCH] Daemon RSS: {:.2} MB ({} KB, PID {})",
                ms.working_set_kb as f64 / 1024.0,
                ms.working_set_kb,
                pid
            );
        }
    } else {
        println!("[BENCH] Daemon RSS: stopped");
    }

    let addr = SocketAddr::from(([127, 0, 0, 1], media_port));
    let mut samples_us = Vec::with_capacity(5);
    let req = format!(
        "GET /health HTTP/1.1\r\nHost: 127.0.0.1:{media_port}\r\nConnection: close\r\n\r\n"
    );
    for _ in 0..5 {
        let t0 = Instant::now();
        if let Ok(mut s) = TcpStream::connect_timeout(&addr, Duration::from_millis(400)) {
            let _ = s.set_read_timeout(Some(Duration::from_millis(500)));
            if s.write_all(req.as_bytes()).is_ok() {
                let mut buf = [0u8; 256];
                if let Ok(n) = s.read(&mut buf) {
                    if n > 0 && String::from_utf8_lossy(&buf[..n]).starts_with("HTTP/1.1 200") {
                        samples_us.push(t0.elapsed().as_micros());
                    }
                }
            }
        }
    }
    if let Some((min_ms, avg_ms, max_ms)) = summarize_latency_us(&samples_us) {
        println!(
            "[BENCH] Media Server (/health, {}/5 OK): min={min_ms:.2}ms  avg={avg_ms:.2}ms  max={max_ms:.2}ms",
            samples_us.len()
        );
    } else {
        println!("[BENCH] Media Server (/health): unavailable (restart daemon to enable /health)");
    }

    if let Some(info) = read_port_info() {
        if let Ok(targets) = fetch_targets(info.port, Duration::from_millis(1200)) {
            let pages = filter_antigravity_pages(targets);
            if let Some(page) = pages.first() {
                let expr = r#"(() => {
                    const m = performance && performance.memory ? performance.memory : null;
                    const st = window.__AGY_INTERNAL__ ? window.__AGY_INTERNAL__.getState() : {};
                    const stEl = document.getElementById('antigravity-custom-theme-style');
                    const css = stEl ? (stEl.textContent || '') : '';
                    return {
                        mode: st.jarvisMode ? ('J.A.R.V.I.S. (' + (st.jarvisStyle || 'malibu') + '/' + (st.jarvisEnergy || 'normal') + ')') : 'Normal Obsidian',
                        usedMb: m ? +(m.usedJSHeapSize / 1048576).toFixed(2) : null,
                        totalMb: m ? +(m.totalJSHeapSize / 1048576).toFixed(2) : null,
                        domNodes: document.getElementsByTagName('*').length,
                        liveBlur: /backdrop-filter\s*:\s*[^;]*blur\(/i.test(css),
                        hasSel: /:has\(/.test(css)
                    };
                })()"#;
                if let Ok(val) = evaluate_once(&page.web_socket_debugger_url, expr, true, false, Duration::from_millis(1500)) {
                    let mode = val.get("mode").and_then(|v| v.as_str()).unwrap_or("unknown");
                    let used = val.get("usedMb").and_then(|v| v.as_f64()).map(|x| format!("{x:.2} MB")).unwrap_or_else(|| "n/a".into());
                    let total = val.get("totalMb").and_then(|v| v.as_f64()).map(|x| format!("{x:.2} MB")).unwrap_or_else(|| "n/a".into());
                    let nodes = val.get("domNodes").and_then(|v| v.as_u64()).unwrap_or(0);
                    let blur = val.get("liveBlur").and_then(|v| v.as_bool()).unwrap_or(false);
                    let has_s = val.get("hasSel").and_then(|v| v.as_bool()).unwrap_or(false);
                    println!(
                        "[BENCH] Live Renderer (CDP {}): mode={} | V8 Used={} / Committed={} | DOM={} nodes | liveBlur={} | :has={}",
                        info.port, mode, used, total, nodes, blur, has_s
                    );
                }
            }
        }
    }
}

pub fn install(paths: &AppPaths, no_startup: bool, watch_themes: bool) -> Result<()> {
    if !paths.payload_js.is_file() {
        println!("[install] Building dist/theme_payload.js...");
        let rep = build_payload(&BuildOptions {
            themes_path: paths.themes_json.clone(),
            engine_path: paths.engine_js.clone(),
            out_path: paths.payload_js.clone(),
        })?;
        println!(
            "[install] Built {} ({:.1} KB in {} ms).",
            rep.out_path.display(),
            rep.size_bytes as f64 / 1024.0,
            rep.elapsed_ms
        );
    }

    if let Some(old_pid) = stop_daemon(paths)? {
        println!("[install] Stopped previous daemon (PID {old_pid}).");
    }

    #[cfg(windows)]
    {
        install_windows(paths, no_startup, watch_themes)?;
    }
    #[cfg(target_os = "macos")]
    {
        install_macos(paths, no_startup, watch_themes)?;
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        install_linux(paths, no_startup, watch_themes)?;
    }
    Ok(())
}

pub fn uninstall(paths: &AppPaths) -> Result<()> {
    remove_autostart(paths);

    if let Some(pid) = stop_daemon(paths)? {
        println!("[uninstall] Stopped daemon (PID {pid}).");
    } else {
        println!("[uninstall] No running daemon found.");
    }

    match cleanup_open_pages() {
        Ok(n) if n > 0 => println!("[uninstall] Restored default UI on {n} open page(s)."),
        Ok(_) => println!("[uninstall] No active Antigravity pages needed UI cleanup."),
        Err(e) => println!("[uninstall] Skipped live page cleanup ({e})."),
    }

    println!("[uninstall] Custom theme engine cleanly removed.");
    Ok(())
}

#[cfg(windows)]
fn ps_single_quote(s: &str) -> String {
    format!("'{}'", s.replace('\'', "''"))
}

#[cfg(windows)]
fn install_windows(paths: &AppPaths, no_startup: bool, watch_themes: bool) -> Result<()> {
    use std::process::Command;

    if paths.legacy_vbs.is_file() {
        let _ = fs::remove_file(&paths.legacy_vbs);
        println!("[install] Removed legacy silent-start.vbs.");
    }

    let daemon_exe = resolve_daemon_exe();
    let root_str = paths.root.to_string_lossy().to_string();
    let daemon_str = daemon_exe.to_string_lossy().to_string();
    let is_dedicated = daemon_exe
        .file_stem()
        .and_then(|s| s.to_str())
        .map(|s| s.eq_ignore_ascii_case("agy-theme-daemon"))
        .unwrap_or(false);

    let mut daemon_args = if is_dedicated {
        format!(r#"--root "{}""#, root_str)
    } else {
        format!(r#"daemon --root "{}""#, root_str)
    };
    if watch_themes {
        daemon_args.push_str(" --watch-themes");
    }

    let setup_persistence_block = if no_startup {
        String::new()
    } else {
        format!(
            r#"
$StartupDir = [Environment]::GetFolderPath('Startup')
$StartupLnk = Join-Path $StartupDir 'AntigravityCustomTheme.lnk'
$TaskName = {task_q}
$TaskRegistered = $false
try {{
    $Action = New-ScheduledTaskAction -Execute {daemon_q} -Argument {args_q} -WorkingDirectory {root_q}
    $Trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
    $Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew
    Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger -Settings $Settings -Description 'Antigravity Custom Theme Rust Daemon' -Force -ErrorAction Stop | Out-Null
    Start-ScheduledTask -TaskName $TaskName -ErrorAction Stop
    $TaskRegistered = $true
    Write-Host "[install] Windows Scheduled Task registered & started: $TaskName"
}} catch {{
    Write-Host "[install] Task Scheduler unavailable ($($_.Exception.Message)); falling back to Startup shortcut."
}}

if ($TaskRegistered) {{
    if (Test-Path $StartupLnk) {{
        Remove-Item $StartupLnk -Force -ErrorAction SilentlyContinue
        Write-Host "[install] Cleaned legacy Startup shortcut: $StartupLnk"
    }}
}} else {{
    $Sc = $WshShell.CreateShortcut($StartupLnk)
    $Sc.TargetPath = {daemon_q}
    $Sc.Arguments = {args_q}
    $Sc.WorkingDirectory = {root_q}
    $Sc.WindowStyle = 7
    $Sc.Description = 'Antigravity Custom Theme Rust Daemon'
    $Sc.Save()
    Write-Host "[install] Startup shortcut created: $StartupLnk"
}}
"#,
            task_q = ps_single_quote(WIN_TASK_NAME),
            daemon_q = ps_single_quote(&daemon_str),
            args_q = ps_single_quote(&daemon_args),
            root_q = ps_single_quote(&root_str),
        )
    };

    let ps_script = format!(
        r#"
$ErrorActionPreference = 'Stop'
$WshShell = New-Object -ComObject WScript.Shell
$SearchDirs = @(
    [Environment]::GetFolderPath('DesktopDirectory'),
    [Environment]::GetFolderPath('Programs'),
    [Environment]::GetFolderPath('Startup'),
    (Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar')
) | Where-Object {{ $_ -and (Test-Path $_) }}

foreach ($Dir in $SearchDirs) {{
    Get-ChildItem -Path $Dir -Recurse -Filter '*.lnk' -ErrorAction SilentlyContinue | ForEach-Object {{
        try {{
            $Sc = $WshShell.CreateShortcut($_.FullName)
            if ($Sc.TargetPath -and ($Sc.TargetPath -imatch '\\Antigravity\.exe$')) {{
                if ($Sc.Arguments -notmatch '--remote-debugging-port') {{
                    $Sc.Arguments = ("$($Sc.Arguments) --remote-debugging-port=0").Trim()
                    $Sc.Save()
                    Write-Host "[install] Patched CDP flag on shortcut: $($_.FullName)"
                }}
            }}
        }} catch {{}}
    }}
}}
{setup_persistence_block}
"#
    );

    let output = Command::new("powershell.exe")
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-Command",
            &ps_script,
        ])
        .output()?;

    let stdout = String::from_utf8_lossy(&output.stdout);
    if !stdout.trim().is_empty() {
        print!("{stdout}");
    }
    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Windows shortcut/service setup failed: {stderr}").into());
    }

    let mut running_pid = None;
    if !no_startup {
        for _ in 0..12 {
            if let Some(pid) = read_running_pid(paths) {
                running_pid = Some(pid);
                break;
            }
            thread::sleep(Duration::from_millis(150));
        }
    }
    let pid = match running_pid {
        Some(p) => p,
        None => start_daemon(paths, watch_themes)?,
    };

    let mem_note = process_memory_stats(pid)
        .map(|m| format!(" (~{:.2} MB RAM)", m.working_set_kb as f64 / 1024.0))
        .unwrap_or_default();
    println!("[install] Rust daemon running silently (PID {pid}){mem_note}.");

    if read_port_info().is_none() {
        println!(
            "[install] Note: DevToolsActivePort not found yet. Quit Antigravity completely (System Tray -> Quit) and reopen from Start Menu."
        );
    }
    Ok(())
}

#[cfg(target_os = "macos")]
fn install_macos(paths: &AppPaths, no_startup: bool, watch_themes: bool) -> Result<()> {
    use std::process::Command;
    if no_startup {
        let pid = start_daemon(paths, watch_themes)?;
        println!("[install] Rust daemon running (PID {pid}).");
        return Ok(());
    }
    let daemon_exe = resolve_daemon_exe();
    let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
    let plist_dir = Path::new(&home).join("Library").join("LaunchAgents");
    fs::create_dir_all(&plist_dir)?;
    let plist_path = plist_dir.join(format!("{SERVICE_LABEL}.plist"));

    let extra_arg = if watch_themes {
        "        <string>--watch-themes</string>\n"
    } else {
        ""
    };
    let plist = format!(
        r#"<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>{SERVICE_LABEL}</string>
    <key>ProgramArguments</key>
    <array>
        <string>{}</string>
        <string>--root</string>
        <string>{}</string>
{extra_arg}    </array>
    <key>WorkingDirectory</key>
    <string>{}</string>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>ThrottleInterval</key>
    <integer>1</integer>
    <key>StandardOutPath</key>
    <string>{}</string>
    <key>StandardErrorPath</key>
    <string>{}</string>
</dict>
</plist>
"#,
        daemon_exe.display(),
        paths.root.display(),
        paths.root.display(),
        paths.log_file.display(),
        paths.log_file.display(),
    );
    fs::write(&plist_path, plist)?;

    let uid = Command::new("id")
        .arg("-u")
        .output()
        .ok()
        .and_then(|o| String::from_utf8(o.stdout).ok())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    let loaded = if let Some(ref uid_str) = uid {
        let domain = format!("gui/{uid_str}");
        let target = format!("{domain}/{SERVICE_LABEL}");
        let _ = Command::new("launchctl")
            .args(["bootout", &target])
            .output();
        Command::new("launchctl")
            .args(["bootstrap", &domain, &plist_path.to_string_lossy()])
            .output()
            .map(|o| o.status.success())
            .unwrap_or(false)
    } else {
        false
    };

    if !loaded {
        let _ = Command::new("launchctl")
            .args(["unload", &plist_path.to_string_lossy()])
            .output();
        let _ = Command::new("launchctl")
            .args(["load", "-w", &plist_path.to_string_lossy()])
            .output();
    }
    println!("[install] LaunchAgent installed: {}", plist_path.display());
    Ok(())
}

#[cfg(all(unix, not(target_os = "macos")))]
fn install_linux(paths: &AppPaths, no_startup: bool, watch_themes: bool) -> Result<()> {
    use std::process::Command;
    if no_startup {
        let pid = start_daemon(paths, watch_themes)?;
        println!("[install] Rust daemon running (PID {pid}).");
        return Ok(());
    }
    let daemon_exe = resolve_daemon_exe();
    let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
    let unit_dir = Path::new(&home).join(".config/systemd/user");
    fs::create_dir_all(&unit_dir)?;
    let unit_path = unit_dir.join(SYSTEMD_UNIT);

    let extra = if watch_themes { " --watch-themes" } else { "" };
    let unit = format!(
        "[Unit]\nDescription=Antigravity Custom Theme Rust Daemon\nAfter=default.target\n\n[Service]\nType=simple\nWorkingDirectory={}\nExecStart={} --root \"{}\"{extra}\nRestart=always\nRestartSec=3\n\n[Install]\nWantedBy=default.target\n",
        paths.root.display(),
        daemon_exe.display(),
        paths.root.display(),
    );
    fs::write(&unit_path, unit)?;

    let _ = Command::new("systemctl")
        .args(["--user", "daemon-reload"])
        .output();
    let status = Command::new("systemctl")
        .args(["--user", "enable", "--now", SYSTEMD_UNIT])
        .output();
    if status.map(|o| o.status.success()).unwrap_or(false) {
        println!("[install] systemd user service enabled & started: {SYSTEMD_UNIT}");
    } else {
        let pid = start_daemon(paths, watch_themes)?;
        println!("[install] systemd --user unavailable; started detached daemon (PID {pid}).");
    }
    Ok(())
}

fn remove_autostart(paths: &AppPaths) {
    #[cfg(windows)]
    {
        use std::process::Command;
        let ps = format!(
            "$ErrorActionPreference = 'SilentlyContinue'; \
             if (Get-ScheduledTask -TaskName {t} -ErrorAction SilentlyContinue) {{ Stop-ScheduledTask -TaskName {t} -ErrorAction SilentlyContinue; Unregister-ScheduledTask -TaskName {t} -Confirm:$false -ErrorAction SilentlyContinue; Write-Host '[uninstall] Removed Windows Scheduled Task: {name}' }}; \
             $p = Join-Path ([Environment]::GetFolderPath('Startup')) 'AntigravityCustomTheme.lnk'; \
             if (Test-Path $p) {{ Remove-Item $p -Force; Write-Host \"[uninstall] Removed Startup shortcut: $p\" }}",
            t = ps_single_quote(WIN_TASK_NAME),
            name = WIN_TASK_NAME,
        );
        if let Ok(out) = Command::new("powershell.exe")
            .args(["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", &ps])
            .output()
        {
            let text = String::from_utf8_lossy(&out.stdout);
            if !text.trim().is_empty() {
                print!("{text}");
            }
        }
        if paths.legacy_vbs.is_file() {
            let _ = fs::remove_file(&paths.legacy_vbs);
            println!("[uninstall] Removed legacy silent-start.vbs.");
        }
    }

    #[cfg(target_os = "macos")]
    {
        let _ = paths;
        let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
        let plist = Path::new(&home)
            .join("Library/LaunchAgents")
            .join(format!("{SERVICE_LABEL}.plist"));
        if plist.is_file() {
            if let Some(uid_str) = std::process::Command::new("id")
                .arg("-u")
                .output()
                .ok()
                .and_then(|o| String::from_utf8(o.stdout).ok())
                .map(|s| s.trim().to_string())
                .filter(|s| !s.is_empty())
            {
                let target = format!("gui/{uid_str}/{SERVICE_LABEL}");
                let _ = std::process::Command::new("launchctl")
                    .args(["bootout", &target])
                    .output();
            }
            let _ = std::process::Command::new("launchctl")
                .args(["unload", &plist.to_string_lossy()])
                .output();
            let _ = fs::remove_file(&plist);
            println!("[uninstall] Removed LaunchAgent: {}", plist.display());
        }
    }

    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let _ = paths;
        let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
        let unit = Path::new(&home)
            .join(".config/systemd/user")
            .join(SYSTEMD_UNIT);
        if unit.is_file() {
            let _ = std::process::Command::new("systemctl")
                .args(["--user", "disable", "--now", SYSTEMD_UNIT])
                .output();
            let _ = fs::remove_file(&unit);
            let _ = std::process::Command::new("systemctl")
                .args(["--user", "daemon-reload"])
                .output();
            println!("[uninstall] Removed systemd user service: {}", unit.display());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::summarize_latency_us;

    #[test]
    fn summarize_latency_handles_empty_and_samples() {
        assert!(summarize_latency_us(&[]).is_none());
        let (min, avg, max) = summarize_latency_us(&[500, 1500, 1000]).unwrap();
        assert!((min - 0.5).abs() < 1e-6);
        assert!((avg - 1.0).abs() < 1e-6);
        assert!((max - 1.5).abs() < 1e-6);
    }
}
