// The side quest deck: cute cards you can shuffle and draw.
// Uses the helpers in app.js (h, btn, row, card, screen, ...), so it only runs when called from there.
let deck = [];   // quest ids, top of the deck first
let drawn = null; // id of the face-up card
let shuffling = false;

const SUITS = {
  project: { title: 'Projects', label: 'Project', art: 'berry' },
  recurring: { title: 'Recurring', label: 'Recurring', art: 'bloom' },
  errand: { title: 'Errands & tasks', label: 'Errand', art: 'star' }
};

// Hand-drawn SVG friends. These strings are fixed; quest names never go through innerHTML.
const face = y => `<circle cx="38" cy="${y}" r="3.2" fill="#4a2238"/><circle cx="62" cy="${y}" r="3.2" fill="#4a2238"/>
  <path d="M45 ${y + 5}q5 6 10 0" fill="none" stroke="#4a2238" stroke-width="2.5" stroke-linecap="round"/>
  <ellipse cx="30" cy="${y + 7}" rx="6" ry="3.5" fill="#ff8fbd" opacity=".75"/><ellipse cx="70" cy="${y + 7}" rx="6" ry="3.5" fill="#ff8fbd" opacity=".75"/>`;
const ART = {
  berry: `<path d="M50 90C28 80 12 58 17 40c5-16 23-14 33-8 10-6 28-8 33 8 5 18-11 40-33 50Z" fill="#ff9dbb" stroke="#d6337a" stroke-width="3"/>
    <path d="M50 33c-6-2-16 0-20-7 9-3 14-1 17 2-1-8 0-13 3-17 3 4 4 9 3 17 3-3 8-5 17-2-4 7-14 5-20 7Z" fill="#a8ddb0" stroke="#5a9b6c" stroke-width="2.5" stroke-linejoin="round"/>${face(52)}`,
  bloom: `<g fill="#d9c8ff" stroke="#8a6fd1" stroke-width="3"><circle cx="50" cy="23" r="19"/><circle cx="76" cy="42" r="19"/><circle cx="66" cy="73" r="19"/><circle cx="34" cy="73" r="19"/><circle cx="24" cy="42" r="19"/></g>
    <circle cx="50" cy="51" r="27" fill="#fff1b8"/>${face(47)}`,
  star: `<path d="M50 8l12 25 28 4-20 20 5 29-25-14-25 14 5-29-20-20 28-4Z" fill="#ffe08a" stroke="#d99a1e" stroke-width="4" stroke-linejoin="round"/>${face(48)}`,
  bow: `<g fill="#ff9dbb" stroke="#d6337a" stroke-width="3" stroke-linejoin="round"><path d="M46 46C30 22 10 24 12 46s20 26 34 6Z"/><path d="M54 46c16-24 36-22 34 0s-20 26-34 6Z"/><path d="M45 55 32 82l10-3 5 9 7-31Z"/><path d="M55 55l13 27-10-3-5 9-7-31Z"/><circle cx="50" cy="49" r="10"/></g>`
};
function art(name) {
  const el = h('div', { className: 'art' });
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[name]}</svg>`;
  return el;
}

const cardBack = () => h('div', { className: 'pcard back' }, h('div', { className: 'frame' }, art('bow'), h('span', { textContent: 'side quest' })));
function cardFace(q) {
  const s = SUITS[q.type];
  return h('div', { className: `pcard front ${q.type}` }, h('div', { className: 'frame' },
    h('span', { className: 'suit', textContent: s.label }), art(s.art), h('strong', { textContent: q.name }),
    h('span', { className: 'meta', textContent: q.type === 'project' ? `♡ Lv ${level(q.xp)} · ${q.progress}%` : '♡ ♡ ♡' })));
}

function shuffleIds(ids) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Keeps the current order, drops deleted or finished quests, slips new ones in on top.
function syncDeck(quests) {
  const ids = quests.filter(q => !q.finished).map(q => q.id);
  if (!deck.length) deck = shuffleIds(ids);
  else deck = [...ids.filter(id => !deck.includes(id)), ...deck.filter(id => ids.includes(id))];
  if (!ids.includes(drawn)) drawn = null;
}

async function acceptQuest(id) {
  drawn = null;
  await commit({ active: { questId: id, timerIds: S.active?.timerIds || [], tabs: {}, startedAt: 0 } });
  go('#home');
}

function questList() {
  syncDeck(S.quests);
  const byId = id => S.quests.find(q => q.id === id);
  const table = h('div', { className: 'table' });
  const actions = h('div', { className: 'row center' });
  const hint = h('p', { className: 'muted center', ariaLive: 'polite' });

  function show() {
    const pile = h('button', { type: 'button', className: 'pile', ariaLabel: 'Draw a card', disabled: !deck.length, onclick: draw },
      Array.from({ length: Math.max(1, Math.min(deck.length, 6)) }, cardBack));
    if (!deck.length) pile.classList.add('empty');
    table.replaceChildren(drawn ? h('div', { className: 'reveal' }, cardFace(byId(drawn))) : pile);
    actions.replaceChildren(...(drawn
      ? [btn('Accept quest ♡', () => acceptQuest(drawn), 'primary'), btn('Draw another', nextCard), btn('Put it back', () => { drawn = null; show(); })]
      : [btn('🔀 Shuffle', shuffle), btn('✨ Draw a card', draw, 'primary')]));
    actions.querySelectorAll('button').forEach(b => b.disabled = !deck.length);
    hint.textContent = !deck.length ? 'Your deck is empty. Add a quest below.'
      : drawn ? `You drew: ${byId(drawn).name}` : `${deck.length} card${deck.length === 1 ? '' : 's'} in your deck. Shuffle, then tap it to draw.`;
  }
  function draw() { if (shuffling || !deck.length) return; drawn = deck[0]; show(); }
  function nextCard() { deck.push(deck.shift()); drawn = deck[0]; show(); }
  function shuffle() {
    if (shuffling) return;
    shuffling = true;
    deck = shuffleIds(deck);
    table.firstChild.classList.add('shuffling');
    hint.textContent = 'Shuffling…';
    setTimeout(() => { shuffling = false; if (table.isConnected) show(); }, 900);
  }

  const groups = Object.entries(SUITS).map(([type, s]) => {
    const list = S.quests.filter(q => q.type === type && !q.finished);
    return list.length ? [h('h2', { textContent: s.title }), h('div', { className: 'spread' }, list.map(q => h('div', { className: 'slot' },
      h('button', { type: 'button', className: 'pick', ariaLabel: `Choose ${q.name}`, onclick: () => acceptQuest(q.id) }, cardFace(q)),
      h('div', { className: 'row center' },
        type === 'project' && btn('Notes', () => go('#log=' + q.id)),
        btn('✕', async () => { if (confirm(`Delete "${q.name}" and its notes?`)) { await commit({ quests: S.quests.filter(x => x.id !== q.id) }); render(); } })))))] : null;
  });

  screen(h('h1', { className: 'center', textContent: 'Pick your side quest 🎀' }), table, actions, hint,
    card(h('h2', { textContent: 'Add a card' }), addQuestForm()),
    h('details', {}, h('summary', { textContent: 'See all my cards' }), groups.flat().filter(Boolean)));
  show();
}
