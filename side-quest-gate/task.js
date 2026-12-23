// The on-site countdown for "I need this site for a task", and the 5-minute break countdown.
// Uses save() and matches()/hostOf() from core.js. Built without innerHTML so strict sites allow it.
function taskPanel(doc = document) {
  const BREAK_MINUTES = 5, MAX_MINUTES = 120;
  let host, root, state, url, mode = '', clock, timer;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(doc.createElement(tag), props); e.append(...kids); return e; };
  const btn = (text, onclick, cls = '') => el('button', { type: 'button', textContent: text, onclick, className: cls });
  const left = until => { const s = Math.max(0, Math.ceil((until - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const CSS = `*{box-sizing:border-box;font-family:ui-rounded,-apple-system,system-ui,sans-serif}
    .chip{position:fixed;right:14px;bottom:14px;z-index:2147483647;width:230px;padding:12px 14px;border-radius:20px;background:#fff;color:#5a2545;border:3px solid #ff8fbd;box-shadow:0 8px 24px #0004;text-align:center}
    .veil{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:#4a1a36e6}
    .veil .chip{position:static;width:100%;max-width:380px;padding:22px}
    .clock{font-size:34px;font-weight:800;color:#c2367a;font-variant-numeric:tabular-nums}
    p{margin:4px 0;font-size:14px;line-height:1.35;overflow-wrap:anywhere}h2{margin:0 0 6px;font-size:21px}
    button,input{font-size:14px;font-weight:700;border-radius:12px;border:2px solid #f6c3da;background:#ffdcea;color:#5a2545;padding:8px 12px;margin:4px 2px;cursor:pointer}
    input{background:#fff;width:90px}button.go{background:#d6337a;border-color:#d6337a;color:#fff}`;

  function remove() { host?.remove(); host = null; mode = ''; clearInterval(timer); }
  function mount(next, node) {
    if (!host) {
      host = el('div');
      root = host.attachShadow({ mode: 'open' });
      for (const type of ['keydown', 'keyup', 'keypress']) host.addEventListener(type, e => e.stopPropagation()); // site shortcuts mustn't eat typing
    }
    root.replaceChildren(el('style', { textContent: CSS }), node);
    mode = next;
  }
  function chip(task) {
    clock = el('div', { className: 'clock' });
    mount('task' + task.until, el('div', { className: 'chip' }, clock, el('p', { textContent: task.reason }),
      btn("I'm done", () => save({ task: { ...task, until: 0 } }), 'go'), btn('Skip (locks site)', () => save({ task: null }))));
  }
  function ask(task) {
    const minutes = el('input', { type: 'number', min: 1, max: MAX_MINUTES, value: task.minutes, ariaLabel: 'Minutes' });
    const more = el('div', { hidden: true }, el('p', { textContent: 'How many more minutes?' }), minutes, btn('Restart timer', () => {
      const m = Math.min(MAX_MINUTES, Math.max(1, Math.round(Number(minutes.value)) || task.minutes));
      save({ task: { ...task, minutes: m, until: Date.now() + m * 60000 } });
    }, 'go'));
    mount('ask', el('div', { className: 'veil' }, el('div', { className: 'chip' }, el('h2', { textContent: 'Were you able to finish your task? 🎀' }),
      el('p', { textContent: task.reason }),
      btn(`Yes! Start my ${BREAK_MINUTES}-minute break`, () => save({ task: null, breakUntil: Date.now() + BREAK_MINUTES * 60000 }), 'go'),
      btn('Yes, lock it now (save the break)', () => save({ task: null, breakBanked: true })),
      btn('Not yet', () => { more.hidden = false; }), btn('Skip (locks site)', () => save({ task: null })), more)));
  }
  function breakChip() {
    clock = el('div', { className: 'clock' });
    mount('break', el('div', { className: 'chip' }, clock, el('p', { textContent: '☕ Break time' })));
  }
  function tick() {
    const h = hostOf(url);
    const task = state.task && matches(h, state.task.site) ? state.task : null;
    const onBreak = state.breakUntil > Date.now() && state.sites.some(s => matches(h, s));
    if (task && Date.now() < task.until) { if (mode !== 'task' + task.until) chip(task); clock.textContent = left(task.until); }
    else if (task) { if (mode !== 'ask') ask(task); doc.querySelectorAll('video,audio').forEach(m => m.pause()); }
    else if (onBreak) { if (mode !== 'break') breakChip(); clock.textContent = left(state.breakUntil); }
    else return remove();
    if (!host.isConnected) doc.documentElement.append(host);
  }
  return {
    remove,
    update(nextState, nextUrl) { state = nextState; url = nextUrl; clearInterval(timer); timer = setInterval(tick, 500); tick(); }
  };
}
