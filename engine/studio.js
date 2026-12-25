(() => {
  const STUDIO_ID = 'agy-prism-studio-backdrop';

  const STUDIO_CSS = `
    #${STUDIO_ID} {
      position: fixed;
      inset: 0;
      z-index: 99995;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(5, 8, 16, 0.72);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #agy-prism-studio {
      width: min(860px, 94vw);
      max-height: min(760px, 92vh);
      display: flex;
      flex-direction: column;
      border-radius: 16px;
      overflow: hidden;
      background: var(--prism-modal-bg, rgba(13, 17, 28, 0.98));
      color: var(--prism-ui-text, #f1f5f9);
      border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.24));
      box-shadow: 0 28px 80px rgba(0, 0, 0, 0.54);
    }
    .ps-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 18px;
      background: var(--prism-modal-header-bg, rgba(20, 26, 42, 0.94));
      border-bottom: 1px solid var(--prism-border, rgba(148, 163, 184, 0.16));
      gap: 10px;
    }
    .ps-title { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 700; }
    .ps-dot { width: 10px; height: 10px; border-radius: 999px; background: var(--prism-primary, #818cf8); box-shadow: 0 0 12px var(--prism-primary, #818cf8); }
    .ps-actions { display: flex; align-items: center; gap: 6px; }
    .ps-close { border: none; background: transparent; color: var(--prism-ui-muted, #94a3b8); font-size: 18px; padding: 4px 8px; border-radius: 8px; cursor: pointer; }
    .ps-close:hover { background: rgba(148, 163, 184, 0.18); color: var(--prism-ui-text, #f1f5f9); }
    .ps-tabs { display: flex; flex-wrap: wrap; gap: 4px; padding: 6px 14px 0; border-bottom: 1px solid var(--prism-border, rgba(148, 163, 184, 0.14)); }
    .ps-tab { border: none; background: transparent; color: var(--prism-ui-muted, #94a3b8); font-size: 12px; font-weight: 600; padding: 8px 12px; border-bottom: 2px solid transparent; cursor: pointer; }
    .ps-tab[data-active="1"] { color: var(--prism-ui-text, #f1f5f9); border-bottom-color: var(--prism-primary, #818cf8); }
    .ps-body { padding: 14px 18px 20px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 12px; }
    .ps-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 10px; background: var(--prism-card-bg, rgba(20, 27, 45, 0.78)); border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.14)); flex-wrap: wrap; }
    .ps-row-label { display: flex; flex-direction: column; gap: 2px; min-width: 180px; }
    .ps-row-label strong { font-size: 12.5px; }
    .ps-row-label span { font-size: 11px; color: var(--prism-ui-muted, #94a3b8); }
    .ps-filter { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .ps-chip { border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.24)); background: transparent; color: var(--prism-ui-muted, #94a3b8); font-size: 11.5px; font-weight: 600; padding: 5px 11px; border-radius: 999px; cursor: pointer; }
    .ps-chip[data-active="1"] { background: var(--prism-primary, #818cf8); color: #0b0f19; border-color: transparent; }
    .ps-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 10px; }
    .ps-card { text-align: left; border-radius: 12px; padding: 10px; cursor: pointer; border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.18)); background: var(--prism-card-bg, rgba(20, 27, 45, 0.78)); color: inherit; }
    .ps-card[data-active="1"] { background: var(--prism-card-selected-bg, rgba(44, 54, 96, 0.78)); border-color: var(--prism-primary, #818cf8); box-shadow: 0 0 0 1px var(--prism-primary, #818cf8); }
    .ps-swatch { height: 42px; border-radius: 8px; margin-bottom: 8px; border: 1px solid rgba(255, 255, 255, 0.12); position: relative; overflow: hidden; }
    .ps-swatch-pill { position: absolute; right: 8px; bottom: 8px; width: 24px; height: 7px; border-radius: 999px; }
    .ps-card-name { font-size: 12.5px; font-weight: 700; }
    .ps-card-desc { font-size: 10.5px; color: var(--prism-ui-muted, #94a3b8); margin-top: 2px; line-height: 1.35; }
    .ps-slider-wrap { display: flex; align-items: center; gap: 10px; min-width: 195px; }
    .ps-slider-wrap input[type="range"] { flex: 1; accent-color: var(--prism-primary, #818cf8); }
    .ps-slider-val { font-size: 11.5px; font-variant-numeric: tabular-nums; min-width: 40px; text-align: right; color: var(--prism-ui-muted, #94a3b8); }
    .ps-btn { border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.28)); background: var(--prism-card-bg, rgba(30, 41, 59, 0.72)); color: var(--prism-ui-text, #f1f5f9); font-size: 11.5px; font-weight: 600; padding: 6px 10px; border-radius: 8px; cursor: pointer; }
    .ps-btn:disabled { opacity: 0.4; cursor: default; }
    .ps-btn-primary { background: var(--prism-primary, #818cf8); color: #0b0f19; border-color: transparent; }
    .ps-input { border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.28)); background: rgba(0, 0, 0, 0.22); color: var(--prism-ui-text, #f1f5f9); font-size: 12px; padding: 5px 8px; border-radius: 8px; min-width: 150px; }
    .ps-switch { width: 38px; height: 22px; border-radius: 999px; background: rgba(100, 116, 139, 0.45); border: none; position: relative; cursor: pointer; }
    .ps-switch[data-on="1"] { background: var(--prism-primary, #818cf8); }
    .ps-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 999px; background: #fff; transition: transform 0.16s ease; }
    .ps-switch[data-on="1"]::after { transform: translateX(16px); }
    .ps-media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
    .ps-media-card { border-radius: 10px; overflow: hidden; border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.2)); background: var(--prism-card-bg, rgba(15, 23, 42, 0.72)); }
    .ps-media-card[data-active="1"] { border-color: var(--prism-primary, #818cf8); }
    .ps-media-thumb { width: 100%; height: 82px; object-fit: cover; background: #0b0f19; display: block; cursor: pointer; }
    .ps-media-foot { display: flex; align-items: center; justify-content: space-between; padding: 5px 8px; gap: 4px; font-size: 10.5px; }
    .ps-media-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
    .ps-code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; padding: 10px; border-radius: 10px; background: rgba(0, 0, 0, 0.28); color: inherit; overflow-x: auto; white-space: pre-wrap; margin: 0; }
    .ps-status-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.22)); }
    .ps-status-dot { width: 8px; height: 8px; border-radius: 999px; }
  `;

  function esc(v) {
    return String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function authHeaders() {
    const h = { 'Content-Type': 'application/json' };
    if (window.__AGY_PRISM_MEDIA_TOKEN__) h['X-Prism-Token'] = window.__AGY_PRISM_MEDIA_TOKEN__;
    return h;
  }

  function makeSwitch(on, onChange) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ps-switch';
    btn.dataset.on = on ? '1' : '0';
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
    btn.addEventListener('click', () => {
      const next = btn.dataset.on !== '1';
      btn.dataset.on = next ? '1' : '0';
      btn.setAttribute('aria-checked', next ? 'true' : 'false');
      onChange(next);
    });
    return btn;
  }

  function makeRow(title, desc, control) {
    const row = document.createElement('div');
    row.className = 'ps-row';
    const label = document.createElement('div');
    label.className = 'ps-row-label';
    label.innerHTML = `<strong>${esc(title)}</strong><span>${esc(desc)}</span>`;
    row.appendChild(label);
    row.appendChild(control);
    return row;
  }

  function makeSlider(min, max, step, val, fmt, onInput) {
    const wrap = document.createElement('div');
    wrap.className = 'ps-slider-wrap';
    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(val);
    const out = document.createElement('span');
    out.className = 'ps-slider-val';
    out.textContent = fmt(val);
    input.addEventListener('input', () => {
      const n = Number(input.value);
      out.textContent = fmt(n);
      onInput(n);
    });
    wrap.appendChild(input);
    wrap.appendChild(out);
    return wrap;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result));
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(file);
    });
  }

  function downscaleImageToWebp(file, maxEdge) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/webp', 0.88));
      };
      img.onerror = (e) => { URL.revokeObjectURL(objUrl); reject(e); };
      img.src = objUrl;
    });
  }

  let activeClose = null;

  function open(api) {
    const existing = document.getElementById(STUDIO_ID);
    if (existing) {
      if (activeClose) activeClose();
      else existing.remove();
      return;
    }

    const prevFocus = document.activeElement;

    let styleEl = document.getElementById('agy-prism-studio-css');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'agy-prism-studio-css';
      styleEl.textContent = STUDIO_CSS;
      (document.head || document.documentElement).appendChild(styleEl);
    }

    const backdrop = document.createElement('div');
    backdrop.id = STUDIO_ID;

    const modal = document.createElement('div');
    modal.id = 'agy-prism-studio';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'AGY Prism Command Center 3.0');

    const onKey = (e) => {
      if (e.key === 'Escape') {
        closeStudio();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        if (e.shiftKey ? api.redo() : api.undo()) sync();
      }
    };

    function closeStudio() {
      window.removeEventListener('keydown', onKey);
      backdrop.remove();
      activeClose = null;
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch (_) {}
      }
    }
    activeClose = closeStudio;

    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeStudio(); });

    const header = document.createElement('div');
    header.className = 'ps-header';
    header.innerHTML = `<div class="ps-title"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><polygon points="12,3 4,20 12,16.5" fill="var(--prism-primary,#818cf8)" opacity="0.95"/><polygon points="12,3 12,16.5 20,20" fill="var(--prism-secondary,#2dd4bf)" opacity="0.88"/><polygon points="4,20 12,16.5 20,20" fill="#e2e8f0" opacity="0.45"/><polygon points="12,3 4,20 20,20" stroke="#f8fafc" stroke-opacity="0.75" stroke-width="1.2" stroke-linejoin="round"/></svg><span>AGY Prism Command Center 3.0</span></div>`;
    const actions = document.createElement('div');
    actions.className = 'ps-actions';
    const undoBtn = document.createElement('button');
    undoBtn.className = 'ps-btn';
    undoBtn.textContent = 'Undo';
    undoBtn.addEventListener('click', () => { if (api.undo()) sync(); });
    const redoBtn = document.createElement('button');
    redoBtn.className = 'ps-btn';
    redoBtn.textContent = 'Redo';
    redoBtn.addEventListener('click', () => { if (api.redo()) sync(); });
    const closeBtn = document.createElement('button');
    closeBtn.className = 'ps-close';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Close studio');
    closeBtn.addEventListener('click', closeStudio);
    actions.append(undoBtn, redoBtn, closeBtn);
    header.appendChild(actions);

    const tabs = document.createElement('div');
    tabs.className = 'ps-tabs';
    tabs.setAttribute('role', 'tablist');
    const tabDefs = [
      ['dashboard', 'Dashboard'],
      ['themes', 'Themes'],
      ['profiles', 'Profiles'],
      ['color', 'Color & Glass'],
      ['wallpaper', 'Wallpaper'],
      ['companions', 'Companions'],
      ['automation', 'Automation'],
      ['performance', 'Performance'],
      ['system', 'System']
    ];
    let activeTab = 'dashboard';
    let modeFilter = 'all';
    const body = document.createElement('div');
    body.className = 'ps-body';

    function sync() {
      undoBtn.disabled = !api.canUndo();
      redoBtn.disabled = !api.canRedo();
      renderTabs();
      renderBody();
    }

    function renderTabs() {
      tabs.innerHTML = '';
      for (const [id, label] of tabDefs) {
        const b = document.createElement('button');
        b.className = 'ps-tab';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', activeTab === id ? 'true' : 'false');
        b.textContent = label;
        b.dataset.active = activeTab === id ? '1' : '0';
        b.addEventListener('click', () => { activeTab = id; sync(); });
        tabs.appendChild(b);
      }
    }

    async function uploadFile(file, kind) {
      const base = window.__AGY_PRISM_MEDIA_BASE__;
      if (!base) throw new Error('Local media server is offline. Start agy-prism daemon first.');
      let dataUrl = '';
      if (kind === 'image' && /^image\/(png|jpeg|webp)$/i.test(file.type)) {
        dataUrl = await downscaleImageToWebp(file, 2560);
      } else {
        dataUrl = await readFileAsDataUrl(file);
      }
      const res = await fetch(`${base}/upload`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ kind, name: file.name, dataUrl })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `Upload failed (${res.status})`);
      return json;
    }

    function renderThemes() {
      const state = api.getState();
      const det = api.getDetected();
      const bar = document.createElement('div');
      bar.className = 'ps-filter';
      bar.innerHTML = `
        <span class="ps-status-pill"><span class="ps-status-dot" style="background:${esc(det.hostBg || '#0d111c')}"></span>Host: ${det.hostIsLight ? 'Light' : 'Dark'}</span>
        <span class="ps-status-pill"><span class="ps-status-dot" style="background:${esc(det.modelAccent || '#818cf8')}"></span>Model: ${esc(det.modelName || 'Fallback')}</span>
        <span class="ps-status-pill">Contrast: ${det.contrastRatio || '—'}:1</span>
      `;
      body.appendChild(bar);

      body.appendChild(makeRow('Follow host colors', 'Adapt light/dark base and readable ink from Antigravity.', makeSwitch(state.followHost, (v) => { api.updateConfig({ followHost: v }); sync(); })));
      body.appendChild(makeRow('Follow active AI model accent', 'Harmonize glow and borders with the active model.', makeSwitch(state.followModel, (v) => { api.updateConfig({ followModel: v }); sync(); })));

      const filterBar = document.createElement('div');
      filterBar.className = 'ps-filter';
      for (const [f, label] of [['all', 'All'], ['dark', 'Dark'], ['light', 'Light'], ['auto', 'Adaptive']]) {
        const c = document.createElement('button');
        c.className = 'ps-chip';
        c.textContent = label;
        c.dataset.active = modeFilter === f ? '1' : '0';
        c.addEventListener('click', () => { modeFilter = f; renderBody(); });
        filterBar.appendChild(c);
      }
      body.appendChild(filterBar);

      const grid = document.createElement('div');
      grid.className = 'ps-grid';
      for (const [name, t] of Object.entries(api.getThemes())) {
        const mode = t.mode || (t.isLight ? 'light' : 'dark');
        if (modeFilter !== 'all' && mode !== modeFilter) continue;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ps-card';
        card.dataset.active = state.theme === name ? '1' : '0';
        card.innerHTML = `<div class="ps-swatch" style="background:${esc(t.pureBg || t.bg)}"><span class="ps-swatch-pill" style="background:${esc(t.primary)}"></span></div><div class="ps-card-name">${esc(name)}</div><div class="ps-card-desc">${esc(t.concept || '')}</div>`;
        card.addEventListener('click', () => {
          api.updateConfig({ theme: name, accentOverride: '', followHost: Boolean(t.followHost), followModel: t.followModel !== false });
          sync();
        });
        grid.appendChild(card);
      }
      body.appendChild(grid);
    }

    function renderColorAndGlass() {
      const state = api.getState();
      const C = window.__AGY_PRISM_COLOR__;
      const activeHex = state.accentOverride || api.getActiveAccent();
      const rgb = C.parseColor(activeHex) || [129, 140, 248];

      const colorWrap = document.createElement('div');
      colorWrap.className = 'ps-filter';
      const picker = document.createElement('input');
      picker.type = 'color';
      picker.value = C.rgbToHex(rgb);
      const textIn = document.createElement('input');
      textIn.className = 'ps-input';
      textIn.value = activeHex;
      textIn.placeholder = 'HEX, rgb(), or hsl()';
      const applyBtn = document.createElement('button');
      applyBtn.className = 'ps-btn ps-btn-primary';
      applyBtn.textContent = 'Apply';
      applyBtn.addEventListener('click', () => {
        const parsed = C.parseColor(textIn.value);
        if (!parsed) { alert('Enter a valid HEX, rgb(...), or hsl(...) color.'); return; }
        api.updateConfig({ accentOverride: C.rgbToHex(parsed) });
        sync();
      });
      picker.addEventListener('input', () => {
        textIn.value = picker.value;
        api.updateConfig({ accentOverride: picker.value }, true);
      });
      const resetAccent = document.createElement('button');
      resetAccent.className = 'ps-btn';
      resetAccent.textContent = 'Auto';
      resetAccent.addEventListener('click', () => { api.updateConfig({ accentOverride: '' }); sync(); });
      colorWrap.append(picker, textIn, applyBtn, resetAccent);
      body.appendChild(makeRow(
        'Live accent color (HEX / RGB / HSL)',
        `${C.rgbToHex(rgb)}  •  ${C.formatRgb(rgb)}  •  ${C.formatHsl(rgb)}`,
        colorWrap
      ));

      body.appendChild(makeRow('Glow intensity', 'Composer focus ring & ambient accent radiance.', makeSlider(0, 1, 0.05, state.glowStrength, (v) => `${Math.round(v * 100)}%`, (v) => api.updateConfig({ glowStrength: v }, true))));
      body.appendChild(makeRow('Glass opacity', 'Panel translucency (zero live backdrop-filter blur).', makeSlider(0.15, 0.96, 0.02, state.glassAlpha, (v) => `${Math.round(v * 100)}%`, (v) => api.updateConfig({ glassAlpha: v }, true))));
      body.appendChild(makeRow('Pre-baked glass blur', 'Offscreen canvas blur radius.', makeSlider(0, 28, 1, state.glassBlur, (v) => `${Math.round(v)}px`, (v) => api.updateConfig({ glassBlur: v }, true))));
      body.appendChild(makeRow('Backdrop dimming', 'Contrast scrim over image, GIF, or video.', makeSlider(0, 0.8, 0.02, state.dimming, (v) => `${Math.round(v * 100)}%`, (v) => api.updateConfig({ dimming: v }, true))));

      const saveWrap = document.createElement('div');
      saveWrap.className = 'ps-filter';
      const nameIn = document.createElement('input');
      nameIn.className = 'ps-input';
      nameIn.placeholder = 'Preset name...';
      const saveBtn = document.createElement('button');
      saveBtn.className = 'ps-btn ps-btn-primary';
      saveBtn.textContent = 'Save Preset';
      saveBtn.addEventListener('click', () => {
        const name = nameIn.value.trim();
        if (!name) return;
        const base = api.getThemes()[state.theme] || {};
        const nextPresets = { ...(state.customPresets || {}), [name]: { ...base, concept: 'Custom preset', primary: api.getActiveAccent() } };
        api.updateConfig({ customPresets: nextPresets, theme: name });
        sync();
      });
      saveWrap.append(nameIn, saveBtn);
      body.appendChild(makeRow('Save current look as preset', 'Stored locally in your Prism config.', saveWrap));
    }

    async function renderWallpaper() {
      const state = api.getState();
      const modeWrap = document.createElement('div');
      modeWrap.className = 'ps-filter';
      for (const [m, label] of [['gradient', 'Gradient'], ['image', 'Image / GIF'], ['video', 'Local Video']]) {
        const c = document.createElement('button');
        c.className = 'ps-chip';
        c.textContent = label;
        c.dataset.active = state.wallpaperMode === m ? '1' : '0';
        c.addEventListener('click', () => { api.updateConfig({ wallpaperMode: m }); sync(); });
        modeWrap.appendChild(c);
      }
      body.appendChild(makeRow('Wallpaper mode', 'Pure CSS gradient, image/GIF, or local video (Range 206).', modeWrap));
      body.appendChild(makeRow('Subtle parallax', 'Pointer-reactive backdrop shift (auto-off with reduced motion).', makeSwitch(Boolean(state.parallax), (v) => api.updateConfig({ parallax: v }))));
      body.appendChild(makeRow('Ambient gradient motion', 'Slow drifting gradient animation in gradient mode.', makeSwitch(Boolean(state.ambientMotion), (v) => api.updateConfig({ ambientMotion: v }))));
      body.appendChild(makeRow('Parallax FPS cap', 'Throttles pointer updates to save CPU/GPU.', makeSlider(15, 60, 5, state.targetFps || 30, (v) => `${Math.round(v)} fps`, (v) => api.updateConfig({ targetFps: v }, true))));

      const uploadRow = document.createElement('div');
      uploadRow.className = 'ps-filter';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = state.wallpaperMode === 'video' ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml';
      fileInput.style.display = 'none';
      const uploadBtn = document.createElement('button');
      uploadBtn.className = 'ps-btn ps-btn-primary';
      uploadBtn.textContent = state.wallpaperMode === 'video' ? 'Upload Video' : 'Upload Image / GIF';
      uploadBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        uploadBtn.textContent = 'Uploading...';
        try {
          const kind = state.wallpaperMode === 'video' ? 'video' : 'image';
          const res = await uploadFile(f, kind);
          if (res.url) api.updateConfig(kind === 'video' ? { wallpaperMode: 'video', customVideo: res.url } : { wallpaperMode: 'image', customImage: res.url });
        } catch (err) { alert(String(err.message || err)); }
        sync();
      });
      const clearBtn = document.createElement('button');
      clearBtn.className = 'ps-btn';
      clearBtn.textContent = 'Clear';
      clearBtn.addEventListener('click', () => {
        api.updateConfig(state.wallpaperMode === 'video' ? { customVideo: '' } : { customImage: '' });
        sync();
      });
      uploadRow.append(fileInput, uploadBtn, clearBtn);
      body.appendChild(makeRow('Local media', window.__AGY_PRISM_MEDIA_BASE__ ? `Authenticated local server: ${window.__AGY_PRISM_MEDIA_BASE__}` : 'Media server offline.', uploadRow));

      const base = window.__AGY_PRISM_MEDIA_BASE__;
      if (base && state.wallpaperMode !== 'gradient') {
        try {
          const res = await fetch(`${base}/media-list`);
          if (res.ok) {
            const list = await res.json();
            const bucket = state.wallpaperMode === 'video' ? (list.videos || []) : (list.images || []);
            if (bucket.length) {
              const grid = document.createElement('div');
              grid.className = 'ps-media-grid';
              for (const item of bucket) {
                const activeUrl = state.wallpaperMode === 'video' ? state.customVideo : state.customImage;
                const card = document.createElement('div');
                card.className = 'ps-media-card';
                card.dataset.active = activeUrl === item.url ? '1' : '0';
                const el = state.wallpaperMode === 'video'
                  ? `<video class="ps-media-thumb" src="${esc(base + '/' + item.url)}#t=0.5" preload="metadata" muted loop playsinline></video>`
                  : `<img class="ps-media-thumb" src="${esc(base + '/' + item.url)}" alt="${esc(item.name)}" />`;
                card.innerHTML = `${el}<div class="ps-media-foot"><span class="ps-media-name" title="${esc(item.name)}">${esc(item.name)}</span></div>`;
                const thumbEl = card.querySelector('.ps-media-thumb');
                if (state.wallpaperMode === 'video') {
                  thumbEl.addEventListener('mouseenter', () => { thumbEl.play().catch(() => {}); });
                  thumbEl.addEventListener('mouseleave', () => { thumbEl.pause(); });
                  thumbEl.addEventListener('error', () => { card.dataset.broken = '1'; });
                }
                thumbEl.addEventListener('click', () => {
                  api.updateConfig(state.wallpaperMode === 'video' ? { customVideo: item.url } : { customImage: item.url });
                  sync();
                });
                const del = document.createElement('button');
                del.className = 'ps-btn';
                del.style.padding = '2px 6px';
                del.textContent = '×';
                del.addEventListener('click', async () => {
                  await fetch(`${base}/delete-media`, { method: 'POST', headers: authHeaders(), body: JSON.stringify({ url: item.url }) });
                  if (activeUrl === item.url) api.updateConfig(state.wallpaperMode === 'video' ? { customVideo: '' } : { customImage: '' });
                  sync();
                });
                card.querySelector('.ps-media-foot').appendChild(del);
                grid.appendChild(card);
              }
              body.appendChild(grid);
            }
          }
        } catch (_) {}
      }
    }

    function renderCompanions() {
      const state = api.getState();
      const comp = state.companion || { enabled: false, id: 'none', position: 'bottom-right', scale: 1, opacity: 1, x: null, y: null };
      body.appendChild(makeRow('Enable companion sprite', 'Off by default. Drag anywhere on screen once enabled.', makeSwitch(Boolean(comp.enabled), (v) => {
        api.updateConfig({ companion: { ...comp, enabled: v, id: v && (!comp.id || comp.id === 'none') ? 'mochi-cat' : comp.id } });
        sync();
      })));
      body.appendChild(makeRow('Scale', 'Resize companion sprite smoothly.', makeSlider(0.6, 1.8, 0.05, comp.scale ?? 1, (v) => `${v.toFixed(2)}x`, (v) => api.updateConfig({ companion: { ...comp, scale: v } }, true))));
      body.appendChild(makeRow('Opacity', 'Blend companion subtly into your workspace.', makeSlider(0.2, 1, 0.05, comp.opacity ?? 1, (v) => `${Math.round(v * 100)}%`, (v) => api.updateConfig({ companion: { ...comp, opacity: v } }, true))));

      const resetPos = document.createElement('button');
      resetPos.className = 'ps-btn';
      resetPos.textContent = 'Reset Position';
      resetPos.addEventListener('click', () => { api.updateConfig({ companion: { ...comp, x: null, y: null, position: 'bottom-right' } }); sync(); });
      body.appendChild(makeRow('Snap position', 'Clear custom drag coordinates.', resetPos));

      const list = (window.__AGY_PRISM_COMPANIONS__ && window.__AGY_PRISM_COMPANIONS__.list) || [];
      const grid = document.createElement('div');
      grid.className = 'ps-grid';
      const accent = api.getActiveAccent();
      for (const item of list) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ps-card';
        card.dataset.active = comp.enabled && comp.id === item.id ? '1' : '0';
        card.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><div style="width:46px;height:46px;flex:none;${item.kind === 'pixel' ? 'image-rendering:pixelated;' : ''}">${item.svg(accent)}</div><div><div class="ps-card-name">${esc(item.name)} <span style="font-size:10px;opacity:.65">(${esc(item.kind)})</span></div><div class="ps-card-desc">${esc(item.desc)}</div></div></div>`;
        card.addEventListener('click', () => { api.updateConfig({ companion: { ...comp, enabled: true, id: item.id } }); sync(); });
        grid.appendChild(card);
      }
      body.appendChild(grid);

      if (comp.enabled) {
        const testRow = document.createElement('div');
        testRow.className = 'ps-filter';
        for (const st of ['idle', 'thinking', 'working', 'done', 'error']) {
          const b = document.createElement('button');
          b.className = 'ps-btn';
          b.textContent = st;
          b.addEventListener('click', () => api.previewCompanionState(st));
          testRow.appendChild(b);
        }
        body.appendChild(makeRow('Preview animation state', 'Test finite-state transitions live.', testRow));
      }
    }

    function renderSystem() {
      const btnWrap = document.createElement('div');
      btnWrap.className = 'ps-filter';
      const exportBtn = document.createElement('button');
      exportBtn.className = 'ps-btn';
      exportBtn.textContent = 'Copy Config JSON';
      exportBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(JSON.stringify(api.getState(), null, 2));
        exportBtn.textContent = 'Copied!';
        setTimeout(() => { exportBtn.textContent = 'Copy Config JSON'; }, 1200);
      });
      const importBtn = document.createElement('button');
      importBtn.className = 'ps-btn';
      importBtn.textContent = 'Import JSON';
      importBtn.addEventListener('click', () => {
        const raw = prompt('Paste AGY Prism config JSON:');
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object') throw new Error('Must be JSON object');
          api.updateConfig(parsed);
          sync();
        } catch (err) { alert(`Invalid JSON: ${err.message}`); }
      });
      const importPkgBtn = document.createElement('button');
      importPkgBtn.className = 'ps-btn';
      importPkgBtn.textContent = 'Import Package';
      importPkgBtn.addEventListener('click', () => {
        const raw = prompt('Paste AGY Prism package manifest JSON (type: theme|profile|wallpaper|automation):');
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          const res = api.importPackage ? api.importPackage(parsed) : { ok: false, errors: ['Package importer unavailable'] };
          if (!res.ok) alert(`Package rejected:\n- ${(res.errors || []).join('\n- ')}`);
          else sync();
        } catch (err) { alert(`Invalid JSON: ${err.message}`); }
      });
      const resetBtn = document.createElement('button');
      resetBtn.className = 'ps-btn';
      resetBtn.textContent = 'Reset Defaults';
      resetBtn.addEventListener('click', () => { api.resetConfig(); sync(); });
      btnWrap.append(exportBtn, importBtn, importPkgBtn, resetBtn);
      body.appendChild(makeRow('Import, export & reset', 'Shortcut: Ctrl+Shift+T (Cmd+Shift+T on macOS). Validated local packages only (no code execution).', btnWrap));

      const diag = document.createElement('pre');
      diag.className = 'ps-code';
      diag.textContent = JSON.stringify({
        schemaVersion: api.getState().schemaVersion,
        detected: api.getDetected(),
        effectiveCaps: api.getEffectiveCaps ? api.getEffectiveCaps() : null,
        mediaServer: window.__AGY_PRISM_MEDIA_BASE__ || null,
        shellFound: Boolean(document.querySelector('.agy-shell')),
        composerFound: Boolean(document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border')),
        browserHole: document.body.dataset.hasBrowserHole || null,
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        config: api.getState()
      }, null, 2);
      body.appendChild(diag);
    }

    function renderDashboard() {
      const state = api.getState();
      const det = api.getDetected();
      const caps = api.getEffectiveCaps ? api.getEffectiveCaps() : { mode: state.performanceMode || 'balanced', targetFps: state.targetFps || 30 };
      const statusBar = document.createElement('div');
      statusBar.className = 'ps-filter';
      statusBar.innerHTML = `
        <span class="ps-status-pill"><span class="ps-status-dot" style="background:${esc(det.hostBg || '#0d111c')}"></span>Host: ${det.hostIsLight ? 'Light' : 'Dark'}</span>
        <span class="ps-status-pill"><span class="ps-status-dot" style="background:${esc(det.modelAccent || '#818cf8')}"></span>Model: ${esc(det.modelName || 'Fallback')}</span>
        <span class="ps-status-pill">Contrast: ${det.contrastRatio || '—'}:1</span>
        <span class="ps-status-pill">Perf: ${esc(String(caps.mode).toUpperCase())} (${caps.targetFps}fps)</span>
      `;
      body.appendChild(statusBar);

      const quickWrap = document.createElement('div');
      quickWrap.className = 'ps-filter';
      for (const [id, label] of [['themes', 'Themes'], ['profiles', 'Profiles'], ['color', 'Color Studio'], ['automation', 'Automation']]) {
        const b = document.createElement('button');
        b.className = 'ps-btn';
        b.textContent = label;
        b.addEventListener('click', () => { activeTab = id; sync(); });
        quickWrap.appendChild(b);
      }
      body.appendChild(makeRow('Quick Navigation', `Theme: ${state.theme} • Profile: ${state.activeProfile || 'custom'}`, quickWrap));

      const perfWrap = document.createElement('div');
      perfWrap.className = 'ps-filter';
      for (const m of ['eco', 'balanced', 'quality']) {
        const c = document.createElement('button');
        c.className = 'ps-chip';
        c.textContent = m.toUpperCase();
        c.dataset.active = state.performanceMode === m ? '1' : '0';
        c.addEventListener('click', () => { api.updateConfig({ performanceMode: m }); sync(); });
        perfWrap.appendChild(c);
      }
      body.appendChild(makeRow('Performance Mode', 'Governs effective FPS, parallax, ambient motion, and video autoplay.', perfWrap));
      body.appendChild(makeRow('Adaptive Intelligence', 'Deterministic event-driven rule engine (no LLM, never reads prompts).', makeSwitch(Boolean(state.intelligenceEnabled), (v) => { api.updateConfig({ intelligenceEnabled: v }); sync(); })));
    }

    function renderProfiles() {
      const state = api.getState();
      const P = window.__AGY_PRISM_PROFILES__;
      const list = (P && P.list) || [];
      const grid = document.createElement('div');
      grid.className = 'ps-grid';
      for (const prof of list) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ps-card';
        card.dataset.active = state.activeProfile === prof.id ? '1' : '0';
        card.innerHTML = `<div class="ps-card-name">${esc(prof.name)}</div><div class="ps-card-desc">${esc(prof.desc)}</div><div class="ps-card-desc" style="margin-top:6px;opacity:.8;">Theme: ${esc(prof.settings.theme)} • ${esc(prof.settings.performanceMode.toUpperCase())}</div>`;
        card.addEventListener('click', () => {
          if (api.applyProfile) api.applyProfile(prof.id);
          sync();
        });
        grid.appendChild(card);
      }
      body.appendChild(grid);
    }

    function renderAutomation() {
      const state = api.getState();
      const rules = Array.isArray(state.automationRules) ? state.automationRules : [];
      body.appendChild(makeRow('Enable Automation Engine', 'Runs TRIGGER → CONDITION → ACTION rules on real host events.', makeSwitch(Boolean(state.intelligenceEnabled), (v) => { api.updateConfig({ intelligenceEnabled: v }); sync(); })));

      const runWrap = document.createElement('div');
      runWrap.className = 'ps-filter';
      const runStartup = document.createElement('button');
      runStartup.className = 'ps-btn ps-btn-primary';
      runStartup.textContent = 'Test Startup Trigger';
      runStartup.addEventListener('click', () => {
        if (api.evaluateAutomation) api.evaluateAutomation('startup');
        sync();
      });
      runWrap.appendChild(runStartup);
      body.appendChild(makeRow('Manual Rule Evaluation', 'Runs enabled rules matching the trigger immediately.', runWrap));

      for (const rule of rules) {
        const ctrl = document.createElement('div');
        ctrl.className = 'ps-filter';
        ctrl.appendChild(makeSwitch(Boolean(rule.enabled), (v) => {
          const next = rules.map((r) => r.id === rule.id ? { ...r, enabled: v } : r);
          api.updateConfig({ automationRules: next });
          sync();
        }));
        const del = document.createElement('button');
        del.className = 'ps-btn';
        del.textContent = 'Delete';
        del.addEventListener('click', () => {
          api.updateConfig({ automationRules: rules.filter((r) => r.id !== rule.id) });
          sync();
        });
        ctrl.appendChild(del);
        body.appendChild(makeRow(
          `${rule.name} (p${rule.priority})`,
          `Trigger: ${rule.trigger} → Action: ${rule.action.type}(${String(rule.action.value)})`,
          ctrl
        ));
      }

      const history = api.getAutomationHistory ? api.getAutomationHistory() : [];
      const histEl = document.createElement('pre');
      histEl.className = 'ps-code';
      histEl.textContent = history.length ? JSON.stringify(history.slice(-10), null, 2) : 'No automation executions recorded yet.';
      body.appendChild(histEl);
    }

    function renderPerformance() {
      const state = api.getState();
      const P = window.__AGY_PRISM_PROFILES__;
      const modes = (P && P.modes) || {};
      const caps = api.getEffectiveCaps ? api.getEffectiveCaps() : {};
      const grid = document.createElement('div');
      grid.className = 'ps-grid';
      for (const m of Object.values(modes)) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'ps-card';
        card.dataset.active = state.performanceMode === m.id ? '1' : '0';
        card.innerHTML = `<div class="ps-card-name">${esc(m.label)}</div><div class="ps-card-desc">${esc(m.desc)}</div>`;
        card.addEventListener('click', () => { api.updateConfig({ performanceMode: m.id }); sync(); });
        grid.appendChild(card);
      }
      body.appendChild(grid);
      const pre = document.createElement('pre');
      pre.className = 'ps-code';
      pre.textContent = JSON.stringify({ effectiveCaps: caps, reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches }, null, 2);
      body.appendChild(pre);
    }

    function renderBody() {
      body.innerHTML = '';
      if (activeTab === 'dashboard') renderDashboard();
      else if (activeTab === 'themes') renderThemes();
      else if (activeTab === 'profiles') renderProfiles();
      else if (activeTab === 'color') renderColorAndGlass();
      else if (activeTab === 'wallpaper') renderWallpaper();
      else if (activeTab === 'companions') renderCompanions();
      else if (activeTab === 'automation') renderAutomation();
      else if (activeTab === 'performance') renderPerformance();
      else renderSystem();
    }

    sync();
    modal.append(header, tabs, body);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    closeBtn.focus();

    window.addEventListener('keydown', onKey);
  }

  window.__AGY_PRISM_STUDIO__ = { open };
})();
