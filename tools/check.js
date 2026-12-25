// Checks the game files: every recipe has its pictures, every line has a recording,
// and everything the page loads is on the "works without internet" list.
// Run with: node tools/check.js   (GitHub runs it on every push)
const fs = require('fs');
const path = require('path');
process.chdir(path.join(__dirname, '..'));

global.window = {};
['js/art.js', 'js/recipes.js', 'js/lines.js', 'js/store.js', 'assets/voice/index.js'].forEach(f => require(path.resolve(f)));
const { V, VESSEL } = window.ART;
let bad = 0;
const fail = (...a) => { console.error(...a); bad++; };

// recipes
const TYPES = ['add', 'rub', 'chop', 'cook', 'bake', 'eat', 'rinse', 'peel', 'grate', 'drain', 'coat', 'rise', 'soak', 'rest', 'cool', 'cut'];
const CUTS = ['half', 'triangles', 'wedges', 'squares', 'nine', 'slices'];
const need = (id, where) => { if (!V[id]) fail('Missing picture', id, 'in', where); };
for (const r of window.RECIPES) {
  if (!window.STORE.CATS.some(c => c[0] === r.cat)) fail('Unknown cookbook section', r.cat, 'in', r.id);
  if (r.art) need(r.art, r.id);
  for (const s of r.steps) {
    if (s.on && !VESSEL[s.on]) fail('Missing vessel', s.on, 'in', r.id);
    const items = (s.items || []).map(it => (typeof it === 'string' ? { v: it } : it));
    for (const it of items) { need(it.v, r.id); if (it.as) need(it.as, r.id); if (it.out) need(it.out, r.id); }
    for (const o of [...(s.out || []), ...(s.put || []), ...(s.over || [])]) need(o.v, r.id);
    for (const d of s.dips || []) need(d, r.id);
    if (s.tool) need(s.tool, r.id);
    if (s.t === 'coat') need(s.v, r.id);
    if (!TYPES.includes(s.t)) fail('Unknown step', s.t, 'in', r.id);
    if (s.t === 'cut' && !CUTS.includes(s.cut)) fail('Unknown cut', s.cut, 'in', r.id);
    if (s.t === 'add' && items.length > 6) fail('More than 6 ingredients in one step of', r.id, '(they do not fit on the tray)');
    if (s.t !== 'eat' && !s.say) fail('A step without a line for the chef in', r.id);
    for (const k in s.turn || {}) need(s.turn[k], r.id);
    const choices = items.filter(it => it.opt).length;
    if (s.pick && s.pick >= choices) fail('Step in', r.id, 'asks to pick', s.pick, 'but offers only', choices, 'choices');
    if (!s.pick && choices) fail('Step in', r.id, 'has choices but no pick: N');
  }
}

// the vegetarian and vegan sections must stay what they say (checks the picture ids and the names the chef reads)
const NOT_VEGETARIAN = /beef|steak|pork|bacon|ham\b|hamBits|sausage|andouille|meat|patty\b|nugget|chicken|shrimp|salmon|fish|teriyaki|parm/i; // parmesan is made with rennet
const NOT_VEGAN = /(?<!v)egg|milk|butter|cheese|cream|yogurt|whip|mozz|ricotta|feta|flan|scoop|honey|chocolate|mayo/i;
const PLANTS = /eggplant|coconut milk|peanut butter/gi;
for (const r of window.RECIPES) if (r.cat === 'Vegetarian' || r.cat === 'Vegan') for (const s of r.steps) {
  const ids = [...(s.items || []), ...(s.put || []), ...(s.out || []), ...(s.over || []), ...(s.dips || []), s.v]
    .flatMap(it => (it && typeof it === 'object' ? [it.v, it.as, it.out] : [it])).filter(Boolean);
  for (const id of ids) {
    const words = `${id === 'vegPatty' ? '' : id} ${V[id] && V[id].n || ''}`.replace(PLANTS, '');
    if (NOT_VEGETARIAN.test(words) || (r.cat === 'Vegan' && NOT_VEGAN.test(words))) fail(`"${id}" does not belong in the ${r.cat} dish`, r.id);
  }
}

const suspects = [];
// every step must have the food it needs, with the extra (big) steps and without them
for (const r of window.RECIPES) for (const extra of [true, false]) {
  const steps = r.steps.filter(s => extra || !s.big), mode = extra ? '' : '(extra steps off)';
  let food = false, prep = false; // prep: washed / chopped / dipped food that goes back to the tray
  steps.forEach((s, i) => {
    const starts = s.put || ['chop', 'peel', 'rinse', 'grate', 'coat'].includes(s.t) || (s.t === 'add' && !s.keep);
    if (!starts && (!food || prep)) fail('Step', i + 1, `"${s.say || s.t}"`, 'of', r.id, 'has no food to work with', mode);
    // a step with its own food (put) throws away what was there: the finished dish must not get lost
    if (s.put && i && ['cook', 'bake', 'rub'].includes(steps[i - 1].t) && steps[i - 1].on !== 'bowl') {
      const next = steps.slice(i + 1).find(x => !['drain', 'cut', 'cool', 'rise', 'soak', 'rest', 'rub', 'bake'].includes(x.t));
      if (next.t === 'eat' || next.keep) suspects.push(`${r.id}: "${s.say}"`);
    }
    if (s.t === 'rub' && !s.keep && !s.out) fail('Step', i + 1, 'of', r.id, 'makes the food disappear');
    food = true;
    prep = ['chop', 'peel', 'rinse', 'grate', 'coat'].includes(s.t);
  });
  if (steps[steps.length - 1].t !== 'eat') fail(r.id, 'does not end with eating', mode);
  if (steps.length > 11) fail(r.id, 'has too many steps', mode);
}

for (const x of new Set(suspects)) fail('This step throws away the food cooked before it:', x);

// voice
const lines = window.LINES.all(window.RECIPES, V, window.STORE.FRIENDS, window.STORE.CATS);
for (const l of lines) {
  const f = window.VOICE[l];
  if (!f) console.warn('No recording yet (the phone voice will read it): ' + l);
  else if (!fs.existsSync('assets/voice/' + f)) fail('Recording file missing for: ' + l);
}
if (!window.VOICE_V) fail('assets/voice/index.js has no VOICE_V stamp: run tools/make-voice.py again');

// playing without internet: sw.js must list every file the page loads
const sw = fs.readFileSync('sw.js', 'utf8');
const listed = JSON.parse(sw.slice(sw.indexOf('['), sw.indexOf('];') + 1).replace(/'/g, '"').replace(/,\s*\]/, ']'));
const html = fs.readFileSync('index.html', 'utf8');
const loaded = [...html.matchAll(/(?:src|href)="([^":]+\.(?:js|css|svg|png|webmanifest))"/g)].map(m => m[1]);
for (const f of loaded) if (!listed.includes(f)) fail('index.html loads', f, 'but sw.js does not list it (the game would break without internet)');
for (const f of listed) if (f !== './' && !fs.existsSync(f)) fail('sw.js lists a file that does not exist:', f);

console.log(`${window.RECIPES.length} recipes, ${lines.length} voice lines, ${window.STORE.FRIENDS.length} friends and ${listed.length} offline files checked`);
process.exit(bad ? 1 : 0);
