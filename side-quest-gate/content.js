(() => {
  if (window.top !== window) return;
  let expiry;
  const panel = taskPanel();

  async function check() {
    const state = await load();
    clearTimeout(expiry);
    if (blockedBy(state, location.href)) {
      panel.remove();
      document.documentElement.style.visibility = 'hidden';
      document.querySelectorAll('video,audio').forEach(m => m.pause());
      api.runtime.sendMessage({ type: 'gate', url: location.href });
      return;
    }
    document.documentElement.style.visibility = '';
    hideSuggestions(videoLocked(state, location.href));
    panel.update(state, location.href);
    const left = accessEnds(state, location.href) - Date.now();
    if (left > 0) expiry = setTimeout(check, left + 200);
  }
  // hides the sidebar, end screen and next button while only quest videos are allowed
  let style;
  function hideSuggestions(on) {
    if (!on) return style?.remove();
    style ??= Object.assign(document.createElement('style'), { textContent: '#secondary,#related,ytd-miniplayer,ytm-item-section-renderer,.ytp-endscreen-content,.ytp-ce-element,.ytp-autonav-endscreen,.ytp-next-button{display:none!important}' });
    document.documentElement.append(style);
  }
  let here = location.href;
  setInterval(() => { if (location.href !== here) { here = location.href; check(); } }, 300);
  check();
  addEventListener('pageshow', check);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  api.storage.onChanged.addListener(c => { if (c.task || c.active || c.quests || c.sites || c.breakUntil || c.passes || c.emergencyUntil) check(); });

  // ---------- pressing "start" on timer sites ----------
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const label = el => (el.getAttribute('aria-label') || el.innerText || el.value || el.title || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.disabled;
  const clickables = () => [...document.querySelectorAll('button,[role="button"],a,input[type="button"],input[type="submit"]')].filter(visible);
  const GUESS = /^\W*(start|start timer|start focus|start focusing|start session|start pomodoro|focus now)\W*$/i;

  function find(step) {
    let el = null;
    try { el = document.querySelector(step.selector); } catch {}
    if (el && visible(el) && (!step.text || label(el) === step.text)) return el;
    return step.text ? clickables().find(e => label(e) === step.text) : (el && visible(el) ? el : null);
  }
  async function waitFor(fn, ms = 8000) {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(300)) { const v = fn(); if (v) return v; }
    return null;
  }
  async function startTimer(steps) {
    if (!steps.length) {
      const el = await waitFor(() => clickables().find(e => GUESS.test(label(e))));
      if (el) el.click();
      return !!el;
    }
    for (const step of steps) {
      const el = await waitFor(() => find(step));
      if (!el) return false;
      el.click();
      await sleep(700);
    }
    return true;
  }
  api.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg.type !== 'start') return;
    startTimer(msg.steps).then(ok => reply({ ok }));
    return true;
  });

  // ---------- "teach me your start button" ----------
  function selectorFor(el) {
    if (el.id) return '#' + CSS.escape(el.id);
    for (const a of ['data-testid', 'aria-label']) if (el.getAttribute(a)) return `${el.tagName.toLowerCase()}[${a}="${CSS.escape(el.getAttribute(a))}"]`;
    const path = [];
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const same = [...n.parentElement.children].filter(c => c.tagName === n.tagName);
      path.unshift(n.tagName.toLowerCase() + `:nth-of-type(${same.indexOf(n) + 1})`);
    }
    return 'body > ' + path.join(' > ');
  }
  async function teach() {
    const { teaching, timers } = await load();
    const timer = teaching && timers.find(t => t.id === teaching.id);
    if (!timer || !matches(hostOf(location.href), hostOf(timer.url)) || Date.now() > teaching.until) return;
    await new Promise(r => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', r) : r());
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;z-index:2147483647;left:12px;right:12px;bottom:12px;padding:12px;border-radius:16px;background:#d6337a;color:#fff;font:15px -apple-system,sans-serif;display:flex;gap:10px;align-items:center';
    const text = document.createElement('span'); text.style.flex = '1';
    const done = document.createElement('button'); done.textContent = 'Done teaching';
    done.style.cssText = 'border:0;border-radius:10px;padding:8px 14px;background:#fff;color:#d6337a;font-weight:700';
    let count = teaching.count || 0;
    const show = () => text.textContent = `Tap the button(s) that start your timer, in order. Recorded: ${count}`;
    show(); bar.append(text, done); document.body.append(bar);
    const record = async e => {
      if (bar.contains(e.target)) return;
      const el = e.target.closest('button,[role="button"],a,input,[onclick]') || e.target;
      const step = { selector: selectorFor(el), text: label(el) };
      count++; show();
      const s = await load();
      const t = s.timers.find(x => x.id === teaching.id);
      t.steps = count === 1 ? [step] : [...t.steps, step];
      await save({ timers: s.timers, teaching: { ...teaching, count } });
    };
    addEventListener('click', record, true);
    done.onclick = async () => { removeEventListener('click', record, true); bar.remove(); await save({ teaching: null }); };
  }
  teach();
})();
