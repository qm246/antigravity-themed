//! Lazy HTTP Payload Compiler: merges themes/themes.json + engine/core.js -> dist/theme_payload.js
//! and emits compacted lazy modules (`studio.js`, `boot.js`, `reveal.js`, `palette.js`, `reader.js`) beside it.
//! Only small SVGs are inlined; wallpapers, MP4s & starfield assets load on-demand via HTTP.

use crate::config::atomic_write;
use crate::md5::Md5;
use crate::Result;
use serde_json::{Map, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::Instant;

const ASSET_KEYS: &[&str] = &[
    "wallpaper",
    "wallpaperVideo",
    "sticker",
    "cornerSvg",
    "userAvatar",
    "agentAvatar",
];
const PLACEHOLDER: &str = "/*__THEMES_PLACEHOLDER__*/{}";
const BOOT_ASSETS_PLACEHOLDER: &str = "/*__BOOT_ASSETS_PLACEHOLDER__*/{}";
const BUILD_VER_PLACEHOLDER: &str = r#"/*__BUILD_VER_PLACEHOLDER__*/"dev""#;
const LAZY_MODULES: &[&str] = &["studio.js", "boot.js", "reveal.js", "palette.js", "reader.js", "jarvis.js", "tools.js", "ambient.js", "inspect.js", "pet.js", "extras.js"];
const STATIC_CSS_MODULES: &[&str] = &["base.css", "reader.css", "studio.css", "jarvis.css", "pet.css", "overlays.css", "home.css"];

/// Compact pure CSS stylesheet while preserving `calc(...)`, strings, and media queries.
pub fn compact_css(src: &str) -> String {
    let mut no_comments = String::with_capacity(src.len());
    let mut rest = src;
    while let Some(start) = rest.find("/*") {
        no_comments.push_str(&rest[..start]);
        if let Some(end) = rest[start + 2..].find("*/") {
            rest = &rest[start + 2 + end + 2..];
        } else {
            rest = "";
            break;
        }
    }
    no_comments.push_str(rest);

    let chars: Vec<char> = no_comments.chars().collect();
    let n = chars.len();
    let mut out = String::with_capacity(no_comments.len());
    let mut brace_depth = 0usize;
    let mut i = 0usize;
    while i < n {
        let ch = chars[i];
        if ch == '"' || ch == '\'' {
            let q = ch;
            out.push(ch);
            i += 1;
            while i < n {
                let c = chars[i];
                out.push(c);
                if c == '\\' && i + 1 < n {
                    i += 1;
                    out.push(chars[i]);
                } else if c == q {
                    i += 1;
                    break;
                }
                i += 1;
            }
            continue;
        }
        if matches!(ch, ' ' | '\t' | '\r' | '\n') {
            while i < n && matches!(chars[i], ' ' | '\t' | '\r' | '\n') {
                i += 1;
            }
            let prev = out.chars().last().unwrap_or('\0');
            let nxt = if i < n { chars[i] } else { '\0' };
            if prev == ';' && nxt == '}' {
                out.pop();
                continue;
            }
            // P25: Also safely strip redundant spaces around selector combinators '>' and '~' outside { ... }
            // (never around '+'/'-' to protect calc(100vh - 24px))
            let sel_comb = brace_depth == 0
                && (matches!(prev, '>' | '~') || matches!(nxt, '>' | '~'));
            let drop = sel_comb
                || matches!(prev, '\0' | '{' | '}' | ';' | ':' | ',' | '(')
                || matches!(nxt, '{' | '}' | ';' | ',' | ')' | '!');
            if !drop {
                out.push(' ');
            }
            continue;
        }
        if ch == '{' {
            brace_depth = brace_depth.saturating_add(1);
        } else if ch == '}' {
            brace_depth = brace_depth.saturating_sub(1);
            if out.ends_with(';') {
                out.pop();
            }
        }
        out.push(ch);
        i += 1;
    }
    out
}

fn is_js_ident(ch: char) -> bool {
    ch.is_ascii_alphanumeric() || ch == '_' || ch == '$'
}

fn ends_with_js_keyword(out: &str, kw: &str) -> bool {
    let trimmed = out.trim_end_matches(|c| c == ' ' || c == '\t');
    let Some(prefix) = trimmed.strip_suffix(kw) else {
        return false;
    };
    !prefix.chars().last().map(is_js_ident).unwrap_or(false)
}

/// Safe UTF-8 JS & template-literal compactor: strips comments & redundant whitespace while preserving
/// strings, regexes, ASI boundaries, placeholders, and HTML/CSS semantics.
pub fn compact_js(src: &str) -> String {
    let chars: Vec<(usize, char)> = src.char_indices().collect();
    let n = chars.len();
    let mut out = String::with_capacity(src.len());
    let mut tpl_brace_stack: Vec<usize> = Vec::new();
    let mut just_closed_interp = false;
    let mut i = 0;

    while i < n {
        let (byte_idx, ch) = chars[i];

        // Inside template literal raw text (outside ${...})
        if tpl_brace_stack.last().copied() == Some(0) {
            if ch == '\\' && i + 1 < n {
                just_closed_interp = false;
                out.push(ch);
                out.push(chars[i + 1].1);
                i += 2;
                continue;
            }
            if ch == '`' {
                just_closed_interp = false;
                tpl_brace_stack.pop();
                out.push('`');
                i += 1;
                continue;
            }
            if ch == '$' && i + 1 < n && chars[i + 1].1 == '{' {
                just_closed_interp = false;
                if let Some(top) = tpl_brace_stack.last_mut() {
                    *top = 1;
                }
                out.push_str("${");
                i += 2;
                continue;
            }
            if matches!(ch, ' ' | '\t' | '\r' | '\n') {
                let was_interp = just_closed_interp;
                just_closed_interp = false;
                let mut had_nl = false;
                while i < n && matches!(chars[i].1, ' ' | '\t' | '\r' | '\n') {
                    if matches!(chars[i].1, '\r' | '\n') {
                        had_nl = true;
                    }
                    i += 1;
                }
                let prev = out.chars().last().unwrap_or('\0');
                let nxt = if i < n { chars[i].1 } else { '\0' };
                let tail = if i < n { &src[chars[i].0..] } else { "" };
                let is_imp = tail.starts_with("!important");
                // Guard HTML entities (&amp; &lt; &gt; &nbsp; &#...;) so we never drop space after them
                let is_html_entity = prev == ';'
                    && out
                        .rsplit_once('&')
                        .map(|(_, ent)| ent.len() <= 8 && ent.ends_with(';') && ent[..ent.len() - 1].chars().all(|c| c.is_ascii_alphanumeric() || c == '#'))
                        .unwrap_or(false);
                const CSS_AFTER_COLON: &[&str] = &[
                    "none", "auto", "transparent", "solid", "dashed", "dotted", "block", "flex",
                    "inline", "grid", "fixed", "relative", "absolute", "sticky", "static",
                    "hidden", "visible", "pointer", "default", "zoom-in", "center", "cover",
                    "contain", "no-repeat", "rgba(", "rgb(", "hsl(", "linear-", "radial-",
                    "var(", "calc(", "inset", "bold", "normal", "uppercase", "lowercase",
                    "ellipsis", "nowrap", "wrap", "pre", "border-box", "content-box", "scale(",
                    "translate", "scroll", "smooth", "opacity", "background", "color", "border",
                    "box-shadow", "transform", "all", "both", "ease", "linear", "forwards",
                    "backwards", "alternate", "paused", "running", "polygon(", "url(", "evenodd",
                    "repeat", "column", "row", "space-between", "space-around", "space-evenly",
                    "stretch", "start", "end", "flex-start", "flex-end", "left", "right", "top",
                    "bottom", "italic", "underline", "break-word", "anywhere", "inherit",
                    "initial", "unset", "currentColor", "clamp(", "attr(", "fit-content",
                    "max-content", "min-content", "inline-flex", "tabular-nums", "drop-shadow(",
                    "cubic-bezier(", "baseline", "rotate(", "contrast(", "saturate(", "blur(",
                    "brightness(", "grayscale(", "minmax(", "layout", "style", "paint", "strict",
                    "isolate", "infinite", "system-ui", "monospace", "ui-monospace", "sans-serif",
                    "cursive", "text", "clip", "'SF", "\"SF",
                ];
                const CSS_AFTER_COMMA: &[&str] = &[
                    "rgba(", "rgb(", "hsl(", "linear-", "radial-", "transparent", "var(", "calc(",
                    "opacity", "background", "color", "border", "box-shadow", "transform",
                    "inset", "none", "auto", "url(", "body.", "body:", "body[", "html",
                    "ui-monospace", "monospace", "sans-serif", "system-ui", "-apple-system",
                    "Menlo", "Consolas", "Monaco",
                ];
                let is_css_val_sep = (prev == ','
                    && (nxt.is_ascii_digit()
                        || matches!(nxt, '.' | '-' | '#' | '$' | '[' | ':' | '@')
                        || CSS_AFTER_COMMA.iter().any(|kw| tail.starts_with(kw))))
                    || (prev == ':'
                        && (nxt.is_ascii_digit()
                            || matches!(nxt, '.' | '-' | '#' | '$')
                            || CSS_AFTER_COLON.iter().any(|kw| tail.starts_with(kw))));
                let drop_prev = prev == '{' || (prev == ';' && !is_html_entity) || (prev == '}' && !was_interp);
                const BLOCK_END_TAGS: &[&str] = &[
                    "</div>", "</label>", "</section>", "</header>", "</nav>", "</ul>", "</li>",
                    "</tr>", "</td>", "</th>", "</table>", "</option>", "</select>", "</svg>",
                    "</style>", "/>",
                ];
                let drop_inter_block = had_nl
                    && prev == '>'
                    && nxt == '<'
                    && BLOCK_END_TAGS.iter().any(|tag| out.ends_with(tag));
                if nxt == '}' && prev == ';' && !is_html_entity {
                    out.pop();
                    continue;
                }
                if is_imp
                    || is_css_val_sep
                    || drop_prev
                    || drop_inter_block
                    || matches!(nxt, '{' | '}' | ';')
                {
                    continue;
                }
                if had_nl && (prev == '`' || nxt == '`') {
                    continue;
                }
                out.push(' ');
                continue;
            }
            just_closed_interp = false;
            out.push(ch);
            i += 1;
            continue;
        }

        // Normal JS code (or inside ${...} expression)
        if ch == '"' || ch == '\'' {
            let q = ch;
            out.push(ch);
            i += 1;
            while i < n {
                let c = chars[i].1;
                out.push(c);
                if c == '\\' && i + 1 < n {
                    i += 1;
                    out.push(chars[i].1);
                } else if c == q {
                    i += 1;
                    break;
                }
                i += 1;
            }
            continue;
        }
        if ch == '`' {
            tpl_brace_stack.push(0);
            out.push('`');
            i += 1;
            continue;
        }
        if ch == '/' && i + 1 < n && chars[i + 1].1 == '/' {
            while i < n && chars[i].1 != '\n' {
                i += 1;
            }
            continue;
        }
        if ch == '/' && i + 1 < n && chars[i + 1].1 == '*' {
            if let Some(end_rel) = src[byte_idx + 2..].find("*/") {
                let end_byte = byte_idx + 2 + end_rel + 2;
                let blk = &src[byte_idx..end_byte];
                if blk.contains("_PLACEHOLDER__") {
                    out.push_str(blk);
                }
                while i < n && chars[i].0 < end_byte {
                    i += 1;
                }
                continue;
            }
        }
        if ch == '/' {
            let prev_ch = out
                .trim_end_matches(|c| c == ' ' || c == '\t')
                .chars()
                .last()
                .unwrap_or('\0');
            let is_rx = matches!(
                prev_ch,
                '\0' | '('
                    | '['
                    | '{'
                    | ','
                    | ';'
                    | ':'
                    | '='
                    | '!'
                    | '&'
                    | '|'
                    | '?'
                    | '+'
                    | '-'
                    | '*'
                    | '%'
                    | '^'
                    | '~'
                    | '<'
                    | '>'
                    | '\n'
            ) || ["return", "case", "typeof", "in", "of", "throw", "else", "do"]
                .iter()
                .any(|kw| ends_with_js_keyword(&out, kw));
            if is_rx {
                out.push('/');
                i += 1;
                let mut in_cc = false;
                while i < n {
                    let c = chars[i].1;
                    out.push(c);
                    if c == '\\' && i + 1 < n {
                        i += 1;
                        out.push(chars[i].1);
                    } else if c == '[' {
                        in_cc = true;
                    } else if c == ']' {
                        in_cc = false;
                    } else if c == '/' && !in_cc {
                        i += 1;
                        break;
                    } else if c == '\n' {
                        break;
                    }
                    i += 1;
                }
                continue;
            }
        }
        if ch == '{' {
            if let Some(top) = tpl_brace_stack.last_mut() {
                if *top > 0 {
                    *top += 1;
                }
            }
            out.push('{');
            i += 1;
            continue;
        }
        if ch == '}' {
            if let Some(top) = tpl_brace_stack.last_mut() {
                if *top > 0 {
                    *top -= 1;
                    if *top == 0 {
                        just_closed_interp = true;
                    }
                }
            }
            out.push('}');
            i += 1;
            continue;
        }
        if ch == ' ' || ch == '\t' {
            while i < n && (chars[i].1 == ' ' || chars[i].1 == '\t') {
                i += 1;
            }
            let prev = out.chars().last().unwrap_or('\0');
            let nxt = if i < n { chars[i].1 } else { '\0' };
            let need_space = (is_js_ident(prev) && (is_js_ident(nxt) || nxt == '/'))
                || (prev == '+' && nxt == '+')
                || (prev == '-' && nxt == '-')
                || (prev == '/' && nxt == '/');
            if need_space {
                out.push(' ');
            }
            continue;
        }
        if ch == '\r' || ch == '\n' {
            while i < n && matches!(chars[i].1, ' ' | '\t' | '\r' | '\n') {
                i += 1;
            }
            let prev = out.chars().last().unwrap_or('\0');
            let nxt = if i < n { chars[i].1 } else { '\0' };
            let tail = if i < n { &src[chars[i].0..] } else { "" };
            let cont_after_brace = prev == '}'
                && (tail.starts_with("else")
                    || tail.starts_with("catch")
                    || tail.starts_with("finally")
                    || matches!(nxt, ';' | ')' | ']' | ','));
            if !matches!(
                prev,
                '\0' | '\n' | ';' | '{' | ',' | '(' | '[' | ':' | '?' | '=' | '&' | '|' | '.' | '!' | '~' | '<' | '>' | '*' | '%' | '^'
            ) && nxt != '}'
                && !cont_after_brace
            {
                out.push('\n');
            }
            continue;
        }
        out.push(ch);
        i += 1;
    }

    out
}

#[derive(Debug, Clone)]
pub struct BuildOptions {
    pub themes_path: PathBuf,
    pub engine_path: PathBuf,
    pub out_path: PathBuf,
}

#[derive(Debug, Clone)]
pub struct BuildReport {
    pub out_path: PathBuf,
    pub size_bytes: usize,
    pub theme_names: Vec<String>,
    pub elapsed_ms: u128,
}

#[derive(Debug, Clone)]
pub struct ThemeSummary {
    pub name: String,
    pub concept: String,
    pub is_light: bool,
    pub media_type: String,
    pub has_wallpaper: bool,
    pub has_video: bool,
    pub has_sticker: bool,
}

fn percent_encode_svg(svg_text: &str) -> String {
    let mut out = String::with_capacity("data:image/svg+xml,".len() + svg_text.len() + 32);
    out.push_str("data:image/svg+xml,");
    const HEX: &[u8; 16] = b"0123456789ABCDEF";
    for &b in svg_text.as_bytes() {
        let keep = b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~');
        if keep {
            out.push(b as char);
        } else {
            out.push('%');
            out.push(HEX[(b >> 4) as usize] as char);
            out.push(HEX[(b & 0x0f) as usize] as char);
        }
    }
    out
}

fn normalize_rel_asset(trimmed: &str) -> String {
    trimmed
        .replace('\\', "/")
        .trim_start_matches("./")
        .trim_start_matches('/')
        .to_string()
}

pub fn resolve_asset_value(value: &Value, themes_dir: &Path) -> Result<Value> {
    let Some(s) = value.as_str() else {
        return Ok(value.clone());
    };
    let trimmed = s.trim();
    if trimmed.is_empty()
        || trimmed.starts_with("data:")
        || trimmed.starts_with("http://")
        || trimmed.starts_with("https://")
    {
        return Ok(Value::String(trimmed.to_string()));
    }

    let raw_path = Path::new(trimmed);
    let asset_path = if raw_path.is_absolute() {
        raw_path.to_path_buf()
    } else {
        themes_dir.join(raw_path)
    };
    if !asset_path.is_file() {
        return Err(format!(
            "Theme asset not found: {} (resolved: {})",
            trimmed,
            asset_path.display()
        )
        .into());
    }

    let ext = asset_path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())
        .unwrap_or_default();

    if ext == "svg" {
        let svg_text = fs::read_to_string(&asset_path)?;
        if svg_text.len() <= 1024 {
            return Ok(Value::String(percent_encode_svg(&svg_text)));
        }
    }

    // Keep rasters and videos as clean relative paths for Lazy HTTP serving via Rust Media Server.
    Ok(Value::String(normalize_rel_asset(trimmed)))
}

