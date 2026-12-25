use crate::paths::AppPaths;
use crate::{now_unix_secs, Result};
use serde_json::Value;
use std::fs;
use std::time::Instant;

#[derive(Debug, Clone)]
pub struct BuildStats {
    pub bytes: usize,
    pub theme_count: usize,
    pub elapsed_ms: u128,
    pub has_selectors: usize,
    pub live_blur_rules: usize,
}

fn count_live_blur_rules(js: &str) -> usize {
    js.lines()
        .filter(|line| {
            let low = line.to_ascii_lowercase();
            low.contains("backdrop-filter:") && low.contains("blur(") && !low.contains("none")
        })
        .count()
}

pub fn build_payload(paths: &AppPaths) -> Result<BuildStats> {
    let started = Instant::now();
    let themes_raw = fs::read_to_string(&paths.themes_json)?;
    let themes_val: Value = serde_json::from_str(&themes_raw)?;
    let theme_count = themes_val
        .as_object()
        .map(|m| m.len())
        .ok_or("themes/themes.json must be a JSON object")?;

    let color_math_js = fs::read_to_string(paths.engine_dir.join("color-math.js"))?;
    let profiles_js = fs::read_to_string(paths.engine_dir.join("profiles.js"))?;
    let intelligence_js = fs::read_to_string(paths.engine_dir.join("intelligence.js"))?;
    let companions_js = fs::read_to_string(paths.engine_dir.join("companions.js"))?;
    let studio_js = fs::read_to_string(paths.engine_dir.join("studio.js"))?;
    let core_js = fs::read_to_string(paths.engine_dir.join("core.js"))?;

    let build_ver = format!("prism-{}", now_unix_secs());
    let themes_compact = serde_json::to_string(&themes_val)?;

    let core_patched = core_js
        .replace(
            "/*__THEMES_PLACEHOLDER__*/{}",
            &themes_compact,
        )
        .replace(
            "/*__BUILD_VER_PLACEHOLDER__*/\"dev\"",
            &serde_json::to_string(&build_ver)?,
        );

    let bundle = format!(
        "// AGY Prism Theme payload ({build_ver})\n{color_math_js}\n{profiles_js}\n{intelligence_js}\n{companions_js}\n{studio_js}\n{core_patched}\n"
    );

    let has_selectors = bundle.matches(":has(").count();
    let live_blur_rules = count_live_blur_rules(&bundle);
    if has_selectors > 0 {
        return Err(format!("Build guard failed: found {has_selectors} :has() selector(s)").into());
    }
    if live_blur_rules > 0 {
        return Err(format!("Build guard failed: found {live_blur_rules} live backdrop-filter blur rule(s)").into());
    }

    fs::create_dir_all(&paths.dist_dir)?;
    let tmp = paths.payload_js.with_extension("js.tmp");
    fs::write(&tmp, bundle.as_bytes())?;
    fs::rename(&tmp, &paths.payload_js)?;

    Ok(BuildStats {
        bytes: bundle.len(),
        theme_count,
        elapsed_ms: started.elapsed().as_millis(),
        has_selectors,
        live_blur_rules,
    })
}

pub fn list_themes(paths: &AppPaths) -> Result<Vec<(String, String, String)>> {
    let raw = fs::read_to_string(&paths.themes_json)?;
    let val: Value = serde_json::from_str(&raw)?;
    let map = val.as_object().ok_or("themes/themes.json must be an object")?;
    let mut out = Vec::with_capacity(map.len());
    for (name, v) in map {
        let mode = v
            .get("mode")
            .and_then(Value::as_str)
            .unwrap_or_else(|| {
                if v.get("isLight").and_then(Value::as_bool).unwrap_or(false) {
                    "light"
                } else {
                    "dark"
                }
            })
            .to_string();
        let concept = v
            .get("concept")
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string();
        out.push((name.clone(), mode, concept));
    }
    Ok(out)
}
