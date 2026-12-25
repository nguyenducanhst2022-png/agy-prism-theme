(() => {
  const COMPANIONS = [
    {
      id: 'mochi-cat',
      name: 'Mochi Cat',
      kind: 'character',
      desc: 'Sleepy cream cat that blinks, naps, and perks up when tasks run.',
      svg: (accent) => `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="pc-body">
          <path class="pc-tail" d="M47 46c8-1 10-9 5-13" fill="none" stroke="#f3e8dc" stroke-width="5" stroke-linecap="round"/>
          <path d="M16 26 L20 12 L29 21 L35 21 L44 12 L48 26 C53 33 52 49 32 50 C12 49 11 33 16 26Z" fill="#fff7ed" stroke="#47332a" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M20.5 22 L22 15.5 L26.5 20.5Z" fill="#fda4af" opacity="0.85"/>
          <path d="M43.5 22 L42 15.5 L37.5 20.5Z" fill="#fda4af" opacity="0.85"/>
          <circle cx="23" cy="37" r="3.4" fill="#fda4af" opacity="0.5"/>
          <circle cx="41" cy="37" r="3.4" fill="#fda4af" opacity="0.5"/>
          <g class="pc-eyes">
            <circle cx="25" cy="32" r="2.6" fill="#2d1f18"/>
            <circle cx="39" cy="32" r="2.6" fill="#2d1f18"/>
            <circle cx="25.9" cy="31.1" r="0.9" fill="#ffffff"/>
            <circle cx="39.9" cy="31.1" r="0.9" fill="#ffffff"/>
          </g>
          <path d="M29.5 36.5 Q32 39 34.5 36.5" fill="none" stroke="#47332a" stroke-width="2" stroke-linecap="round"/>
          <circle cx="32" cy="34.5" r="1.5" fill="#fb7185"/>
          <circle cx="32" cy="46.5" r="3" fill="${accent}" stroke="#47332a" stroke-width="1.4"/>
        </g>
        <g class="pc-spark" fill="${accent}">
          <path d="M51 12 l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6z"/>
        </g>
      </svg>`
    },
    {
      id: 'nova-slime',
      name: 'Nova Slime',
      kind: 'character',
      desc: 'Bouncy translucent jelly drop that glows and shifts with your model accent.',
      svg: (accent) => `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="prism-slime-g" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
            <stop offset="48%" stop-color="${accent}" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="${accent}" stop-opacity="0.62"/>
          </radialGradient>
        </defs>
        <ellipse cx="32" cy="52" rx="18" ry="4" fill="rgba(0,0,0,0.22)"/>
        <g class="pc-body">
          <path d="M12 42 C12 24 22 14 32 14 C42 14 52 24 52 42 C52 49 43 52 32 52 C21 52 12 49 12 42Z" fill="url(#prism-slime-g)" stroke="rgba(255,255,255,0.65)" stroke-width="2"/>
          <ellipse cx="24" cy="24" rx="5.5" ry="3" transform="rotate(-24 24 24)" fill="#ffffff" opacity="0.65"/>
          <g class="pc-eyes">
            <circle cx="25.5" cy="36" r="2.7" fill="#0f172a"/>
            <circle cx="38.5" cy="36" r="2.7" fill="#0f172a"/>
            <circle cx="26.4" cy="35" r="1" fill="#ffffff"/>
            <circle cx="39.4" cy="35" r="1" fill="#ffffff"/>
          </g>
          <path d="M29 40.5 Q32 43 35 40.5" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
          <circle cx="20" cy="40" r="2.6" fill="#fda4af" opacity="0.6"/>
          <circle cx="44" cy="40" r="2.6" fill="#fda4af" opacity="0.6"/>
        </g>
        <g class="pc-spark" fill="#fde047">
          <circle cx="50" cy="18" r="2.8"/>
          <circle cx="14" cy="20" r="1.8" fill="${accent}"/>
        </g>
      </svg>`
    },
    {
      id: 'byte-owl',
      name: 'Byte Owl',
      kind: 'character',
      desc: 'Tiny bookish owl with round glasses who tilts thoughtfully while you think.',
      svg: (accent) => `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g class="pc-body">
          <path d="M19 20 L18 11 L26 16 L38 16 L46 11 L45 20 C51 26 52 44 46 49 C40 53 24 53 18 49 C12 44 13 26 19 20Z" fill="#334155" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="32" cy="41" rx="12" ry="9" fill="#cbd5e1" opacity="0.9"/>
          <path d="M25 18 Q32 13 39 18" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
          <g class="pc-eyes">
            <circle cx="24.5" cy="29" r="7" fill="#f8fafc" stroke="${accent}" stroke-width="2.2"/>
            <circle cx="39.5" cy="29" r="7" fill="#f8fafc" stroke="${accent}" stroke-width="2.2"/>
            <line x1="31.5" y1="29" x2="32.5" y2="29" stroke="${accent}" stroke-width="2"/>
            <circle cx="25" cy="29" r="2.8" fill="#0f172a"/>
            <circle cx="39" cy="29" r="2.8" fill="#0f172a"/>
            <circle cx="26" cy="27.8" r="1" fill="#ffffff"/>
            <circle cx="40" cy="27.8" r="1" fill="#ffffff"/>
          </g>
          <path d="M30 33 L34 33 L32 37.5Z" fill="#f59e0b" stroke="#78350f" stroke-width="1" stroke-linejoin="round"/>
          <path d="M24 50 L22 53 M26 50 L26 53 M38 50 L38 53 M40 50 L42 53" stroke="#f59e0b" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <g class="pc-spark" fill="${accent}">
          <path d="M52 13 l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/>
        </g>
      </svg>`
    },
    {
      id: 'pixel-sprout',
      name: 'Pixel Sprout',
      kind: 'pixel',
      desc: 'Tiny 12x12 pixel potted sprout that sways calmly and grows brighter on work.',
      svg: (accent) => `<svg viewBox="0 0 12 12" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">
        <g class="pc-body">
          <rect x="3" y="2" width="2" height="1" fill="#4ade80"/>
          <rect x="2" y="3" width="3" height="1" fill="#22c55e"/>
          <rect x="7" y="2" width="2" height="1" fill="#4ade80"/>
          <rect x="7" y="3" width="3" height="1" fill="#22c55e"/>
          <rect x="5" y="3" width="2" height="4" fill="#16a34a"/>
          <rect x="3" y="7" width="6" height="1" fill="#d97706"/>
          <rect x="3" y="8" width="6" height="3" fill="#b45309"/>
          <rect x="4" y="8" width="4" height="2" fill="#c2410c"/>
          <rect x="4" y="10" width="4" height="1" fill="#9a3412"/>
        </g>
        <rect class="pc-spark" x="9" y="1" width="1" height="1" fill="${accent}"/>
      </svg>`
    },
    {
      id: 'pixel-spark',
      name: 'Pixel Spark',
      kind: 'pixel',
      desc: 'Crisp 12x12 pixel star that breathes when idle and pulses during thinking.',
      svg: (accent) => `<svg viewBox="0 0 12 12" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">
        <g class="pc-body">
          <rect x="5" y="1" width="2" height="2" fill="${accent}"/>
          <rect x="5" y="9" width="2" height="2" fill="${accent}"/>
          <rect x="1" y="5" width="2" height="2" fill="${accent}"/>
          <rect x="9" y="5" width="2" height="2" fill="${accent}"/>
          <rect x="4" y="3" width="4" height="6" fill="${accent}"/>
          <rect x="3" y="4" width="6" height="4" fill="${accent}"/>
          <rect x="5" y="4" width="2" height="4" fill="#ffffff"/>
          <rect x="4" y="5" width="4" height="2" fill="#ffffff"/>
        </g>
        <rect class="pc-spark" x="9" y="2" width="1" height="1" fill="#fde047"/>
        <rect class="pc-spark" x="2" y="9" width="1" height="1" fill="#fde047"/>
      </svg>`
    },
    {
      id: 'pixel-bot',
      name: 'Pixel Bot',
      kind: 'pixel',
      desc: 'Mini 12x12 retro CRT robot whose antenna & screen react to app activity.',
      svg: (accent) => `<svg viewBox="0 0 12 12" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">
        <g class="pc-body">
          <rect class="pc-spark" x="5" y="1" width="2" height="1" fill="${accent}"/>
          <rect x="5" y="2" width="2" height="1" fill="#94a3b8"/>
          <rect x="2" y="3" width="8" height="6" fill="#475569"/>
          <rect x="3" y="4" width="6" height="4" fill="#0f172a"/>
          <g class="pc-eyes">
            <rect x="4" y="5" width="1" height="2" fill="${accent}"/>
            <rect x="7" y="5" width="1" height="2" fill="${accent}"/>
          </g>
          <rect x="1" y="5" width="1" height="2" fill="#64748b"/>
          <rect x="10" y="5" width="1" height="2" fill="#64748b"/>
          <rect x="4" y="9" width="1" height="2" fill="#64748b"/>
          <rect x="7" y="9" width="1" height="2" fill="#64748b"/>
        </g>
      </svg>`
    }
  ];

  const VALID_STATES = new Set(['idle', 'thinking', 'working', 'done', 'error']);
  const STATE_LABELS = {
    idle: 'Idle & cozy',
    thinking: 'Thinking...',
    working: 'Working on tools...',
    done: 'All done!',
    error: 'Something errored'
  };

  function register(def) {
    if (!def || !def.id || typeof def.svg !== 'function') return false;
    const idx = COMPANIONS.findIndex((c) => c.id === def.id);
    if (idx >= 0) COMPANIONS[idx] = def;
    else COMPANIONS.push(def);
    return true;
  }

  function nextState(prevState, rawDetected) {
    const detected = VALID_STATES.has(rawDetected) ? rawDetected : 'idle';
    if (detected === 'idle' && (prevState === 'thinking' || prevState === 'working')) {
      return 'done';
    }
    return detected;
  }

  const CSS = `
    #agy-prism-companion {
      position: fixed;
      z-index: 99980;
      width: 54px;
      height: 54px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;
      user-select: none;
      touch-action: none;
      transition: opacity 0.2s ease;
    }
    #agy-prism-companion:active { cursor: grabbing; }
    #agy-prism-companion[data-kind="pixel"] svg { image-rendering: pixelated; }
    #agy-prism-companion .pc-badge {
      position: absolute;
      bottom: 100%;
      right: 0;
      margin-bottom: 6px;
      padding: 2px 8px;
      border-radius: 999px;
      font: 600 10px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--prism-modal-bg, rgba(15, 23, 42, 0.94));
      color: var(--prism-ui-text, #f1f5f9);
      border: 1px solid var(--prism-border, rgba(148, 163, 184, 0.3));
      white-space: nowrap;
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 0.16s ease, transform 0.16s ease;
      pointer-events: none;
    }
    #agy-prism-companion:hover .pc-badge,
    #agy-prism-companion[data-show-badge="1"] .pc-badge { opacity: 1; transform: translateY(0); }
    #agy-prism-companion .pc-spark { opacity: 0; transition: opacity 0.2s ease; }
    #agy-prism-companion .pc-body { transform-origin: 50% 85%; }
    #agy-prism-companion .pc-eyes { transform-origin: 50% 50%; }
    #agy-prism-companion[data-state="idle"] .pc-body { animation: pc-breathe 3.6s ease-in-out infinite; }
    #agy-prism-companion[data-state="idle"] .pc-eyes { animation: pc-blink 5.5s infinite; }
    #agy-prism-companion[data-state="thinking"] .pc-body { animation: pc-think 1.35s ease-in-out infinite; }
    #agy-prism-companion[data-state="thinking"] .pc-spark { opacity: 1; animation: pc-twinkle 0.9s ease-in-out infinite; }
    #agy-prism-companion[data-state="working"] .pc-body { animation: pc-hop 0.62s ease-in-out infinite; }
    #agy-prism-companion[data-state="working"] .pc-spark { opacity: 1; animation: pc-twinkle 0.48s ease-in-out infinite; }
    #agy-prism-companion[data-state="done"] .pc-body { animation: pc-celebrate 0.75s cubic-bezier(.22, 1.4, .36, 1) 2; }
    #agy-prism-companion[data-state="done"] .pc-spark { opacity: 1; animation: pc-twinkle 0.45s ease-in-out infinite; }
    #agy-prism-companion[data-state="error"] .pc-body { animation: pc-shake 0.42s ease-in-out 2; filter: drop-shadow(0 0 6px rgba(244, 63, 94, 0.55)); }
    #agy-prism-companion[data-poke="1"] .pc-body { animation: pc-celebrate 0.5s cubic-bezier(.22, 1.4, .36, 1) 1; }
    @keyframes pc-breathe { 0%, 100% { transform: translateY(0) scale(1, 1); } 50% { transform: translateY(-2px) scale(1.02, 0.98); } }
    @keyframes pc-blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.12); } }
    @keyframes pc-think { 0%, 100% { transform: rotate(-4deg) translateY(0); } 50% { transform: rotate(4deg) translateY(-4px); } }
    @keyframes pc-hop { 0%, 100% { transform: translateY(0) scale(1.04, 0.94); } 50% { transform: translateY(-6px) scale(0.96, 1.05); } }
    @keyframes pc-celebrate { 0%, 100% { transform: translateY(0) scale(1); } 45% { transform: translateY(-9px) scale(1.08); } }
    @keyframes pc-shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
    @keyframes pc-twinkle { 0%, 100% { opacity: 0.4; transform: scale(0.85); } 50% { opacity: 1; transform: scale(1.12); } }
    @media (prefers-reduced-motion: reduce) {
      #agy-prism-companion .pc-body,
      #agy-prism-companion .pc-eyes,
      #agy-prism-companion .pc-spark { animation: none !important; }
    }
  `;

  function detectAppState() {
    const errEl = document.querySelector('[role="alert"][data-error], .toast-error, [data-testid="error-banner"]');
    if (errEl && errEl.offsetParent !== null) return 'error';
    const stopBtn = document.querySelector(
      'button[aria-label*="Stop" i], button[aria-label*="Cancel" i], [data-testid="stop-button"], [data-testid="cancel-generation"]'
    );
    if (stopBtn && stopBtn.offsetParent !== null) {
      const toolRow = document.querySelector('[data-testid*="tool" i][data-state="running"], .animate-spin');
      return toolRow ? 'working' : 'thinking';
    }
    if (document.querySelector('[data-streaming="true"], [data-is-streaming="true"]')) return 'thinking';
    return 'idle';
  }

  function createController(onPositionSave) {
    let styleEl = null;
    let hostEl = null;
    let state = 'idle';
    let doneTimer = null;
    let pokeTimer = null;
    let pollTimer = null;
    let dragState = null;

    function clampPos(x, y) {
      const maxX = Math.max(8, window.innerWidth - 60);
      const maxY = Math.max(8, window.innerHeight - 60);
      return [Math.max(8, Math.min(maxX, Math.round(x))), Math.max(8, Math.min(maxY, Math.round(y)))];
    }

    function applyPos(el, cfg) {
      el.style.top = 'auto';
      el.style.left = 'auto';
      el.style.right = 'auto';
      el.style.bottom = 'auto';
      if (typeof cfg.x === 'number' && typeof cfg.y === 'number') {
        const [cx, cy] = clampPos(cfg.x, cfg.y);
        el.style.left = `${cx}px`;
        el.style.top = `${cy}px`;
        return;
      }
      if (cfg.position === 'bottom-left') {
        el.style.left = '18px';
        el.style.bottom = '18px';
      } else if (cfg.position === 'composer') {
        const composer = document.querySelector('.surface-composer, div.relative.flex.flex-col.rounded-lg.border');
        if (composer) {
          const r = composer.getBoundingClientRect();
          if (r.width > 100 && r.top > 40) {
            el.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right + 10))}px`;
            el.style.bottom = `${Math.max(12, Math.round(window.innerHeight - r.top + 4))}px`;
            return;
          }
        }
        el.style.right = '18px';
        el.style.bottom = '18px';
      } else {
        el.style.right = '18px';
        el.style.bottom = '18px';
      }
    }

    function setBadge(s) {
      if (!hostEl) return;
      hostEl.dataset.state = s;
      const b = hostEl.querySelector('.pc-badge');
      if (b) b.textContent = STATE_LABELS[s] || STATE_LABELS.idle;
    }

    function tick() {
      if (!hostEl || document.hidden) return;
      const detected = detectAppState();
      const transition = nextState(state, detected);
      if (transition !== state) {
        state = transition;
        setBadge(state);
        if (state === 'done') {
          hostEl.dataset.showBadge = '1';
          clearTimeout(doneTimer);
          doneTimer = setTimeout(() => {
            if (!hostEl) return;
            state = 'idle';
            hostEl.dataset.showBadge = '0';
            setBadge('idle');
          }, 2200);
        }
      }
    }

    function onPointerDown(e) {
      if (!hostEl || e.button !== 0) return;
      const rect = hostEl.getBoundingClientRect();
      dragState = { dx: e.clientX - rect.left, dy: e.clientY - rect.top, moved: false };
      hostEl.setPointerCapture(e.pointerId);
    }

    function onPointerMove(e) {
      if (!dragState || !hostEl) return;
      dragState.moved = true;
      const [x, y] = clampPos(e.clientX - dragState.dx, e.clientY - dragState.dy);
      hostEl.style.left = `${x}px`;
      hostEl.style.top = `${y}px`;
      hostEl.style.right = 'auto';
      hostEl.style.bottom = 'auto';
    }

    function onPointerUp(e) {
      if (!dragState || !hostEl) return;
      const moved = dragState.moved;
      dragState = null;
      try { hostEl.releasePointerCapture(e.pointerId); } catch (_) {}
      if (moved) {
        const rect = hostEl.getBoundingClientRect();
        const [x, y] = clampPos(rect.left, rect.top);
        if (typeof onPositionSave === 'function') onPositionSave(x, y);
      } else {
        hostEl.dataset.poke = '1';
        hostEl.dataset.showBadge = '1';
        clearTimeout(pokeTimer);
        pokeTimer = setTimeout(() => {
          if (hostEl) {
            hostEl.dataset.poke = '0';
            hostEl.dataset.showBadge = '0';
          }
        }, 1100);
      }
    }

    function syncPolling() {
      if (!hostEl || document.hidden) {
        clearInterval(pollTimer);
        pollTimer = null;
        return;
      }
      if (!pollTimer) pollTimer = setInterval(tick, 1000);
    }

    function onVisibilityChange() {
      syncPolling();
    }

    function apply(cfg, accent) {
      if (!cfg || !cfg.enabled || !cfg.id || cfg.id === 'none') {
        destroy();
        return;
      }
      const def = COMPANIONS.find((c) => c.id === cfg.id);
      if (!def) {
        destroy();
        return;
      }
      if (!styleEl || !document.head.contains(styleEl)) {
        styleEl = document.getElementById('agy-prism-companion-css') || document.createElement('style');
        styleEl.id = 'agy-prism-companion-css';
        styleEl.textContent = CSS;
        (document.head || document.documentElement).appendChild(styleEl);
      }
      if (!hostEl || !document.body.contains(hostEl)) {
        hostEl = document.createElement('div');
        hostEl.id = 'agy-prism-companion';
        hostEl.setAttribute('role', 'status');
        hostEl.addEventListener('pointerdown', onPointerDown);
        hostEl.addEventListener('pointermove', onPointerMove);
        hostEl.addEventListener('pointerup', onPointerUp);
        document.body.appendChild(hostEl);
        document.addEventListener('visibilitychange', onVisibilityChange);
      }
      const scale = Math.max(0.6, Math.min(1.8, Number(cfg.scale ?? 1)));
      const opacity = Math.max(0.2, Math.min(1, Number(cfg.opacity ?? 1)));
      hostEl.setAttribute('aria-label', `${def.name} companion (drag to move)`);
      hostEl.dataset.kind = def.kind;
      hostEl.style.transform = `scale(${scale})`;
      hostEl.style.opacity = String(opacity);
      hostEl.innerHTML = `<span class="pc-badge">${STATE_LABELS[state] || STATE_LABELS.idle}</span>${def.svg(accent || '#818cf8')}`;
      applyPos(hostEl, cfg);
      syncPolling();
    }

    function previewState(s) {
      if (!hostEl || !VALID_STATES.has(s)) return;
      state = s;
      setBadge(s);
      hostEl.dataset.showBadge = '1';
      clearTimeout(doneTimer);
      doneTimer = setTimeout(() => {
        if (!hostEl) return;
        state = detectAppState();
        hostEl.dataset.showBadge = '0';
        setBadge(state);
      }, 2400);
    }

    function destroy() {
      clearInterval(pollTimer);
      pollTimer = null;
      clearTimeout(doneTimer);
      clearTimeout(pokeTimer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (hostEl) {
        hostEl.removeEventListener('pointerdown', onPointerDown);
        hostEl.removeEventListener('pointermove', onPointerMove);
        hostEl.removeEventListener('pointerup', onPointerUp);
        hostEl.remove();
      }
      hostEl = null;
      if (styleEl) styleEl.remove();
      styleEl = null;
    }

    return { apply, destroy, previewState, list: () => COMPANIONS, register };
  }

  window.__AGY_PRISM_COMPANIONS__ = {
    list: COMPANIONS,
    register,
    nextState,
    createController
  };
})();
