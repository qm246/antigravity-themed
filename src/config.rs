use crate::{utc_timestamp, Result};
use serde_json::{Map, Value};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};

const MAX_LOG_BYTES: u64 = 256 * 1024;
const MAX_CONFIG_SNAPSHOTS: usize = 8;

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ConfigSnapshotInfo {
    pub id: String,
    pub ts_ms: u64,
    pub theme_name: String,
    pub ui_palette: String,
    pub wp_mode: String,
    pub dimming: Option<u64>,
    pub size_bytes: u64,
}

pub fn config_history_dir(config_path: &Path) -> PathBuf {
    let parent = config_path.parent().unwrap_or_else(|| Path::new("."));
    let themes_dir = parent.join("themes");
    if themes_dir.is_dir() {
        themes_dir.join(".config_history")
    } else {
        parent.join(".config_history")
    }
}

fn next_snap_ms() -> u64 {
    static LAST_TS: AtomicU64 = AtomicU64::new(0);
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64;
    let mut cur = LAST_TS.load(Ordering::Relaxed);
    loop {
        let next = if now > cur { now } else { cur + 1 };
        match LAST_TS.compare_exchange_weak(cur, next, Ordering::SeqCst, Ordering::Relaxed) {
            Ok(_) => return next,
            Err(actual) => cur = actual,
        }
    }
}

fn snapshot_files_sorted_desc(hist_dir: &Path) -> Vec<(String, PathBuf)> {
    let Ok(entries) = fs::read_dir(hist_dir) else {
        return Vec::new();
    };
    let mut rows: Vec<(String, PathBuf)> = entries
        .flatten()
        .filter_map(|e| {
            let p = e.path();
            if !p.is_file() {
                return None;
            }
            let fname = e.file_name().to_string_lossy().into_owned();
            let id = fname.strip_suffix(".json")?.to_string();
            if id.starts_with("snap_") && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '_') {
                Some((id, p))
            } else {
                None
            }
        })
        .collect();
    rows.sort_by(|a, b| b.0.cmp(&a.0));
    rows
}

fn snapshot_existing_config(config_path: &Path, next_bytes: &[u8]) {
    let Ok(prev_bytes) = fs::read(config_path) else {
        return;
    };
    if prev_bytes.is_empty() || prev_bytes == next_bytes {
        return;
    }
    if !matches!(serde_json::from_slice::<Value>(&prev_bytes), Ok(Value::Object(_))) {
        return;
    }
    let hist_dir = config_history_dir(config_path);
    if fs::create_dir_all(&hist_dir).is_err() {
        return;
    }
    let existing = snapshot_files_sorted_desc(&hist_dir);
    if let Some((_, latest_path)) = existing.first() {
        if fs::read(latest_path).ok().as_deref() == Some(prev_bytes.as_slice()) {
            return;
        }
    }
    let ts = next_snap_ms();
    let snap_path = hist_dir.join(format!("snap_{ts:016}.json"));
    let _ = atomic_write(&snap_path, &prev_bytes);

    let after = snapshot_files_sorted_desc(&hist_dir);
    for (_, old_path) in after.into_iter().skip(MAX_CONFIG_SNAPSHOTS) {
        let _ = fs::remove_file(old_path);
    }
}

pub fn list_config_snapshots(config_path: &Path) -> Vec<ConfigSnapshotInfo> {
    let hist_dir = config_history_dir(config_path);
    let mut out = Vec::new();
    for (id, p) in snapshot_files_sorted_desc(&hist_dir) {
        let Ok(raw) = fs::read_to_string(&p) else { continue };
        let Ok(Value::Object(map)) = serde_json::from_str::<Value>(&raw) else { continue };
        let ts_ms = id
            .strip_prefix("snap_")
            .and_then(|s| s.parse::<u64>().ok())
            .unwrap_or(0);
        out.push(ConfigSnapshotInfo {
            id,
            ts_ms,
            theme_name: map.get("themeName").and_then(Value::as_str).unwrap_or("").to_string(),
            ui_palette: map.get("uiPalette").and_then(Value::as_str).unwrap_or("auto").to_string(),
            wp_mode: map.get("wpMode").and_then(Value::as_str).unwrap_or("image").to_string(),
            dimming: map.get("dimming").and_then(Value::as_u64),
            size_bytes: raw.len() as u64,
        });
    }
    out
}

pub fn rollback_config_snapshot(
    config_path: &Path,
    target_id: Option<&str>,
) -> Result<(String, Map<String, Value>)> {
    let hist_dir = config_history_dir(config_path);
    let snaps = snapshot_files_sorted_desc(&hist_dir);
    let chosen = if let Some(req) = target_id.map(str::trim).filter(|s| !s.is_empty()) {
        if !req.starts_with("snap_") || !req.chars().all(|c| c.is_ascii_alphanumeric() || c == '_') {
            return Err("Invalid snapshot id".into());
        }
        snaps.into_iter().find(|(id, _)| id == req)
    } else {
        snaps.into_iter().next()
    };
    let Some((snap_id, snap_path)) = chosen else {
        return Err("Chưa có snapshot cấu hình nào để khôi phục".into());
    };
    let raw = fs::read_to_string(&snap_path)?;
    let Value::Object(map) = serde_json::from_str::<Value>(&raw)? else {
        return Err("Snapshot file is not a valid JSON object".into());
    };
    let pretty = serde_json::to_string_pretty(&Value::Object(map.clone()))?;
    snapshot_existing_config(config_path, pretty.as_bytes());
    atomic_write(config_path, pretty.as_bytes())?;
    Ok((snap_id, map))
}