pub fn build_boot_assets(themes_dir: &Path) -> Result<Map<String, Value>> {
    let mut boot = Map::new();

    let lazy_candidates = [
        ("starfieldBg", "assets/starfield-boot-bg.jpg"),
        ("agyColorIcon", "assets/agy-icon-color.png"),
    ];
    for (key, rel) in lazy_candidates {
        let full = themes_dir.join(rel);
        if full.is_file() {
            boot.insert(key.into(), Value::String(rel.into()));
        }
    }

    Ok(boot)
}

pub fn build_payload(opts: &BuildOptions) -> Result<BuildReport> {
    let started = Instant::now();

    if !opts.themes_path.is_file() {
        return Err(format!("themes.json not found: {}", opts.themes_path.display()).into());
    }
    if !opts.engine_path.is_file() {
        return Err(format!("core.js not found: {}", opts.engine_path.display()).into());
    }

    let themes_text = fs::read_to_string(&opts.themes_path)?;
    let parsed: Value = serde_json::from_str(&themes_text)?;
    let themes_map = parsed
        .as_object()
        .filter(|m| !m.is_empty())
        .ok_or("themes.json must be a non-empty JSON object keyed by theme name.")?;

    let themes_dir = opts.themes_path.parent().unwrap_or_else(|| Path::new("."));
    let mut resolved_themes = Map::with_capacity(themes_map.len());
    let mut theme_names = Vec::with_capacity(themes_map.len());

    for (name, cfg_val) in themes_map {
        let cfg_obj = cfg_val
            .as_object()
            .ok_or_else(|| format!("Theme '{name}' must be a JSON object."))?;
        let mut copied = cfg_obj.clone();
        for key in ASSET_KEYS {
            if let Some(val) = copied.get(*key) {
                let resolved = resolve_asset_value(val, themes_dir)?;
                copied.insert((*key).to_string(), resolved);
            }
        }
        theme_names.push(name.clone());
        resolved_themes.insert(name.clone(), Value::Object(copied));
    }

    let engine_src = fs::read_to_string(&opts.engine_path)?;
    let matches = engine_src.matches(PLACEHOLDER).count();
    if matches != 1 {
        return Err(format!(
            "Expected exactly 1 '{PLACEHOLDER}' placeholder in {}, found {matches}.",
            opts.engine_path.display()
        )
        .into());
    }

    let themes_json = serde_json::to_string(&Value::Object(resolved_themes))?;
    let mut compiled = engine_src.replacen(PLACEHOLDER, &themes_json, 1);

    if compiled.contains(BOOT_ASSETS_PLACEHOLDER) {
        let boot_assets = build_boot_assets(themes_dir)?;
        let boot_json = serde_json::to_string(&Value::Object(boot_assets))?;
        compiled = compiled.replacen(BOOT_ASSETS_PLACEHOLDER, &boot_json, 1);
    }

    let engine_dir = opts.engine_path.parent().unwrap_or_else(|| Path::new("."));
    let out_dir = opts.out_path.parent().unwrap_or_else(|| Path::new("."));
    let mut compacted_lazy: Vec<(PathBuf, String)> = Vec::new();
    let mut ver_hasher = Md5::new();
    for mod_name in LAZY_MODULES {
        let src_path = engine_dir.join(mod_name);
        if src_path.is_file() {
            let mod_src = fs::read_to_string(&src_path)?;
            let compacted = compact_js(&mod_src);
            ver_hasher.update(compacted.as_bytes());
            compacted_lazy.push((out_dir.join(mod_name), compacted));
        }
    }
    for css_name in STATIC_CSS_MODULES {
        let src_path = engine_dir.join(css_name);
        if src_path.is_file() {
            let css_src = fs::read_to_string(&src_path)?;
            let compacted = compact_css(&css_src);
            ver_hasher.update(compacted.as_bytes());
            compacted_lazy.push((out_dir.join(css_name), compacted));
        }
    }

    let pre_compact = compact_js(&compiled);
    ver_hasher.update(pre_compact.as_bytes());
    let build_ver = &ver_hasher.finalize_hex()[..8];
    let final_payload = if pre_compact.contains(BUILD_VER_PLACEHOLDER) {
        pre_compact.replacen(BUILD_VER_PLACEHOLDER, &format!("\"{build_ver}\""), 1)
    } else {
        pre_compact
    };

    let size_bytes = final_payload.len();
    atomic_write(&opts.out_path, final_payload.as_bytes())?;
    for (dest, content) in compacted_lazy {
        atomic_write(&dest, content.as_bytes())?;
    }

    Ok(BuildReport {
        out_path: opts.out_path.clone(),
        size_bytes,
        theme_names,
        elapsed_ms: started.elapsed().as_millis(),
    })
}

