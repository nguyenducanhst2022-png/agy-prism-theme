(function (root) {
  const VALID_TRIGGERS = new Set([
    'startup',
    'theme-change',
    'visibility-change',
    'host-theme-change',
    'model-change',
    'schedule',
    'manual'
  ]);

  const VALID_ACTIONS = new Set([
    'setTheme',
    'setAccent',
    'setProfile',
    'setPerformanceMode',
    'setCompanionEnabled',
    'setWallpaperMode',
    'pauseEffects'
  ]);

  const MAX_HISTORY = 50;

  const DEFAULT_RULES = [
    {
      id: 'night-obsidian-focus',
      name: 'Night Obsidian Focus (22:00-06:00)',
      enabled: false,
      priority: 10,
      trigger: 'startup',
      conditions: { timeWindow: [22, 6] },
      action: { type: 'setProfile', value: 'obsidian-focus' }
    },
    {
      id: 'hidden-eco-mode',
      name: 'Pause Effects When Hidden',
      enabled: false,
      priority: 20,
      trigger: 'visibility-change',
      conditions: { hidden: true },
      action: { type: 'pauseEffects', value: true }
    }
  ];

  function inTimeWindow(windowPair, hour) {
    if (!Array.isArray(windowPair) || windowPair.length !== 2) return true;
    const start = Number(windowPair[0]);
    const end = Number(windowPair[1]);
    if (!Number.isFinite(start) || !Number.isFinite(end)) return true;
    const h = Number.isFinite(hour) ? hour : new Date().getHours();
    if (start === end) return true;
    if (start < end) return h >= start && h < end;
    return h >= start || h < end;
  }

  function validateRule(rule) {
    if (!rule || typeof rule !== 'object' || Array.isArray(rule)) {
      return { ok: false, error: 'Rule must be an object' };
    }
    if (typeof rule.id !== 'string' || !rule.id.trim()) {
      return { ok: false, error: 'Rule missing id' };
    }
    if (!VALID_TRIGGERS.has(rule.trigger)) {
      return { ok: false, error: `Invalid trigger: ${rule.trigger}` };
    }
    if (!rule.action || typeof rule.action !== 'object' || !VALID_ACTIONS.has(rule.action.type)) {
      return { ok: false, error: 'Invalid rule action' };
    }
    const sanitized = {
      id: rule.id.trim().slice(0, 64),
      name: typeof rule.name === 'string' && rule.name.trim() ? rule.name.trim().slice(0, 80) : rule.id.trim(),
      enabled: Boolean(rule.enabled),
      priority: Number.isFinite(Number(rule.priority)) ? Math.max(0, Math.min(100, Math.round(Number(rule.priority)))) : 10,
      trigger: rule.trigger,
      conditions: (rule.conditions && typeof rule.conditions === 'object' && !Array.isArray(rule.conditions)) ? rule.conditions : {},
      action: { type: rule.action.type, value: rule.action.value }
    };
    return { ok: true, rule: sanitized };
  }

  function sanitizeRules(rules) {
    if (!Array.isArray(rules)) return [];
    const seen = new Set();
    const out = [];
    for (const r of rules) {
      const res = validateRule(r);
      if (!res.ok || seen.has(res.rule.id)) continue;
      seen.add(res.rule.id);
      out.push(res.rule);
    }
    return out;
  }

  function matchesConditions(cond, ctx) {
    if (!cond || typeof cond !== 'object') return true;
    if (cond.profile && cond.profile !== ctx.activeProfile) return false;
    if (cond.mode === 'dark' && ctx.hostIsLight) return false;
    if (cond.mode === 'light' && !ctx.hostIsLight) return false;
    if (typeof cond.hidden === 'boolean' && cond.hidden !== Boolean(ctx.hidden)) return false;
    if (cond.modelMatch && typeof cond.modelMatch === 'string') {
      const model = String(ctx.modelName || '').toLowerCase();
      if (!model.includes(cond.modelMatch.toLowerCase())) return false;
    }
    if (cond.timeWindow && !inTimeWindow(cond.timeWindow, ctx.hour)) return false;
    return true;
  }

  function evaluateRules(rules, trigger, ctx) {
    const valid = sanitizeRules(rules)
      .filter((r) => r.enabled && (r.trigger === trigger || (trigger === 'manual' && r.trigger === 'manual')))
      .filter((r) => matchesConditions(r.conditions, ctx || {}))
      .sort((a, b) => b.priority - a.priority);

    const winners = new Map();
    const applied = [];
    for (const rule of valid) {
      const key = rule.action.type;
      if (winners.has(key)) continue;
      winners.set(key, rule.id);
      applied.push({
        ruleId: rule.id,
        ruleName: rule.name,
        trigger,
        priority: rule.priority,
        action: rule.action
      });
    }
    return applied;
  }

  function createEngine() {
    let history = [];

    function record(entry) {
      history.push({ ...entry, ts: Date.now() });
      if (history.length > MAX_HISTORY) history.shift();
    }

    function run(rules, trigger, ctx) {
      const actions = evaluateRules(rules, trigger, ctx);
      for (const a of actions) {
        record({ ruleId: a.ruleId, ruleName: a.ruleName, trigger: a.trigger, action: a.action });
      }
      return actions;
    }

    return {
      run,
      getHistory: () => history.slice(),
      clearHistory: () => { history = []; }
    };
  }

  const api = {
    DEFAULT_RULES,
    VALID_TRIGGERS: Array.from(VALID_TRIGGERS),
    VALID_ACTIONS: Array.from(VALID_ACTIONS),
    inTimeWindow,
    validateRule,
    sanitizeRules,
    matchesConditions,
    evaluateRules,
    createEngine
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.__AGY_PRISM_INTELLIGENCE__ = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
