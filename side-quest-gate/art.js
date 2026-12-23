// Card illustrations, drawn for this app. Fixed strings only: quest names never go through innerHTML.
const INK = '#5a2545';
const face = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="-13" cy="5" rx="5.5" ry="3.2" fill="#ff7fb0" opacity=".65"/><ellipse cx="13" cy="5" rx="5.5" ry="3.2" fill="#ff7fb0" opacity=".65"/>
  <ellipse cx="-8" cy="0" rx="3" ry="3.8" fill="${INK}"/><ellipse cx="8" cy="0" rx="3" ry="3.8" fill="${INK}"/>
  <circle cx="-7" cy="-1.5" r="1.2" fill="#fff"/><circle cx="9" cy="-1.5" r="1.2" fill="#fff"/>
  <path d="M-4 5q2 3.5 4 0q2 3.5 4 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></g>`;
const spark = (x, y, s = 1, c = '#fff') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-7Q1.2-1.2 7 0Q1.2 1.2 0 7Q-1.2 1.2-7 0Q-1.2-1.2 0-7Z" fill="${c}"/>`;
const heart = (x, y, s = 1, c = '#ff6fa5') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 5C-9-1-7-8-3-8q2 0 3 3 1-3 3-3c4 0 6 7-3 13Z" fill="${c}"/>`;
const g = (stroke, body) => `<g stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;

const ART = {
  yarn: g('#c2367a', `<path d="M70 72q14 14 24 4" fill="none"/><circle cx="48" cy="54" r="31" fill="#ff9ec4"/>
    <path fill="none" stroke="#ffd3e4" d="M22 42q26-16 52 2M19 54q10-6 18-6M59 30q14 12 17 30M24 72q22 16 46 2M34 27q-9 6-12 14"/>
    <path fill="none" stroke="#d99a1e" stroke-width="5" d="M68 36 89 12q6-4 5 3"/>`) + face(48, 56),
  milk: g('#5b86c4', `<path d="M27 40 38 24h26l9 16v44q0 5-5 5H32q-5 0-5-5Z" fill="#fff"/><path d="M38 24V13h26v11" fill="#cfe4ff"/>
    <path d="M27 40h46M38 24l10 16" fill="none"/><path d="M28 66q11-7 22 0t22 0v18q0 4-4 4H32q-4 0-4-4Z" fill="#bfdcff" stroke="none"/>
    <path d="M73 74q18 4 12 14t-18 3" fill="none" stroke="#ff7fb0"/>`) + face(50, 54),
  koi: `<circle cx="50" cy="52" r="40" fill="#bfe8ee"/><g fill="none" stroke="#fff" stroke-width="2" opacity=".8"><path d="M17 64q13 9 27 2M57 22q14 1 21 12M62 82q11-3 16-11"/></g>` +
    g('#c75b45', `<path d="M30 63Q8 62 11 86q13 2 17-7 4 9 17 7-2-17-15-23Z" fill="#ffc2b0"/><path d="M26 66C16 40 42 18 70 24q15 14 5 32-15 24-49 10Z" fill="#fff"/>
    <path d="M42 30q15-11 26-5 2 12-12 17-13 1-14-12ZM31 52q9-7 16 2-1 11-12 12-6-5-4-14Z" fill="#ff8a5c" stroke="none"/>
    <path d="M53 66q4 16 17 13 0-11-7-18Z" fill="#ffc2b0"/>`) + face(61, 40, .85) +
    g('#d6609a', `<g fill="#ffc4dc"><circle cx="22" cy="21" r="7"/><circle cx="31" cy="27" r="7"/><circle cx="27" cy="37" r="7"/><circle cx="16" cy="37" r="7"/><circle cx="13" cy="27" r="7"/></g>`) + `<circle cx="22" cy="30" r="5" fill="#ffe27a"/>`,
  dove: heart(78, 24, 1.1) + g('#7c86c9', `<path d="M13 58 5 40q13-1 22 10Z" fill="#eef0ff"/><path d="M18 55q8-18 32-12 2-22 22-22 17 3 15 22 1 30-33 33-29 0-36-21Z" fill="#fff"/>
    <path d="M30 55q-2-31 23-43-2 9 3 11-5 4-2 9-6 3-3 9-5 12-21 14Z" fill="#e3e7ff"/>`) + face(69, 39, .75) +
    `<path d="M84 46l10 4-10 3Z" fill="#ffb648"/><g stroke="#4f9466" stroke-width="2" fill="#a8ddb0"><path d="M91 52q-6 20-27 32" fill="none"/><ellipse cx="90" cy="65" rx="7" ry="3.5" transform="rotate(35 90 65)"/><ellipse cx="73" cy="70" rx="7" ry="3.5" transform="rotate(20 73 70)"/><ellipse cx="78" cy="83" rx="7" ry="3.5" transform="rotate(10 78 83)"/></g>`,
  stall: g('#b0447a', `<path d="M20 36h60v52H20Z" fill="#fff6e8"/><path d="M14 36 24 13h52l10 23Z" fill="#fff"/>
    <path d="M24 13 14 36h14l5-23ZM43 13l-2 23h18l-2-23ZM67 13l5 23h14L76 13Z" fill="#ff8fbd"/>
    <path d="M14 36q7 13 14 0 7 13 15 0 7 13 15 0 7 13 14 0 7 13 14 0Z" fill="#ffc2d9"/><path d="M14 74h72v10H14Z" fill="#e9b27c"/>`) + face(50, 60) + heart(30, 67, .8) + heart(70, 67, .8),
  slime: g('#4f9a86', `<path d="M25 32h50q6 6 6 16v30q0 12-13 12H32q-13 0-13-12V48q0-10 6-16Z" fill="#e9fbff"/>
    <path d="M20 52q9-8 15 0t15 0 15 0 15 0v26q0 11-12 11H32q-12 0-12-11Z" fill="#a6ecd0" stroke="none"/>
    <path d="M22 17h56v15H22Z" fill="#ffc2d9" stroke="#c2367a"/><path d="M30 32q-2 16 5 16t4-16Z" fill="#a6ecd0"/>`) + face(50, 68) + spark(68, 45, 1.1) + spark(30, 80, .7),
  needles: g('#9a6b3f', `<path d="M14 12 66 66M86 12 34 66" fill="none" stroke-width="5"/><circle cx="13" cy="11" r="6" fill="#ffd36e"/><circle cx="87" cy="11" r="6" fill="#ffd36e"/>`) +
    g('#7a55b8', `<path d="M24 46h52v34q-6 8-13 0-6 8-13 0-7 8-13 0-7 8-13 0Z" fill="#d9c8ff"/><path fill="none" stroke="#fff" d="M30 52l4 5 4-5M46 52l4 5 4-5M62 52l4 5 4-5"/>`) + face(50, 66),
  tidy: g('#b9772f', `<path d="M30 46V22q9-8 18 0v24M52 46V30q9-8 18 0v16" fill="#bfe3ff" stroke="#5b86c4"/><path d="M15 44h70l-6 40q-1 6-8 6H29q-7 0-8-6Z" fill="#ffd9a8"/><path d="M11 37h78v11H11Z" fill="#ffe8c4"/>`) +
    face(50, 66) + spark(82, 20, 1.3, '#ffd34d') + spark(17, 24, .9, '#ffd34d'),
  berry: g('#c2367a', `<path d="M50 90C28 80 12 58 17 40c5-16 23-14 33-8 10-6 28-8 33 8 5 18-11 40-33 50Z" fill="#ff8fb5"/>
    <path d="M50 33c-6-2-16 0-20-7 9-3 14-1 17 2-1-8 0-13 3-17 3 4 4 9 3 17 3-3 8-5 17-2-4 7-14 5-20 7Z" fill="#a8ddb0" stroke="#4f9466"/>`) +
    `<g fill="#fff3b0"><circle cx="30" cy="47" r="1.6"/><circle cx="70" cy="47" r="1.6"/><circle cx="37" cy="72" r="1.6"/><circle cx="63" cy="72" r="1.6"/><circle cx="50" cy="80" r="1.6"/></g>` + face(50, 56),
  bloom: g('#8a6fd1', `<g fill="#d9c8ff"><circle cx="50" cy="23" r="19"/><circle cx="76" cy="42" r="19"/><circle cx="66" cy="73" r="19"/><circle cx="34" cy="73" r="19"/><circle cx="24" cy="42" r="19"/></g><circle cx="50" cy="51" r="25" fill="#fff1b8"/>`) + face(50, 50),
  star: g('#d99a1e', `<path d="M50 8l12 25 28 4-20 20 5 29-25-14-25 14 5-29-20-20 28-4Z" fill="#ffe08a"/>`) + face(50, 50),
  bow: g('#c2367a', `<g fill="#ff8fbd"><path d="M46 46C30 22 10 24 12 46s20 26 34 6Z"/><path d="M54 46c16-24 36-22 34 0s-20 26-34 6Z"/><path d="M45 55 32 82l10-3 5 9 7-31Z"/><path d="M55 55l13 27-10-3-5 9-7-31Z"/><circle cx="50" cy="49" r="11"/></g>`) + face(50, 47, .5)
};
// ---------- choosing a picture ----------
// Drawn pictures first, then the sticker library. The first match wins.
const PICTURES = [[/milk yarn/i, 'milk'], [/fiber|fibre|knit|weav/i, 'needles'], [/crochet|yarn|amigurumi/i, 'yarn'], [/\bkoi\b|fish/i, 'koi'],
  [/devotion|bible|pray|church|worship/i, 'dove'], [/vend|market|booth/i, 'stall'], [/slime/i, 'slime'], [/konmari|tidy|declutter|organi[sz]/i, 'tidy']];
// sticker, then the word beginnings that call for it
const STICKERS = [['🏃', 'run|jog|sprint|marathon'], ['🚶', 'walk|steps'], ['🏋️', 'gym|workout|lift|exercise|strength'], ['🧘', 'yoga|stretch|meditat|pilates'],
  ['🚴', 'bike|biking|cycl'], ['🏊', 'swim|pool'], ['💃', 'dance|dancing'], ['🧺', 'laundry|wash clothes|fold'], ['🍽️', 'dish'], ['🧹', 'clean|sweep|vacuum|mop|chore'],
  ['🗑️', 'trash|garbage|recycl'], ['🛏️', 'bed|sleep|nap'], ['🛁', 'bath|shower'], ['🪥', 'teeth|floss'], ['🧴', 'skincare|lotion|sunscreen'], ['💊', 'medicine|meds|vitamin|pill'],
  ['💧', 'water|hydrat'], ['🪴', 'plant|garden'], ['🛒', 'grocer|errand'], ['🍳', 'cook|breakfast|lunch|dinner|meal'], ['🧁', 'bake|baking|cake|cookie|dessert'], ['☕', 'coffee|tea|matcha'],
  ['🐶', 'dog|puppy'], ['🐱', 'cat|kitten|litter'], ['📦', 'ship|package|parcel|order|mail'], ['📧', 'email|inbox'], ['📞', 'call|phone'], ['📱', 'post|instagram|tiktok|social|content'],
  ['📸', 'photo|picture|camera'], ['🎬', 'video|film|edit|reel'], ['💻', 'code|website|computer|app'], ['💰', 'budget|money|bill|tax|bank|invoice|sales'], ['📚', 'read|book|study|homework|learn'],
  ['✍️', 'write|writing|journal|blog|essay'], ['🎨', 'art|draw|paint|design|sketch'], ['🧵', 'sew|embroid|stitch|thread'], ['🎵', 'music|song|practice piano|sing'], ['🎹', 'piano|keyboard'], ['🎸', 'guitar|ukulele'],
  ['🚗', 'car|drive|gas'], ['🩺', 'doctor|dentist|appointment|clinic'], ['💅', 'nail|manicure'], ['💇', 'hair'], ['🎁', 'gift|present|birthday'], ['✈️', 'travel|trip|flight|pack'], ['🗓️', 'plan|schedule|calendar'], ['👩‍🏫', 'class|teach|lesson']];
const STOP = new Set(['the', 'and', 'for', 'with', 'you', 'your', 'some', 'new', 'from', 'out', 'business', 'tracker', 'project', 'daily']);
const words = name => (name.toLowerCase().match(/\p{L}{3,}/gu) || []).filter(w => !STOP.has(w));
// Your own choice for this card wins, then what was learned from your other choices.
function pictureFor(q, learned, fallback) {
  if (q.pic) return q.pic;
  const known = words(q.name).map(w => learned[w]).filter(Boolean);
  if (known.length) return known[0];
  const drawn = PICTURES.find(([re]) => re.test(q.name));
  if (drawn) return drawn[1];
  const sticker = STICKERS.find(([, keys]) => new RegExp(`\\b(${keys})`, 'i').test(q.name));
  return sticker ? sticker[0] : fallback;
}
