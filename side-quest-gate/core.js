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
  xp: 0, learned: {}, breakBanked: false, breakUntil: 0, emergencyMonth: '', emergencyUntil: 0, passes: {},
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

const YOUTUBE = ['youtube.com', 'youtu.be', 'youtube-nocookie.com'];
const isYouTube = host => YOUTUBE.some(s => matches(host, s));
// The video id of a YouTube address, or '' for every other page (home, search, channels...).
function videoId(input) {
  try {
    const u = new URL(input.includes('://') ? input : 'https://' + input);
    const host = hostOf(u.href);
    if (!isYouTube(host)) return '';
    const parts = u.pathname.split('/');
    const id = host === 'youtu.be' ? parts[1] : u.pathname === '/watch' ? u.searchParams.get('v')
      : ['shorts', 'embed', 'live'].includes(parts[1]) ? parts[2] : '';
    return /^[\w-]{11}$/.test(id || '') ? id : '';
  } catch { return ''; }
}
// Videos attached to the quest that has been started, if any.
const questVideos = state => (state.active?.startedAt && state.quests.find(q => q.id === state.active.questId)?.videos) || [];
// True when this is YouTube and a started quest limits it to its own videos.
const videoLocked = (state, url) => questVideos(state).length > 0 && isYouTube(hostOf(url));

// Returns the blocked-list entry that currently applies to this URL, or null.
function blockedBy(state, url, now = Date.now()) {
  const host = hostOf(url);
  if (videoLocked(state, url)) { // verses and 5-minute breaks don't open other videos; the emergency break does
    if (questVideos(state).some(v => v.id === videoId(url)) || now < state.emergencyUntil) return null;
    return 'youtube.com';
  }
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
