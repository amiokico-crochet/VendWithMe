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

function art(name) {
  const el = h('div', { className: 'art' });
  if (Object.hasOwn(ART, name)) el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[name]}</svg>`;
  else el.append(h('span', { className: 'sticker', textContent: name }));
  return el;
}

const cardBack = () => h('div', { className: 'pcard back' }, h('div', { className: 'frame' },
  h('div', { className: 'medal' }, art('bow')), h('span', { textContent: 'side quest' })));
function cardFace(q) {
  const s = SUITS[q.type];
  const scene = art(pictureFor(q, S.learned, s.art));
  scene.className = 'art scene';
  return h('div', { className: `pcard front ${q.type}` }, h('div', { className: 'frame' },
    h('span', { className: 'suit', textContent: `♥ ${s.label} ♥` }), scene, h('strong', { textContent: q.name }),
    h('span', { className: 'meta', textContent: q.type === 'project' ? `Lv ${level(q.xp)} · ${q.progress}%` : '✿ ✿ ✿' })));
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
        btn('Edit', () => go('#log=' + q.id)),
        btn('✕', async () => { if (confirm(`Delete "${q.name}" and its notes?`)) { await commit({ quests: S.quests.filter(x => x.id !== q.id) }); render(); } })))))] : null;
  });

  screen(h('h1', { className: 'center', textContent: 'Pick your side quest 🎀' }), table, actions, hint,
    card(h('h2', { textContent: 'Add a card' }), addQuestForm()),
    h('details', {}, h('summary', { textContent: 'See all my cards' }), groups.flat().filter(Boolean)));
  show();
}