pub fn list_themes(themes_path: &Path) -> Result<Vec<ThemeSummary>> {
    let text = fs::read_to_string(themes_path)?;
    let parsed: Value = serde_json::from_str(&text)?;
    let map = parsed
        .as_object()
        .ok_or("themes.json must be a JSON object.")?;
    let mut out = Vec::with_capacity(map.len());
    for (name, val) in map {
        let obj = val.as_object();
        let concept = obj
            .and_then(|o| o.get("concept"))
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string();
        let is_light = obj
            .and_then(|o| o.get("isLight"))
            .and_then(Value::as_bool)
            .unwrap_or(false);
        let media_type = obj
            .and_then(|o| o.get("mediaType"))
            .and_then(Value::as_str)
            .unwrap_or("image")
            .to_string();
        let has_wallpaper = obj
            .and_then(|o| o.get("wallpaper"))
            .and_then(Value::as_str)
            .map(|s| !s.trim().is_empty())
            .unwrap_or(false);
        let has_video = obj
            .and_then(|o| o.get("wallpaperVideo"))
            .and_then(Value::as_str)
            .map(|s| !s.trim().is_empty())
            .unwrap_or(false);
        let has_sticker = obj
            .and_then(|o| o.get("sticker"))
            .and_then(Value::as_str)
            .map(|s| !s.trim().is_empty())
            .unwrap_or(false);
        out.push(ThemeSummary {
            name: name.clone(),
            concept,
            is_light,
            media_type,
            has_wallpaper,
            has_video,
            has_sticker,
        });
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::paths::AppPaths;
    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn builds_lazy_http_payload_from_real_repo() {
        let paths = AppPaths::discover(Some(Path::new(env!("CARGO_MANIFEST_DIR"))));
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let tmp_dir = std::env::temp_dir().join(format!("agy_lazy_build_{stamp}"));
        let tmp_out = tmp_dir.join("theme_payload.js");

        let report = build_payload(&BuildOptions {
            themes_path: paths.themes_json.clone(),
            engine_path: paths.engine_js.clone(),
            out_path: tmp_out.clone(),
        })
        .expect("build_payload should succeed on real repo assets");

        assert_eq!(
            report.theme_names,
            vec![
                "Midnight Obsidian",
                "WLOP Cosmic"
            ]
        );
        assert!(
            report.size_bytes < 200_000,
            "Split & compacted Lazy HTTP payload should be < 200 KB, got {} bytes",
            report.size_bytes
        );

        let compiled = fs::read_to_string(&tmp_out).unwrap();
        let jsc_path = Path::new("/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc");
        let use_node = std::process::Command::new("node").arg("--version").output().is_ok();
        for js_file in ["theme_payload.js", "studio.js", "boot.js", "reveal.js", "palette.js", "reader.js", "jarvis.js", "tools.js", "ambient.js", "inspect.js", "pet.js", "extras.js"] {
            let fp = tmp_dir.join(js_file);
            assert!(fp.is_file(), "Missing emitted JS module: {}", fp.display());
            if use_node {
                let st = std::process::Command::new("node")
                    .arg("--check")
                    .arg(&fp)
                    .status()
                    .expect("node --check should execute");
                assert!(st.success(), "node --check failed on {js_file}");
            } else if jsc_path.is_file() {
                let expr = format!("new Function(read({:?}));", fp.to_string_lossy());
                let st = std::process::Command::new(jsc_path)
                    .args(["-e", &expr])
                    .status()
                    .expect("jsc syntax check should execute");
                assert!(st.success(), "jsc syntax check failed on {js_file}");
            }
        }
        for css_file in ["base.css", "reader.css", "studio.css", "jarvis.css", "pet.css", "overlays.css", "home.css"] {
            let css_fp = tmp_dir.join(css_file);
            assert!(css_fp.is_file(), "Missing emitted static {css_file}");
            let css_txt = fs::read_to_string(&css_fp).unwrap();
            assert!(!css_txt.contains(":has("), "{css_file} must not contain :has()");
            assert!(!css_txt.contains("blur("), "{css_file} must not contain live blur(");
        }
        let _ = fs::remove_dir_all(&tmp_dir);
        eprintln!(
            "[builder-test] Lazy HTTP payload: {} bytes ({:.1} KB) built in {} ms",
            report.size_bytes,
            report.size_bytes as f64 / 1024.0,
            report.elapsed_ms
        );

        assert!(!compiled.contains(PLACEHOLDER));
        assert!(!compiled.contains(BOOT_ASSETS_PLACEHOLDER));
        assert!(!compiled.contains(BUILD_VER_PLACEHOLDER));
        assert!(compiled.contains("data:image/svg+xml,"));
        assert!(!compiled.contains("data:font/woff2;base64,"));
        assert!(compiled.contains("assets/wlop_cosmic_2k.webp"));
        assert!(compiled.contains("assets/starfield-boot-bg.jpg"));

        let summaries = list_themes(&paths.themes_json).unwrap();
        assert_eq!(summaries.len(), 2);
    }

    #[test]
    fn missing_asset_returns_error() {
        let paths = AppPaths::discover(Some(Path::new(env!("CARGO_MANIFEST_DIR"))));
        let err = resolve_asset_value(&Value::String("assets/does_not_exist.png".into()), &paths.themes_dir)
            .unwrap_err();
        assert!(err.to_string().contains("Theme asset not found"));
    }

    #[test]
    fn compacts_templates_without_eating_mime_or_entities() {
        let sample = "const html = `<div>Dark Video Studio &amp; Quick Controls</div><input accept=\"image/*,video/*\"><textarea placeholder=\"/* css */\"></textarea>`;\nconst css = `${AR} pre { color: #fff !important; }`;";
        let out = compact_js(sample);
        assert!(out.contains("Studio &amp; Quick Controls"), "lost space after &amp;: {out}");
        assert!(out.contains("accept=\"image/*,video/*\""), "ate HTML after image/*: {out}");
        assert!(out.contains("<textarea placeholder=\"/* css */\"></textarea>"), "lost textarea: {out}");
        assert!(out.contains("${AR} pre{"), "lost space after interpolation: {out}");
    }

    #[test]
    fn compacts_css_combinators_without_breaking_calc() {
        let a = compact_css(".a > .b ~ .c { width: calc(100vh - 24px); color: #fff !important; }");
        assert_eq!(a, ".a>.b~.c{width:calc(100vh - 24px);color:#fff!important}");
        let b = compact_css(r#"div :is(.x, .y) { content: "a > b"; margin: calc(10px + 2px); }"#);
        assert!(b.contains("div :is(.x,.y){"), "must preserve descendant space before :is: {b}");
        assert!(b.contains(r#"content:"a > b""#), "must preserve string literal: {b}");
        assert!(b.contains("calc(10px + 2px)"), "must preserve + spaces inside calc(): {b}");
    }
}
