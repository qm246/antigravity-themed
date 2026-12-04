use crate::paths::read_port_info;
use crate::ws::{WsClient, WsEvent};
use crate::Result;
use serde::Deserialize;
use serde_json::{json, Value};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::time::{Duration, Instant};

#[derive(Debug, Clone, Deserialize)]
pub struct CdpTarget {
    pub id: String,
    #[serde(rename = "type", default)]
    pub target_type: String,
    #[serde(default)]
    pub title: String,
    #[serde(default)]
    pub url: String,
    #[serde(rename = "webSocketDebuggerUrl", default)]
    pub web_socket_debugger_url: String,
}

#[derive(Debug, Clone)]
pub struct VerifyOutcome {
    pub port: u16,
    pub results: Vec<Value>,
    pub themed_count: usize,
    pub total_count: usize,
    pub has_live_blur: bool,
    pub has_has_selector: bool,
}

pub const INSPECT_EXPR: &str = r#"(() => {
    const styleEl = document.getElementById('antigravity-custom-theme-active');
    const shellEl = document.querySelector('.agy-shell');
    const mainGrid = document.querySelector('div.flex.h-full.flex-col.overflow-hidden.relative > div.flex.flex-1.flex-row.overflow-hidden.relative');
    const projPill = document.querySelector('[data-testid="project-selector-trigger"]');
    const envPill = document.querySelector('[aria-label="Select Environment"]');
    const scrollers = Array.from(document.querySelectorAll('.overflow-y-auto, [data-main-content-body], [data-side-panel-body]'));
    const liveBlurScrollers = scrollers.filter((el) => /blur\(/i.test(getComputedStyle(el).backdropFilter || ''));
    const shellBackdrop = shellEl ? (getComputedStyle(shellEl).backdropFilter || 'none') : 'none';
    const hasLiveBlurRule = /blur\(/i.test(shellBackdrop) || liveBlurScrollers.length > 0;
    const styleBytes = styleEl ? styleEl.textContent.length : 0;
    const hasSelectorCount = styleEl ? (styleEl.textContent.match(/:has\(/g) || []).length : 0;
    const styleHasLiveBlur = styleEl ? /backdrop-filter\s*:\s*(?!none\b)[^;]*blur\(/i.test(styleEl.textContent) : false;
    const modalEl = document.getElementById('agy-custom-theme-modal-backdrop');
    const modalHasLiveBlur = modalEl ? /blur\(/i.test(getComputedStyle(modalEl).backdropFilter || '') : false;
    return {
        url: location.href,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        themeActive: Boolean(styleEl),
        activeTheme: localStorage.getItem('agy_theme_v3') || null,
        shellFound: Boolean(shellEl),
        shellBgImagePresent: shellEl ? getComputedStyle(shellEl).backgroundImage !== 'none' : false,
        hasBrowserHole: document.body.dataset.hasBrowserHole || null,
        shellHoleActive: shellEl ? shellEl.getAttribute('data-agy-hole-active') : null,
        mainGridFound: Boolean(mainGrid),
        projectPillBg: projPill ? getComputedStyle(projPill).backgroundColor : null,
        envPillBg: envPill ? getComputedStyle(envPill).backgroundColor : null,
        scrollerCount: scrollers.length,
        liveBlurScrollerCount: liveBlurScrollers.length,
        hasLiveBlurRule,
        styleBytes,
        hasSelectorCount,
        styleHasLiveBlur,
        modalHasLiveBlur,
        settingsTriggerPresent: Boolean(document.getElementById('agy-custom-theme-sidebar-btn')),
        composerPresent: Boolean(document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border')),
    };
})()"#;

pub const REMOVE_THEME_EXPR: &str =
    "window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__ && window.__ANTIGRAVITY_REMOVE_CUSTOM_THEME__();";

pub const SELECTOR_AUDIT_EXPR: &str = r#"(() => {
    const checks = {
        shell: '.agy-shell',
        sheet: '.agy-sheet',
        sidebar: '.bg-sidebar',
        sidebarNav: '[data-testid="sidebar-navigation-items"]',
        newChatBtn: '[data-testid="new-conversation-button"]',
        modelSelector: '[data-testid="model-selector-trigger"]',
        composer: '.surface-composer',
        titlebar: '[class*="@container/titlebar"]',
        mainHeader: '[data-main-content-header="true"]',
        mainBody: '[data-main-content-body="true"]',
        sidePanelStrip: '[data-side-panel-strip="true"]',
    };
    const coreKeys = ['shell', 'sheet', 'sidebar', 'titlebar', 'mainBody'];
    const missing = [];
    const missingCore = [];
    let matched = 0;
    const total = Object.keys(checks).length;
    for (const [name, sel] of Object.entries(checks)) {
        if (document.querySelector(sel)) matched++;
        else {
            missing.push(`${name} (${sel})`);
            if (coreKeys.includes(name)) missingCore.push(name);
        }
    }
    const ready = document.readyState === 'complete' && Boolean(document.body && document.body.children.length > 0);
    const styleText = document.getElementById('antigravity-custom-theme-active')?.textContent || '';
    const hidePromoRule = styleText.includes('model-selector-plan-footer');
    return { matched, total, missing, missingCore, ready, hidePromoRule };
})()"#;

/// Returns missing core anchors if an Antigravity UI drift requires Safe Mode (>= 2 core anchors missing on a loaded page).
pub fn detect_critical_drift(audit: &Value) -> Vec<String> {
    if !audit.get("ready").and_then(Value::as_bool).unwrap_or(false) {
        return Vec::new();
    }
    let missing_core: Vec<String> = audit
        .get("missingCore")
        .and_then(Value::as_array)
        .map(|arr| {
            arr.iter()
                .filter_map(|v| v.as_str().map(String::from))
                .collect()
        })
        .unwrap_or_default();
    if missing_core.len() >= 2 {
        missing_core
    } else {
        Vec::new()
    }
}

/// Zero-dependency HTTP/1.1 GET for local CDP endpoints (`http://127.0.0.1:<port>/json`).
pub fn fetch_targets(port: u16, timeout: Duration) -> Result<Vec<CdpTarget>> {
    let addr: SocketAddr = ([127, 0, 0, 1], port).into();
    let mut stream = TcpStream::connect_timeout(&addr, timeout)?;
    stream.set_read_timeout(Some(timeout))?;
    stream.set_write_timeout(Some(timeout))?;
    let _ = stream.set_nodelay(true);

    let req = format!(
        "GET /json HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nAccept: application/json\r\nConnection: close\r\n\r\n"
    );
    stream.write_all(req.as_bytes())?;

    let mut raw = Vec::with_capacity(4096);
    let mut tmp = [0u8; 4096];
    let header_end = loop {
        let n = stream.read(&mut tmp)?;
        if n == 0 {
            return Err("CDP /json closed before HTTP headers completed".into());
        }
        raw.extend_from_slice(&tmp[..n]);
        if let Some(pos) = raw.windows(4).position(|w| w == b"\r\n\r\n") {
            break pos;
        }
        if raw.len() > 64 * 1024 {
            return Err("CDP /json HTTP response headers too large".into());
        }
    };

    let headers = String::from_utf8_lossy(&raw[..header_end]).into_owned();
    let status_line = headers.lines().next().unwrap_or("");
    if !status_line.contains(" 200") {
        return Err(format!("CDP /json returned non-200 status: {status_line}").into());
    }

    let content_length: Option<usize> = headers.lines().find_map(|line| {
        let (k, v) = line.split_once(':')?;
        if k.trim().eq_ignore_ascii_case("content-length") {
            v.trim().parse::<usize>().ok()
        } else {
            None
        }
    });

    let is_chunked = headers.lines().any(|line| {
        let lower = line.to_ascii_lowercase();
        lower.starts_with("transfer-encoding:") && lower.contains("chunked")
    });

    let body_start = header_end + 4;
    let body_bytes = if let Some(expected_len) = content_length {
        let mut body = Vec::with_capacity(expected_len);
        let already = &raw[body_start..];
        let take = already.len().min(expected_len);
        body.extend_from_slice(&already[..take]);
        if body.len() < expected_len {
            let cur = body.len();
            body.resize(expected_len, 0);
            stream.read_exact(&mut body[cur..])?;
        }
        body
    } else if is_chunked {
        let mut chunk_buf = raw[body_start..].to_vec();
        while !chunk_buf.windows(5).any(|w| w == b"0\r\n\r\n") {
            let n = stream.read(&mut tmp)?;
            if n == 0 {
                break;
            }
            chunk_buf.extend_from_slice(&tmp[..n]);
        }
        decode_chunked(&chunk_buf)?
    } else {
        let mut body = raw[body_start..].to_vec();
        let _ = stream.read_to_end(&mut body);
        body
    };

    let targets: Vec<CdpTarget> = serde_json::from_slice(&body_bytes)?;
    Ok(targets)
}

pub fn decode_chunked(mut data: &[u8]) -> Result<Vec<u8>> {
    let mut out = Vec::with_capacity(data.len());
    loop {
        let crlf = data
            .windows(2)
            .position(|w| w == b"\r\n")
            .ok_or("Invalid chunked encoding: missing chunk size CRLF")?;
        let size_str = std::str::from_utf8(&data[..crlf])?
            .split(';')
            .next()
            .unwrap_or("")
            .trim();
        let chunk_len = usize::from_str_radix(size_str, 16)?;
        data = &data[crlf + 2..];
        if chunk_len == 0 {
            break;
        }
        if data.len() < chunk_len + 2 {
            return Err("Invalid chunked encoding: truncated chunk".into());
        }
        out.extend_from_slice(&data[..chunk_len]);
        data = &data[chunk_len + 2..];
    }
    Ok(out)
}

pub fn filter_antigravity_pages(targets: Vec<CdpTarget>) -> Vec<CdpTarget> {
    targets
        .into_iter()
        .filter(|t| {
            if t.target_type != "page" || t.web_socket_debugger_url.is_empty() {
                return false;
            }
            if t.url.starts_with("devtools://")
                || t.url.starts_with("chrome-extension://")
                || t.url.starts_with("data:")
            {
                return false;
            }
            // Strictly attach only to Antigravity UI (`https://127.0.0.1:` or workbench/launchpad),
            // never to user localhost dev servers (`http://127.0.0.1:8787/`, etc.).
            t.url.starts_with("https://127.0.0.1:")
                || t.url.contains("workbench")
                || t.url.contains("launchpad")
        })
        .collect()
}

pub fn filter_antigravity_purge_targets(targets: Vec<CdpTarget>) -> Vec<CdpTarget> {
    targets
        .into_iter()
        .filter(|t| {
            if t.web_socket_debugger_url.is_empty() {
                return false;
            }
            let kind = t.target_type.as_str();
            if !matches!(kind, "page" | "iframe" | "webview") {
                return false;
            }
            if t.url.starts_with("devtools://")
                || t.url.starts_with("chrome-extension://")
                || t.url.starts_with("http://")
                || t.url.starts_with("data:")
            {
                return false;
            }
            t.url.starts_with("https://127.0.0.1:")
                || t.url.starts_with("plugin://")
                || t.url.contains("workbench")
                || t.url.contains("launchpad")
        })
        .collect()
}

pub fn connect_ws(ws_url: &str, read_timeout: Duration) -> Result<WsClient> {
    WsClient::connect(ws_url, read_timeout)
}

pub fn evaluate_once(
    ws_url: &str,
    expression: &str,
    return_by_value: bool,
    await_promise: bool,
    timeout: Duration,
) -> Result<Value> {
    let mut ws = connect_ws(ws_url, Duration::from_millis(250))?;
    let payload = json!({
        "id": 1,
        "method": "Runtime.evaluate",
        "params": {
            "expression": expression,
            "returnByValue": return_by_value,
            "awaitPromise": await_promise,
        }
    });
    ws.send_text(&payload.to_string())?;

    let deadline = Instant::now() + timeout;
    while Instant::now() < deadline {
        match ws.read_event()? {
            WsEvent::Text(txt) => {
                if let Ok(msg) = serde_json::from_str::<Value>(&txt) {
                    if msg.get("id").and_then(Value::as_u64) == Some(1) {
                        ws.close();
                        if let Some(err) = msg.get("error") {
                            let err_msg = err
                                .get("message")
                                .and_then(Value::as_str)
                                .unwrap_or("CDP error");
                            return Err(err_msg.into());
                        }
                        if let Some(ex) = msg.pointer("/result/exceptionDetails") {
                            let text = ex
                                .get("text")
                                .and_then(Value::as_str)
                                .unwrap_or("Runtime exception");
                            return Err(text.into());
                        }
                        return Ok(msg
                            .pointer("/result/result/value")
                            .cloned()
                            .unwrap_or(Value::Null));
                    }
                }
            }
            WsEvent::Ping(data) => {
                let _ = ws.send_pong(&data);
            }
            WsEvent::Close => break,
            WsEvent::Timeout | WsEvent::Binary(_) | WsEvent::Pong(_) => continue,
        }
    }

    ws.close();
    Err("CDP evaluation timeout".into())
}

pub fn verify_live() -> Result<VerifyOutcome> {
    let info = read_port_info().ok_or_else(|| {
        format!(
            "DevToolsActivePort not found at: {}",
            crate::paths::resolve_port_file().display()
        )
    })?;

    let targets = fetch_targets(info.port, Duration::from_millis(2500))?;
    let pages = filter_antigravity_pages(targets);
    if pages.is_empty() {
        return Err(format!(
            "No Antigravity CDP page targets found on port {}.",
            info.port
        )
        .into());
    }

    let mut results = Vec::with_capacity(pages.len());
    let mut themed_count = 0usize;
    let mut has_live_blur = false;
    let mut has_has_selector = false;

    for page in &pages {
        let mut report = evaluate_once(
            &page.web_socket_debugger_url,
            INSPECT_EXPR,
            true,
            true,
            Duration::from_secs(4),
        )?;
        let active = report
            .get("themeActive")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let live_blur = report
            .get("hasLiveBlurRule")
            .and_then(Value::as_bool)
            .unwrap_or(false)
            || report
                .get("styleHasLiveBlur")
                .and_then(Value::as_bool)
                .unwrap_or(false)
            || report
                .get("modalHasLiveBlur")
                .and_then(Value::as_bool)
                .unwrap_or(false);
        let has_count = report
            .get("hasSelectorCount")
            .and_then(Value::as_u64)
            .unwrap_or(0);
        if active {
            themed_count += 1;
            if live_blur {
                has_live_blur = true;
            }
            if has_count > 0 {
                has_has_selector = true;
            }
        }
        if let Some(obj) = report.as_object_mut() {
            obj.insert("id".into(), Value::String(page.id.clone()));
            obj.insert("title".into(), Value::String(page.title.clone()));
        }
        results.push(report);
    }

    Ok(VerifyOutcome {
        port: info.port,
        results,
        themed_count,
        total_count: pages.len(),
        has_live_blur,
        has_has_selector,
    })
}

pub fn cleanup_open_pages() -> Result<usize> {
    let Some(info) = read_port_info() else {
        return Ok(0);
    };
    let targets = fetch_targets(info.port, Duration::from_millis(2000))?;
    let pages = filter_antigravity_pages(targets);
    let mut cleared = 0usize;
    for page in pages {
        if evaluate_once(
            &page.web_socket_debugger_url,
            REMOVE_THEME_EXPR,
            false,
            false,
            Duration::from_millis(2500),
        )
        .is_ok()
        {
            cleared += 1;
        }
    }
    Ok(cleared)
}

pub fn purge_open_pages_memory() -> Value {
    let Some(info) = read_port_info() else {
        return json!({ "pages": 0, "targets": 0, "pressureCount": 0, "heapBeforeMb": 0.0, "heapAfterMb": 0.0, "heapFreedMb": 0.0 });
    };
    let Ok(targets) = fetch_targets(info.port, Duration::from_millis(1200)) else {
        return json!({ "pages": 0, "targets": 0, "pressureCount": 0, "heapBeforeMb": 0.0, "heapAfterMb": 0.0, "heapFreedMb": 0.0 });
    };
    let pages = filter_antigravity_purge_targets(targets);
    let mut purged_pages = 0usize;
    let mut pressure_count = 0usize;
    let mut before_total = 0.0f64;
    let mut after_total = 0.0f64;

    fn send_wait(ws: &mut WsClient, id: u64, method: &str, params: Value, timeout: Duration) -> Option<Value> {
        let req = json!({ "id": id, "method": method, "params": params });
        ws.send_text(&req.to_string()).ok()?;
        let deadline = Instant::now() + timeout;
        while Instant::now() < deadline {
            match ws.read_event() {
                Ok(WsEvent::Text(txt)) => {
                    if let Ok(msg) = serde_json::from_str::<Value>(&txt) {
                        if msg.get("id").and_then(Value::as_u64) == Some(id) {
                            return msg.get("result").cloned();
                        }
                    }
                }
                Ok(WsEvent::Ping(data)) => {
                    let _ = ws.send_pong(&data);
                }
                Ok(WsEvent::Close) => break,
                Ok(_) => continue,
                Err(_) => break,
            }
        }
        None
    }

    fn extract_heap_bytes(metrics_res: Option<Value>) -> f64 {
        metrics_res
            .as_ref()
            .and_then(|v| v.get("metrics"))
            .and_then(Value::as_array)
            .and_then(|arr| {
                arr.iter().find(|m| {
                    m.get("name").and_then(Value::as_str) == Some("JSHeapUsedSize")
                })
            })
            .and_then(|m| m.get("value").and_then(Value::as_f64))
            .unwrap_or(0.0)
    }

    for target in pages {
        let Ok(mut ws) = connect_ws(&target.web_socket_debugger_url, Duration::from_millis(220)) else {
            continue;
        };
        let is_ui = matches!(target.target_type.as_str(), "page" | "iframe" | "webview");
        let b_bytes = if is_ui {
            let _ = send_wait(&mut ws, 1, "Performance.enable", json!({}), Duration::from_millis(350));
            extract_heap_bytes(send_wait(
                &mut ws,
                2,
                "Performance.getMetrics",
                json!({}),
                Duration::from_millis(450),
            ))
        } else {
            0.0
        };
        if send_wait(
            &mut ws,
            3,
            "Memory.simulatePressureNotification",
            json!({ "level": "moderate" }),
            Duration::from_millis(650),
        )
        .is_some()
        {
            pressure_count += 1;
        }
        let _ = send_wait(&mut ws, 5, "HeapProfiler.enable", json!({}), Duration::from_millis(350));
        let _ = send_wait(
            &mut ws,
            6,
            "HeapProfiler.collectGarbage",
            json!({}),
            Duration::from_millis(1200),
        );
        let _ = send_wait(
            &mut ws,
            7,
            "HeapProfiler.collectGarbage",
            json!({}),
            Duration::from_millis(900),
        );
        let _ = send_wait(&mut ws, 8, "HeapProfiler.disable", json!({}), Duration::from_millis(250));
        let a_bytes = if is_ui {
            let a = extract_heap_bytes(send_wait(
                &mut ws,
                9,
                "Performance.getMetrics",
                json!({}),
                Duration::from_millis(450),
            ));
            let _ = send_wait(&mut ws, 10, "Performance.disable", json!({}), Duration::from_millis(250));
            a
        } else {
            0.0
        };
        ws.close();
        purged_pages += 1;
        before_total += b_bytes;
        after_total += if a_bytes > 0.0 { a_bytes } else { b_bytes };
    }

    let b_mb = ((before_total / 1_048_576.0) * 100.0).round() / 100.0;
    let a_mb = ((after_total / 1_048_576.0) * 100.0).round() / 100.0;
    let f_mb = (((before_total - after_total).max(0.0) / 1_048_576.0) * 100.0).round() / 100.0;
    json!({
        "pages": purged_pages,
        "targets": purged_pages,
        "pressureCount": pressure_count,
        "heapBeforeMb": b_mb,
        "heapAfterMb": a_mb,
        "heapFreedMb": f_mb
    })
}

pub fn audit_selectors() -> Result<Option<(u16, Value)>> {
    let Some(info) = read_port_info() else {
        return Ok(None);
    };
    let targets = fetch_targets(info.port, Duration::from_millis(2000))?;
    let pages = filter_antigravity_pages(targets);
    let Some(page) = pages.first() else {
        return Ok(None);
    };
    let val = evaluate_once(
        &page.web_socket_debugger_url,
        SELECTOR_AUDIT_EXPR,
        true,
        false,
        Duration::from_secs(3),
    )?;
    Ok(Some((info.port, val)))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::ws::compute_accept_key;
    use std::net::TcpListener;
    use std::thread;

    #[test]
    fn filters_only_antigravity_ui_pages() {
        let targets = vec![
            CdpTarget {
                id: "1".into(),
                target_type: "page".into(),
                title: "UI".into(),
                url: "https://127.0.0.1:53265/".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/1".into(),
            },
            CdpTarget {
                id: "2".into(),
                target_type: "page".into(),
                title: "DevServer8787".into(),
                url: "http://127.0.0.1:8787/projection".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/2".into(),
            },
            CdpTarget {
                id: "3".into(),
                target_type: "page".into(),
                title: "DevServer8789".into(),
                url: "http://127.0.0.1:8789/".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/3".into(),
            },
            CdpTarget {
                id: "4".into(),
                target_type: "page".into(),
                title: "DevTools".into(),
                url: "devtools://devtools/bundled/inspector.html".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/4".into(),
            },
            CdpTarget {
                id: "5".into(),
                target_type: "page".into(),
                title: "Workbench".into(),
                url: "vscode-file://vscode-app/workbench.html".into(),
                web_socket_debugger_url: "ws://127.0.0.1:9000/devtools/page/5".into(),
            },
        ];

        let filtered = filter_antigravity_pages(targets);
        let ids: Vec<&str> = filtered.iter().map(|t| t.id.as_str()).collect();
        assert_eq!(ids, vec!["1", "5"]);
    }

    #[test]
    fn decodes_chunked_body() {
        let raw = b"4\r\nWiki\r\n5\r\npedia\r\n0\r\n\r\n";
        assert_eq!(decode_chunked(raw).unwrap(), b"Wikipedia");
    }

    #[test]
    fn loopback_fetch_targets_and_evaluate_once() {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let port = listener.local_addr().unwrap().port();

        let srv = thread::spawn(move || {
            // 1. Handle GET /json
            {
                let (mut s, _) = listener.accept().unwrap();
                let mut buf = [0u8; 512];
                let _ = s.read(&mut buf);
                let body = format!(
                    r#"[{{"id":"p1","type":"page","title":"AGY","url":"https://127.0.0.1:53265/","webSocketDebuggerUrl":"ws://127.0.0.1:{port}/devtools/page/p1"}}]"#
                );
                let resp = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{}",
                    body.len(),
                    body
                );
                s.write_all(resp.as_bytes()).unwrap();
            }
            // 2. Handle WS Runtime.evaluate
            {
                let (mut s, _) = listener.accept().unwrap();
                let mut buf = [0u8; 1024];
                let n = s.read(&mut buf).unwrap();
                let req = String::from_utf8_lossy(&buf[..n]);
                let key = req
                    .lines()
                    .find_map(|l| {
                        let (k, v) = l.split_once(':')?;
                        k.trim().eq_ignore_ascii_case("sec-websocket-key").then(|| v.trim().to_string())
                    })
                    .unwrap();
                let accept = compute_accept_key(&key);
                s.write_all(
                    format!("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: {accept}\r\n\r\n").as_bytes(),
                ).unwrap();

                let mut h = [0u8; 2];
                s.read_exact(&mut h).unwrap();
                let len7 = (h[1] & 0x7F) as usize;
                let len = if len7 == 126 {
                    let mut ext = [0u8; 2];
                    s.read_exact(&mut ext).unwrap();
                    u16::from_be_bytes(ext) as usize
                } else {
                    len7
                };
                let mut mask = [0u8; 4];
                s.read_exact(&mut mask).unwrap();
                let mut data = vec![0u8; len];
                s.read_exact(&mut data).unwrap();

                let reply = br#"{"id":1,"result":{"result":{"value":{"ok":true}}}}"#;
                let mut frame = vec![0x81, reply.len() as u8];
                frame.extend_from_slice(reply);
                s.write_all(&frame).unwrap();
            }
        });

        let targets = fetch_targets(port, Duration::from_secs(2)).unwrap();
        assert_eq!(targets.len(), 1);
        let val = evaluate_once(
            &targets[0].web_socket_debugger_url,
            "({ok:true})",
            true,
            false,
            Duration::from_secs(2),
        )
        .unwrap();
        assert_eq!(val.get("ok"), Some(&Value::Bool(true)));
        srv.join().unwrap();
    }

    #[test]
    fn detects_critical_ui_drift_only_when_ready_and_multiple_core_missing() {
        let not_ready = json!({ "ready": false, "missingCore": ["shell", "sheet", "sidebar"] });
        assert!(detect_critical_drift(&not_ready).is_empty());

        let one_missing = json!({ "ready": true, "missingCore": ["titlebar"] });
        assert!(detect_critical_drift(&one_missing).is_empty());

        let drifted = json!({ "ready": true, "missingCore": ["shell", "mainBody"] });
        assert_eq!(detect_critical_drift(&drifted), vec!["shell", "mainBody"]);
    }

    #[test]
    fn filters_safe_antigravity_purge_targets() {
        let mk = |tt: &str, url: &str, ws: &str| CdpTarget {
            id: format!("{tt}:{url}"),
            target_type: tt.to_string(),
            title: String::new(),
            url: url.to_string(),
            web_socket_debugger_url: ws.to_string(),
        };
        let filtered = filter_antigravity_purge_targets(vec![
            mk("page", "https://127.0.0.1:53456/c/1", "ws://127.0.0.1:1/a"),
            mk("iframe", "plugin://swarm--board/?x=1", "ws://127.0.0.1:1/b"),
            mk("worker", "", "ws://127.0.0.1:1/c"),
            mk("page", "data:text/html,hi", "ws://127.0.0.1:1/f"),
            mk("page", "http://127.0.0.1:8787/", "ws://127.0.0.1:1/d"),
            mk("page", "devtools://devtools/bundled/inspector.html", "ws://127.0.0.1:1/e"),
            mk("page", "https://127.0.0.1:53456/no-ws", ""),
        ]);
        let ids: Vec<String> = filtered.into_iter().map(|t| t.id).collect();
        assert_eq!(
            ids,
            vec![
                "page:https://127.0.0.1:53456/c/1",
                "iframe:plugin://swarm--board/?x=1",
            ]
        );
    }
}
