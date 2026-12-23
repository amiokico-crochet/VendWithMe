const main = document.getElementById('main');
let S, ticker;

// tiny element builder; text is always inserted safely
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in el ? el[k] = v : el.setAttribute(k, v);
  el.append(...kids.flat().filter(k => k !== null && k !== false && k !== undefined));
  return el;
}
const card = (...k) => h('section', { className: 'card' }, ...k);
const row = (...k) => h('div', { className: 'row' }, ...k);
const btn = (text, onclick, cls = '') => h('button', { type: 'button', textContent: text, onclick, className: cls });
const field = (placeholder, value = '') => h('input', { placeholder, value, className: 'grow' });
const uid = () => Math.random().toString(36).slice(2, 9);
const month = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1); };
const level = xp => Math.floor(xp / 100) + 1;
const xpBar = xp => h('div', { className: 'bar' }, h('i', { style: `width:${xp % 100}%` }));
const commit = async patch => { Object.assign(S, patch); await save(patch); };
const go = hash => { if (location.hash === hash) render(); else location.hash = hash; };
const target = () => sessionStorage.getItem('target');
const validUrl = u => { try { const x = new URL(u.includes('://') ? u : 'https://' + u); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') ? x.href : ''; } catch { return ''; } };

function screen(...nodes) { main.replaceChildren(...nodes); scrollTo(0, 0); }

async function render() {
  clearInterval(ticker);
  S = await load();
  const [view, arg] = location.hash.slice(1).split('=');
  if (view === 'gate') { sessionStorage.setItem('target', decodeURIComponent(arg)); return gate(); }
  if (view === 'setup') return setup();
  if (view === 'task') return taskForm();
  if (view === 'log') return questPage(arg);
  if (S.active) return S.active.startedAt ? running() : timerPick();
  if (view === 'quests') return questList();
  if (view === 'verse') return verseGate();
  return home();
}
addEventListener('hashchange', render);

function stats() {
  return card(h('h2', { textContent: `Anti-doomscroll level ${level(S.xp)} ✨` }), xpBar(S.xp),
    h('p', { className: 'muted', textContent: `${S.xp} XP total · ${100 - S.xp % 100} to next level` }));
}
function breakButtons(noShortBreak) {
  const used = S.emergencyMonth === month();
  return row(
    !noShortBreak && S.breakBanked && btn('☕ Use my 5-minute break', async () => { await commit({ breakBanked: false, breakUntil: Date.now() + 5 * 60000 }); proceed(); }),
    h('button', { type: 'button', disabled: used, textContent: used ? 'Emergency break used this month' : `🚨 Emergency break (${S.settings.emergencyMinutes} min, 1 per month)`,
      onclick: async () => {
        if (!confirm('Use your one emergency break for this month?')) return;
        await commit({ emergencyMonth: month(), emergencyUntil: Date.now() + S.settings.emergencyMinutes * 60000 }); proceed();
      } }));
}
function proceed() {
  const url = target();
  if (url && /^https?:/.test(url)) location.href = url; else go('#home');
}

function gate() {
  const url = target();
  if (url && !blockedBy(S, url)) return proceed();
  const locked = videoLocked(S, url);
  screen(card(h('h1', { textContent: 'Perform a side quest to continue 🗡️' }),
      h('p', { className: 'muted', textContent: locked ? 'Only the videos saved on this quest can play right now.' : hostOf(url) + ' is locked.' }),
      row(btn(S.active ? 'Back to my quest' : 'Choose a side quest', () => go(S.active ? '#home' : '#quests'), 'primary'),
        !locked && btn('Not right now', () => go('#verse'))),
      !locked && row(btn('📝 I need this site for a task', () => go('#task')))),
    breakButtons(locked), stats());
}

function taskForm() {
  const url = target();
  const site = url && blockedBy(S, url);
  if (!site || videoLocked(S, url)) return proceed();
  const why = h('textarea', { placeholder: 'Why are you opening it? e.g. Post the new yarn drop', ariaLabel: 'Why are you opening this site?' });
  const minutes = h('input', { type: 'number', min: 1, max: 120, placeholder: 'min', ariaLabel: 'Minutes you think it will take' });
  screen(card(h('h1', { textContent: `What do you need on ${site}? 📝` }), why,
    row(h('span', { className: 'grow', textContent: 'How many minutes will it take? (up to 120)' }), minutes),
    row(btn('Start timer and open', async () => {
      const m = Math.min(120, Math.round(Number(minutes.value)));
      if (why.value.trim().length < 5 || !(m >= 1)) return alert('Say why you need it, and how many minutes.');
      await commit({ task: { site, reason: why.value.trim(), minutes: m, until: Date.now() + m * 60000 } }); proceed();
    }, 'primary'), btn('Never mind', () => go('#home')))));
}

function home() {
  screen(stats(), card(h('h1', { textContent: 'Ready for a side quest?' }),
    row(btn('Choose a side quest', () => go('#quests'), 'primary'))), breakButtons(),
    S.sites.length ? null : card(h('p', { textContent: 'Nothing is blocked yet.' }), btn('Add sites to block', () => go('#setup'))));
}

function addQuestForm() {
  const name = field('New quest, errand or task');
  const type = h('select', {}, h('option', { value: 'project', textContent: 'Project' }),
    h('option', { value: 'recurring', textContent: 'Recurring' }), h('option', { value: 'errand', textContent: 'One-time errand' }));
  return row(name, type, btn('Add', async () => {
    if (!name.value.trim()) return;
    await commit({ quests: [...S.quests, { id: uid(), name: name.value.trim(), type: type.value, xp: 0, progress: 0, log: [] }] });
    render();
  }));
}

function addTimerForm() {
  const name = field('Timer name'), url = field('Website, or app: its Shortcut name');
  return row(name, url, btn('Add timer', async () => {
    const text = url.value.trim(), u = validUrl(text);
    if (!text) return alert('Enter a website address, or the name of a Shortcut that opens the app.');
    const timer = u ? { url: u } : { url: '', shortcut: text };
    await commit({ timers: [...S.timers, { id: uid(), name: name.value.trim() || (u ? hostOf(u) : text), ...timer, steps: [] }] });
    render();
  }));
}

const openApp = name => { location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(name); };

// Opens each chosen timer that isn't already open.
async function openTimers() {
  const tabs = { ...S.active.tabs };
  for (const t of S.timers.filter(t => S.active.timerIds.includes(t.id))) {
    if (t.shortcut) { // an installed app: Apple's Shortcuts opens it
      if (!tabs[t.id]) { openApp(t.shortcut); tabs[t.id] = 'app'; }
      continue;
    }
    try { if (tabs[t.id]) { await api.tabs.get(tabs[t.id]); continue; } } catch {}
    tabs[t.id] = (await api.tabs.create({ url: t.url, active: false })).id;
  }
  await commit({ active: { ...S.active, tabs } });
}
async function pressStart(tabId, steps) {
  for (let i = 0; i < 20; i++) { // wait for the page to be ready
    try { const r = await api.tabs.sendMessage(tabId, { type: 'start', steps }); if (r) return r.ok; } catch {}
    await new Promise(r => setTimeout(r, 500));
  }
  return false;
}

function timerPick() {
  const q = S.quests.find(x => x.id === S.active.questId);
  if (!q) return commit({ active: null }).then(render);
  const status = h('p', { className: 'muted', textContent: Object.keys(S.active.tabs).length ? 'Timers are open. Log in if needed, then hit Start.' : '' });
  screen(card(h('h1', { textContent: 'Get your timers ready ⏱️' }), h('p', { textContent: 'Quest: ' + q.name }),
      S.timers.map(t => {
        const box = h('input', { type: 'checkbox', checked: S.active.timerIds.includes(t.id), onchange: () => {
          const ids = S.active.timerIds.filter(i => i !== t.id); if (box.checked) ids.push(t.id);
          commit({ active: { ...S.active, timerIds: ids } });
        } });
        return h('label', { className: 'row' }, box, t.name, t.shortcut ? ' (app)' : '');
      }),
      h('p', { className: 'muted', textContent: 'Missing a timer? Add it here:' }), addTimerForm(),
      row(btn('Open selected timers', async () => { await openTimers(); status.textContent = 'Timers are open. Log in if needed, then hit Start.'; }),
        btn('▶ Start', async e => {
          e.target.disabled = true; status.textContent = 'Starting your timers…';
          await openTimers();
          const chosen = S.timers.filter(t => S.active.timerIds.includes(t.id));
          const results = await Promise.all(chosen.map(async t => t.shortcut ? { name: t.name, app: true } : ({ name: t.name, ok: await pressStart(S.active.tabs[t.id], t.steps) })));
          await commit({ active: { ...S.active, startedAt: Date.now(), results } });
          render();
        }, 'primary')),
      status),
    row(btn('← Different quest', async () => { await commit({ active: null }); go('#quests'); })));
}

function running() {
  const q = S.quests.find(x => x.id === S.active.questId);
  if (!q) return commit({ active: null }).then(render);
  const clock = h('div', { className: 'clock' });
  const need = S.settings.minQuestMinutes * 60000;
  const note = h('textarea', { placeholder: 'Notes / review: what did you do? what is next?', value: S.active.note || '',
    oninput: () => commit({ active: { ...S.active, note: note.value } }) });
  const progress = h('input', { type: 'number', min: 0, max: 100, value: q.progress });
  const doneBtn = btn('✓ Done', async () => {
    const minutes = Math.floor((Date.now() - S.active.startedAt) / 60000);
    const gained = 10 + Math.min(minutes, 120);
    const quests = S.quests.map(x => x.id !== q.id ? x : {
      ...x, finished: x.type === 'errand',
      xp: x.type === 'project' ? x.xp + gained : x.xp,
      progress: x.type === 'project' ? Math.min(100, Math.max(0, Number(progress.value) || 0)) : x.progress,
      log: [{ date: new Date().toLocaleDateString(), minutes, note: note.value.trim() }, ...x.log]
    });
    await commit({ quests, xp: S.xp + gained, breakBanked: true, active: null });
    clearInterval(ticker);
    screen(card(h('h1', { textContent: 'Quest complete! 🎀' }),
        h('p', { textContent: `+${gained} anti-doomscroll XP` + (q.type === 'project' ? ` and +${gained} XP for ${q.name}` : '') }),
        h('p', { textContent: 'You earned a 5-minute break. Remember to stop any timers still running.' }),
        row(btn('Done for now', () => go('#home'), 'primary'))), breakButtons(), stats());
  }, 'primary');
  const tick = () => {
    const ms = Date.now() - S.active.startedAt;
    clock.textContent = `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
    doneBtn.disabled = ms < need;
    doneBtn.textContent = ms < need ? `✓ Done (unlocks in ${Math.ceil((need - ms) / 60000)} min)` : '✓ Done';
  };
  screen(card(h('h1', { textContent: q.name }), clock,
      (S.active.results || []).map(r => h('p', { className: 'muted', textContent: r.app ? `↗ ${r.name}: press start in the app` : r.ok ? `✓ ${r.name}: pressed start` : `! ${r.name}: couldn't press start, tap it yourself (or teach it in Settings)` })),
      (q.videos || []).map(v => row(btn('▶ ' + v.title, () => openVideo(v.id), 'grow'))),
      note, q.type === 'project' && row('Progress %', progress),
      row(doneBtn, btn('Abandon quest', async () => { if (confirm('Abandon with no XP or break?')) { await commit({ active: null }); go('#home'); } }))),
    breakButtons());
  tick(); ticker = setInterval(tick, 1000);
}

const openVideo = id => api.tabs.create({ url: 'https://www.youtube.com/watch?v=' + id });
const saveQuest = async (id, patch) => { await commit({ quests: S.quests.map(x => x.id === id ? { ...x, ...patch } : x) }); render(); };

function pictureCard(q) {
  const choose = async pic => {
    const learned = { ...S.learned };
    for (const w of words(q.name)) pic ? learned[w] = pic : delete learned[w];
    await commit({ learned });
    await saveQuest(q.id, { pic });
  };
  const own = field('Or type any emoji');
  return card(h('h2', { textContent: 'Card picture' }),
    h('p', { className: 'muted', textContent: 'Your pick is remembered for new quests with similar words.' }),
    h('div', { className: 'choices' }, [...Object.keys(ART), ...STICKERS.map(s => s[0])].map(name => {
      const b = btn('', () => choose(name), name === pictureFor(q, S.learned, SUITS[q.type].art) ? 'primary' : '');
      b.append(Object.hasOwn(ART, name) ? art(name) : name); b.ariaLabel = 'Use picture ' + name;
      return b;
    })),
    row(own, btn('Use it', () => own.value.trim() && choose([...new Intl.Segmenter().segment(own.value.trim())][0].segment)), btn('Pick for me', () => choose(''))));
}
function videoCard(q) {
  const videos = q.videos || [];
  const url = field('YouTube link'), title = field('Name, e.g. Granny square tutorial');
  return card(h('h2', { textContent: 'Videos allowed during this quest' }),
    videos.map(v => row(h('span', { className: 'grow', textContent: v.title }),
      !S.active && btn('✕', () => saveQuest(q.id, { videos: videos.filter(x => x.id !== v.id) })))),
    S.active ? h('p', { className: 'muted', textContent: 'Videos can only be changed when no quest is running, so choose them ahead of time.' })
      : [row(url), row(title, btn('Allow this video', () => {
        const id = videoId(url.value.trim());
        if (!id) return alert('Paste the link to one YouTube video.');
        saveQuest(q.id, { videos: [...videos.filter(x => x.id !== id), { id, title: title.value.trim() || 'Quest video ' + (videos.length + 1) }] });
      }, 'primary'))],
    h('p', { className: 'muted', textContent: 'While this quest runs, every other YouTube page and video is locked.' }));
}

function questPage(id) {
  const q = S.quests.find(x => x.id === id);
  if (!q) return go('#quests');
  const note = h('textarea', { placeholder: 'Add a note or data (sales, rows done, ideas…)' });
  const progress = h('input', { type: 'number', min: 0, max: 100, value: q.progress });
  screen(card(h('h1', { textContent: q.name }), h('p', { textContent: `Level ${level(q.xp)} · ${q.xp} XP · ${q.progress}% complete` }), xpBar(q.xp)),
    card(note, row('Progress %', progress, btn('Save', async () => {
      const log = note.value.trim() ? [{ date: new Date().toLocaleDateString(), minutes: 0, note: note.value.trim() }, ...q.log] : q.log;
      await commit({ quests: S.quests.map(x => x.id === id ? { ...x, log, progress: Math.min(100, Math.max(0, Number(progress.value) || 0)) } : x) });
      render();
    }, 'primary'))),
    pictureCard(q), videoCard(q),
    card(h('h2', { textContent: 'Review notes' }), q.log.length ? q.log.map(l => h('p', {},
      h('span', { className: 'muted', textContent: `${l.date}${l.minutes ? ' · ' + l.minutes + ' min' : ''}` }), h('br'), l.note || '(no note)')) : h('p', { className: 'muted', textContent: 'No entries yet.' })),
    btn('← Quests', () => go('#quests')));
}

const normalize = s => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
function verseGate() {
  const url = target();
  const site = url && blockedBy(S, url);
  if (!site) return proceed();
  if (!S.verses.length) return screen(card(h('p', { textContent: 'Add a verse in Settings first.' }), btn('Settings', () => go('#setup'))));
  const v = S.verses[Math.floor(Math.random() * S.verses.length)];
  const block = e => e.preventDefault();
  const unlock = btn(`Unlock for ${S.settings.verseMinutes} minutes`, async () => {
    await commit({ passes: { ...S.passes, [site]: Date.now() + S.settings.verseMinutes * 60000 } }); proceed();
  }, 'primary');
  unlock.disabled = true;
  const box = h('textarea', { placeholder: 'Type the verse here…', onpaste: block, ondrop: block, autocomplete: 'off', spellcheck: false });
  box.setAttribute('autocorrect', 'off');
  box.addEventListener('beforeinput', e => { if (/^insertFrom|insertReplacementText/.test(e.inputType)) e.preventDefault(); });
  box.oninput = () => unlock.disabled = normalize(box.value) !== normalize(v.text);
  screen(card(h('h1', { textContent: 'Pause and type this out 🕊️' }), h('p', { className: 'verse', textContent: v.text }),
    h('p', { className: 'muted', textContent: v.ref }), box, row(unlock, btn('I\'ll do a side quest instead', () => go('#quests')))));
}

function setup() {
  const site = field('Website to block, e.g. tiktok.com');
  const ref = field('Reference, e.g. Philippians 4:13'), text = h('textarea', { placeholder: 'Verse text' });
  const list = (items, label, remove, extra) => items.map((it, i) => row(h('span', { className: 'grow', textContent: label(it) }), extra?.(it), btn('✕', async () => { await remove(i); render(); })));
  const num = (key, title) => {
    const i = h('input', { type: 'number', min: 0, value: S.settings[key], onchange: () => commit({ settings: { ...S.settings, [key]: Math.max(0, Number(i.value) || 0) } }) });
    return row(h('span', { className: 'grow', textContent: title }), i);
  };
  const file = h('input', { type: 'file', accept: '.json', onchange: async () => {
    try {
      const d = JSON.parse(await file.files[0].text());
      if (![d.sites, d.quests, d.timers, d.verses].every(Array.isArray) || !d.timers.every(t => t.shortcut || validUrl(t.url))) throw 0;
      const patch = {}; for (const k of ['sites', 'quests', 'timers', 'verses', 'xp', 'settings', 'learned']) if (k in d) patch[k] = d[k];
      await commit(patch); render();
    } catch { alert("That doesn't look like a Side Quest Gate backup."); }
  } });
  screen(h('h1', { textContent: 'Settings' }),
    card(h('h2', { textContent: 'Blocked websites' }),
      list(S.sites, s => s, i => commit({ sites: S.sites.filter((_, j) => j !== i) })),
      row(site, btn('Block', async () => {
        const u = validUrl(site.value.trim()); if (!u) return alert('Enter a website address.');
        await commit({ sites: [...new Set([...S.sites, hostOf(u)])] }); render();
      }, 'primary'))),
    card(h('h2', { textContent: 'Bible verses' }),
      list(S.verses, v => `${v.ref}: ${v.text}`, i => commit({ verses: S.verses.filter((_, j) => j !== i) })),
      row(ref), text, row(btn('Add verse', async () => {
        if (!text.value.trim()) return;
        await commit({ verses: [...S.verses, { ref: ref.value.trim(), text: text.value.trim() }] }); render();
      }))),
    card(h('h2', { textContent: 'Timers' }),
      h('p', { className: 'muted', textContent: 'For an app: in Apple Shortcuts make a shortcut with one "Open App" action, and name it exactly as shown here, e.g. Open Pixeldoro.' }),
      list(S.timers, t => `${t.name}${t.shortcut ? ` (app, shortcut “${t.shortcut}”)` : t.steps.length ? ' (taught)' : ''}`, i => commit({ timers: S.timers.filter((_, j) => j !== i) }),
        t => t.shortcut ? btn('Test open', () => openApp(t.shortcut)) : btn('Teach start button', async () => { await commit({ teaching: { id: t.id, until: Date.now() + 10 * 60000, count: 0 } }); api.tabs.create({ url: t.url }); })),
      addTimerForm()),
    card(h('h2', { textContent: 'Rules' }), num('verseMinutes', 'Minutes unlocked after a verse'),
      num('emergencyMinutes', 'Emergency break length (minutes)'), num('minQuestMinutes', 'Minimum quest length before Done (minutes)')),
    card(h('h2', { textContent: 'Backup / move to another device' }),
      row(btn('Export', () => {
        const data = {}; for (const k of ['sites', 'quests', 'timers', 'verses', 'xp', 'settings', 'learned']) data[k] = S[k];
        h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })), download: 'sidequest-backup.json' }).click();
      }), file)));
}
render();