pub fn read_config(path: &Path) -> Map<String, Value> {
    let Ok(raw) = fs::read_to_string(path) else {
        return Map::new();
    };
    match serde_json::from_str::<Value>(&raw) {
        Ok(Value::Object(map)) => map,
        _ => Map::new(),
    }
}

pub fn save_config_merge(path: &Path, incoming: &Map<String, Value>) -> Result<Map<String, Value>> {
    let mut merged = read_config(path);
    for (k, v) in incoming {
        merged.insert(k.clone(), v.clone());
    }
    let json = serde_json::to_string_pretty(&Value::Object(merged.clone()))?;
    snapshot_existing_config(path, json.as_bytes());
    atomic_write(path, json.as_bytes())?;
    Ok(merged)
}

pub fn atomic_write(path: &Path, bytes: &[u8]) -> Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let mut tmp = path.as_os_str().to_os_string();
    tmp.push(".tmp");
    let tmp_path = std::path::PathBuf::from(tmp);

    fs::write(&tmp_path, bytes)?;
    if fs::rename(&tmp_path, path).is_err() {
        fs::write(path, bytes)?;
        let _ = fs::remove_file(&tmp_path);
    }
    Ok(())
}

pub fn append_log(log_file: &Path, msg: &str, echo_stdout: bool) {
    let line = format!("[{}] {}\n", utc_timestamp(), msg);
    if let Ok(meta) = fs::metadata(log_file) {
        if meta.len() > MAX_LOG_BYTES {
            let _ = fs::write(log_file, b"");
        }
    }
    if let Ok(mut f) = OpenOptions::new().create(true).append(true).open(log_file) {
        let _ = f.write_all(line.as_bytes());
    }
    if echo_stdout {
        let _ = std::io::stdout().write_all(line.as_bytes());
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn atomic_write_and_merge_config() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let dir = std::env::temp_dir().join(format!("agy_cfg_test_{stamp}"));
        let cfg_path = dir.join("theme_config.json");

        let mut init = Map::new();
        init.insert("themeName".into(), json!("Furina Live"));
        init.insert("dimming".into(), json!(37));
        save_config_merge(&cfg_path, &init).unwrap();

        let mut patch = Map::new();
        patch.insert("dimming".into(), json!(45));
        patch.insert("wpMode".into(), json!("video"));
        let merged = save_config_merge(&cfg_path, &patch).unwrap();

        assert_eq!(merged.get("themeName"), Some(&json!("Furina Live")));
        assert_eq!(merged.get("dimming"), Some(&json!(45)));
        assert_eq!(merged.get("wpMode"), Some(&json!("video")));
        assert!(!cfg_path.with_extension("json.tmp").exists());

        let log_path = dir.join("daemon.log");
        append_log(&log_path, "line1", false);
        assert!(fs::read_to_string(&log_path).unwrap().contains("line1"));

        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn config_time_machine_snapshots_and_rollback() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let dir = std::env::temp_dir().join(format!("agy_tm_test_{stamp}"));
        let cfg_path = dir.join("theme_config.json");

        let mut v1 = Map::new();
        v1.insert("dimming".into(), json!(50));
        v1.insert("uiPalette".into(), json!("storm_indigo"));
        save_config_merge(&cfg_path, &v1).unwrap();
        assert!(list_config_snapshots(&cfg_path).is_empty());

        let mut v2 = Map::new();
        v2.insert("dimming".into(), json!(66));
        v2.insert("uiPalette".into(), json!("custom"));
        save_config_merge(&cfg_path, &v2).unwrap();

        let mut v3 = Map::new();
        v3.insert("dimming".into(), json!(78));
        save_config_merge(&cfg_path, &v3).unwrap();

        let snaps = list_config_snapshots(&cfg_path);
        assert_eq!(snaps.len(), 2);
        assert_eq!(snaps[0].dimming, Some(66));
        assert_eq!(snaps[1].dimming, Some(50));

        let (_rid, restored) = rollback_config_snapshot(&cfg_path, None).unwrap();
        assert_eq!(restored.get("dimming"), Some(&json!(66)));
        assert_eq!(read_config(&cfg_path).get("dimming"), Some(&json!(66)));
        // Previous live config (78) should also have been archived before overwrite
        assert!(list_config_snapshots(&cfg_path).iter().any(|s| s.dimming == Some(78)));

        let _ = fs::remove_dir_all(&dir);
    }
}
