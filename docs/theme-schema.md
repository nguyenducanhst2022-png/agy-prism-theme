# Theme & Config Schema (v2)

## `prism-config.json`

| Key | Type | Default | Notes |
| :--- | :--- | :--- | :--- |
| `schemaVersion` | number | `2` | Auto-migrated from v1 on load/save |
| `theme` | string | `"Prism Adaptive"` | Preset name (built-in or custom) |
| `followHost` | boolean | `true` | Sync base light/dark tone & readable ink from host |
| `followModel` | boolean | `true` | Harmonize accent with active AI model |
| `accentOverride` | string | `""` | Optional HEX override from Studio live color editor |
| `glowStrength` | number | `0.65` | `0.0–1.0` |
| `glassAlpha` | number | `0.64` | `0.15–0.96` |
| `glassBlur` | number | `14` | `0–28` px (offscreen pre-bake only) |
| `dimming` | number | `0.2` | `0.0–0.8` scrim opacity |
| `wallpaperMode` | string | `"gradient"` | `"gradient"`, `"image"`, or `"video"` |
| `customImage` | string | `""` | Relative `user-media/...` path (supports PNG/JPG/WebP/GIF/SVG) |
| `customVideo` | string | `""` | Relative `user-media/...` path (supports MP4/WebM via Range 206) |
| `parallax` | boolean | `false` | Pointer-driven parallax (respects reduced motion) |
| `ambientMotion` | boolean | `false` | Slow gradient drift in gradient mode |
| `targetFps` | number | `30` | `15–60` FPS cap for parallax updates |
| `customPresets` | object | `{}` | User-saved presets |
| `companion.enabled` | boolean | `false` | Always OFF by default |
| `companion.id` | string | `"none"` | Built-in or registered companion ID |
| `companion.scale` | number | `1.0` | `0.6–1.8` |
| `companion.opacity` | number | `1.0` | `0.2–1.0` |
| `companion.x`, `y` | number \| null | `null` | Saved drag-and-drop viewport coordinates |
