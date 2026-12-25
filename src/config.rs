use crate::paths::AppPaths;
use crate::{now_unix_secs, Result};
use serde_json::{json, Value};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::Path;

pub const CONFIG_SCHEMA_VERSION: u64 = 3;

pub fn default_config() -> Value {
    json!({
        "schemaVersion": CONFIG_SCHEMA_VERSION,
        "theme": "Prism Adaptive",
        "activeProfile": "custom",
        "performanceMode": "balanced",
        "intelligenceEnabled": false,
        "automationRules": [],
        "followHost": true,
        "followModel": true,
        "glowStrength": 0.65,
        "glassAlpha": 0.64,
        "glassBlur": 14,
        "dimming": 0.2,
        "wallpaperMode": "gradient",
        "customImage": "",
        "customVideo": "",
        "parallax": false,
        "ambientMotion": false,
        "targetFps": 30,
        "accentOverride": "",
        "customPresets": {},
        "companion": {
            "enabled": false,
            "id": "none",
            "position": "bottom-right",
            "size": "md",
            "scale": 1.0,
            "opacity": 1.0,
            "x": null,
            "y": null
        }
    })
}

fn clamp_f64_field(obj: &mut serde_json::Map<String, Value>, key: &str, min: f64, max: f64, fallback: f64) {
    let v = obj
        .get(key)
        .and_then(Value::as_f64)
        .filter(|n| n.is_finite())
        .map(|n| n.clamp(min, max))
        .unwrap_or(fallback);
    obj.insert(key.into(), json!(v));
}

pub fn migrate_config(mut val: Value) -> Value {
    if !val.is_object() {
        return default_config();
    }
    let defaults = default_config();
    if let (Some(obj), Some(def_obj)) = (val.as_object_mut(), defaults.as_object()) {
        for (k, v) in def_obj {
            if !obj.contains_key(k) {
                obj.insert(k.clone(), v.clone());
            }
        }
        clamp_f64_field(obj, "glowStrength", 0.0, 1.0, 0.65);
        clamp_f64_field(obj, "glassAlpha", 0.15, 0.96, 0.64);
        clamp_f64_field(obj, "glassBlur", 0.0, 28.0, 14.0);
        clamp_f64_field(obj, "dimming", 0.0, 0.8, 0.2);
        clamp_f64_field(obj, "targetFps", 15.0, 60.0, 30.0);
        let valid_mode = matches!(
            obj.get("wallpaperMode").and_then(Value::as_str),
            Some("gradient" | "image" | "video")
        );
        if !valid_mode {
            obj.insert("wallpaperMode".into(), json!("gradient"));
        }
        let valid_perf = matches!(
            obj.get("performanceMode").and_then(Value::as_str),
            Some("eco" | "balanced" | "quality")
        );
        if !valid_perf {
            obj.insert("performanceMode".into(), json!("balanced"));
        }
        if !obj.get("activeProfile").map(Value::is_string).unwrap_or(false) {
            obj.insert("activeProfile".into(), json!("custom"));
        }
        if !obj.get("intelligenceEnabled").map(Value::is_boolean).unwrap_or(false) {
            obj.insert("intelligenceEnabled".into(), json!(false));
        }
        if !obj.get("automationRules").map(Value::is_array).unwrap_or(false) {
            obj.insert("automationRules".into(), json!([]));
        }
        if !obj.get("customPresets").map(Value::is_object).unwrap_or(false) {
            obj.insert("customPresets".into(), json!({}));
        }
        if let (Some(comp), Some(def_comp)) = (
            obj.get_mut("companion").and_then(Value::as_object_mut),
            def_obj.get("companion").and_then(Value::as_object),
        ) {
            for (k, v) in def_comp {
                if !comp.contains_key(k) {
                    comp.insert(k.clone(), v.clone());
                }
            }
            clamp_f64_field(comp, "scale", 0.6, 1.8, 1.0);
            clamp_f64_field(comp, "opacity", 0.2, 1.0, 1.0);
        }
        obj.insert("schemaVersion".into(), json!(CONFIG_SCHEMA_VERSION));
    }
    val
}

pub fn read_config(path: &Path) -> Value {
    fs::read_to_string(path)
        .ok()
        .and_then(|s| serde_json::from_str::<Value>(&s).ok())
        .map(migrate_config)
        .unwrap_or_else(default_config)
}

pub fn write_config_atomic(path: &Path, val: &Value) -> Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let migrated = migrate_config(val.clone());
    if path.is_file() {
        let backup = path.with_extension("json.bak");
        let _ = fs::copy(path, &backup);
    }
    let tmp = path.with_extension("json.tmp");
    let data = serde_json::to_string_pretty(&migrated)?;
    fs::write(&tmp, data.as_bytes())?;
    fs::rename(&tmp, path)?;
    Ok(())
}

pub fn restore_config_backup(path: &Path) -> Result<bool> {
    let backup = path.with_extension("json.bak");
    if !backup.is_file() {
        return Ok(false);
    }
    let content = fs::read_to_string(&backup)?;
    let parsed: Value = serde_json::from_str(&content)?;
    write_config_atomic(path, &parsed)?;
    Ok(true)
}

pub fn log_structured(paths: &AppPaths, level: &str, event: &str, detail: &str) {
    let max_bytes = 512 * 1024;
    if let Ok(meta) = fs::metadata(&paths.log_file) {
        if meta.len() > max_bytes {
            let backup = paths.log_file.with_extension("log.old");
            let _ = fs::rename(&paths.log_file, &backup);
        }
    }
    let entry = json!({
        "ts": now_unix_secs(),
        "level": level,
        "event": event,
        "detail": detail,
    });
    if let Ok(mut f) = OpenOptions::new()
        .create(true)
        .append(true)
        .open(&paths.log_file)
    {
        let _ = writeln!(f, "{entry}");
    }
}

pub fn log_line(paths: &AppPaths, msg: &str) {
    log_structured(paths, "info", "log", msg);
}
