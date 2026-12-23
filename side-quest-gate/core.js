// Shared by the blocker (content.js) and the app (app.js).
const api = globalThis.browser ?? globalThis.chrome;

const DEFAULTS = {
  sites: [],
  timers: [
    { id: 'pixeldoro', name: 'Pixeldoro', url: 'https://pixeldoro.io', steps: [] },
    { id: 'lofitown', name: 'lofi.town', url: 'https://lofi.town', steps: [] },
    { id: 'focumon', name: 'Focumon', url: 'https://focumon.com', steps: [] }
  ],
  quests: ['Amioki crochet & shop', 'Amioki Milk Yarn', 'The Blossoming Koi', 'Devotional: Peace I Leave With You',
    'VendWithMe', 'Slime business', 'Fiber arts classes', 'KonMari tracker']
    .map((name, i) => ({ id: 'p' + i, name, type: 'project', xp: 0, progress: 0, log: [] })),
  verses: [{ ref: 'Psalm 46:10 (KJV)', text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.' }],
  xp: 0, breakBanked: false, breakUntil: 0, emergencyMonth: '', emergencyUntil: 0, passes: {},
  active: null, teaching: null,
  settings: { verseMinutes: 10, emergencyMinutes: 15, minQuestMinutes: 5 }
};

async function load() {
  const s = await api.storage.local.get(null);
  return { ...structuredClone(DEFAULTS), ...s };
}
const save = patch => api.storage.local.set(patch);

function hostOf(input) {
  try { return new URL(input.includes('://') ? input : 'https://' + input).hostname.toLowerCase().replace(/^www\./, ''); }
  catch { return ''; }
}
const matches = (host, site) => host === site || host.endsWith('.' + site);

// Returns the blocked-list entry that currently applies to this URL, or null.
function blockedBy(state, url, now = Date.now()) {
  const host = hostOf(url);
  const site = state.sites.find(s => matches(host, s));
  if (!site) return null;
  if (state.timers.some(t => matches(host, hostOf(t.url)))) return null; // timer sites stay open
  if (now < state.breakUntil || now < state.emergencyUntil || now < (state.passes[site] || 0)) return null;
  return site;
}
function accessEnds(state, url) {
  const host = hostOf(url);
  const site = state.sites.find(s => matches(host, s));
  return site ? Math.max(state.breakUntil, state.emergencyUntil, state.passes[site] || 0) : 0;
}
