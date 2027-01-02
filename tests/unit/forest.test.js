import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../../src/forest/engine.js';
import * as D from '../../src/data/forest.js';
import { PLANTS, plantById } from '../../src/data/plants.js';
import { OTHERS, otherKey } from '../../src/data/others.js';
import { stampsOf } from '../../src/data/seasons.js';
import { ANIMALS_ART } from '../../src/art/animals.js';
import { LANGS } from '../../src/i18n.js';
import { play, longestWait } from '../../src/forest/bots.js';
const { FAMILY, ANIMALS, BOOK, GUESTS, CHAPTERS, animalById } = D;

// A forest with every chapter open, on a day of your choice.
const fresh = (day = '2027-01-10') => { const f = E.newForest(day); f.chapter = CHAPTERS.length; f.bag = {}; return f; };
// put(f, 'pitanga', x, y) = a grown tree, without needing a seed
const put = (f, p, x, y, k = 'c') => { E.addSeed(f, p, k); const r = E.plant(f, p, k, x, y); assert.ok(r, `${p} at ${x},${y}`); r.tree.grown = true; r.tree.d = f.day - 5; E.update(f); return r.tree; };
const lives = (f, a) => f.homes.filter(h => h.a === a).length;
const giantAt = (f, p, x, y, k = 'c') => { for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) put(f, p, x + i, y + j, k); return E.makeGiant(f, x, y).tree; };
const nights = (f, n) => { let r; for (let i = 0; i < n; i++) r = E.newDay(f, undefined, () => 0.3); return r; };

test('lists fit together: families, how common, chapters, texts and pictures', () => {
  for (const p of PLANTS) { assert.ok(FAMILY[p.id] && D.FREQ[p.id], p.id); assert.ok(p.months.flower && p.months.fruit && stampsOf(p.id)[0] === 'le', p.id + ' months'); }
  assert.equal(Object.keys(FAMILY).length, PLANTS.length);
  assert.deepEqual(BOOK.slice().sort(), ANIMALS.map(a => a.id).sort(), 'every animal is in exactly one chapter');
  for (const l of Object.values(LANGS)) {
    for (const a of [...BOOK, ...GUESTS.map(g => g.id)]) for (const k of ['', '_w']) assert.ok(l[`fa_${a}${k}`], a + k);
    for (const a of ANIMALS) assert.ok(l['fo_g_' + Object.keys(a.gift)[0]]);
    for (const w of [...D.WEEK_WALK, ...D.WEEK_FOREST]) assert.ok(l['wi_' + w.id], w.id);
    for (const d of Object.keys(D.LETTERS)) assert.ok(l['le_' + d]); for (const o of D.DECOR) assert.ok(l['de_' + o.id]);
  }
  assert.deepEqual(Object.keys(LANGS.en).sort(), Object.keys(LANGS.pt).sort());
  for (const a of [...ANIMALS, ...GUESTS]) assert.ok(ANIMALS_ART[a.id], 'picture of ' + a.id);
  const trees = JSON.parse(fs.readFileSync('art/trees/manifest.json')); for (const p of PLANTS) for (const s of ['broto', 'florida', 'ancestral']) assert.ok(fs.existsSync(`art/trees/${trees[`${p.id}-${s}`]}.webp`), p.id + s);
  assert.ok(OTHERS.every(o => o.group === 'native' || o.from));
});
test('planting uses a seed, needs free soil, and grows the next day', () => {
  const f = fresh(); E.addSeed(f, 'pitanga', 'c', 2);
  assert.ok(E.plant(f, 'pitanga', 'c', 0, 0));
  assert.equal(E.plant(f, 'pitanga', 'c', 0, 0), null, 'tile is taken'); assert.equal(E.plant(f, 'pitanga', 'c', 9, 0), null, 'land is closed');
  assert.equal(f.bag['pitanga:c'], 1); assert.equal(E.life(f), 0); nights(f, 1); assert.equal(E.life(f), 1);
});
test('strong seeds grow at once, twin seeds count as fruit and flower', () => {
  const f = fresh(); E.addSeed(f, 'pitanga', 's'); assert.equal(E.plant(f, 'pitanga', 's', 0, 0).tree.grown, true);
  put(f, 'jabuticaba', 1, 0, 't'); assert.equal(lives(f, 'sabia'), 0); put(f, 'quaresmeira', 2, 0, 't'); assert.equal(lives(f, 'sabia'), 1);
});
test('an Ancestral seed fills 3 tiles at once, and digging it up gives it back', () => {
  const f = fresh(); E.addSeed(f, 'paineira', 'a'); const r = E.plant(f, 'paineira', 'a', 0, 0);
  assert.ok(r.tree.big && r.tree.grown && E.cellsOf(r.tree).length === 3 && E.isFruit(r.tree) && E.isFlower(r.tree));
  E.digUp(f, r.tree.id); assert.deepEqual(f.bag, { 'paineira:a': 1 }); assert.equal(f.trees.length, 0);
});
test('animals try a tree first, stay after enough nights, and only then count', () => {
  const f = fresh(); put(f, 'pitanga', 0, 0); E.DIRS.forEach(([x, y], i) => put(f, i % 2 ? 'aroeira' : 'pitanga', x, y));
  const g = f.homes.find(h => h.a === 'gamba'); assert.ok(g && !E.isHome(g)); assert.ok(!f.seen.includes('gamba'));
  const r = nights(f, 3); assert.ok(f.seen.includes('gamba') && r.first.includes('gamba'));
});
test('honey makes an animal decide a night sooner, once a day', () => {
  const f = fresh(); put(f, 'pitanga', 0, 0); E.DIRS.forEach(([x, y]) => put(f, 'pitanga', x, y)); f.honey = 20;
  const h = f.homes.find(o => o.a === 'gamba'), n = E.nightsLeft(h); assert.ok(E.hurry(f, h.t)); assert.equal(E.nightsLeft(h), n - 1); assert.equal(f.honey, 15); assert.equal(E.hurry(f, h.t), null);
});
test('thrush: comes to 3 fruit trees, leaves when one is dug up, only counts grown trees', () => {
  const f = fresh(); put(f, 'pitanga', 0, 0); put(f, 'pitanga', 1, 0); E.addSeed(f, 'jabuticaba'); E.plant(f, 'jabuticaba', 'c', 0, 1); assert.equal(lives(f, 'sabia'), 0);
  assert.deepEqual(nights(f, 1).first, ['sabia']); E.digUp(f, f.trees[1].id); assert.equal(lives(f, 'sabia'), 0);
});
test('land: pieces of 7 fit without gaps, the river never breaks, every kind can be reached', () => {
  const n = {}, types = new Set();
  for (let x = -25; x < 25; x++) for (let y = -25; y < 25; y++) { const k = E.landOf(x, y); assert.ok(k); n[k] = (n[k] || 0) + 1; types.add(E.landType(k)); }
  assert.ok(Object.values(n).every(v => v <= 7)); assert.deepEqual([...types].sort(), ['coast', 'hills', 'lake', 'meadow', 'oldwood', 'river']);
  for (let y = -40; y < 40; y++) { const at = r => { for (let x = -30; x < 40; x++) if (2 * x + r > -4 && 2 * x + r < 24 && E.isRiver(x, r)) return x; }; assert.equal(E.hexDist(at(y), y, at(y + 1), y + 1), 1, `row ${y}`); }
  const near = E.nextLands(E.newForest()).map(E.landType); for (const k of ['river', 'lake', 'hills', 'oldwood']) assert.ok(near.includes(k), k + ' can be opened early');
});
test('land opens with enough life, or earlier with honey; an old wood always has an embauba with ants', () => {
  const f = fresh(), key = E.nextLands(f).find(k => E.landType(k) === 'oldwood'); assert.equal(E.openLand(f, key), null);
  const price = E.landPrice(f); f.honey = price - 1; assert.equal(E.openLand(f, key, true), null); f.honey = price + 2; assert.ok(E.openLand(f, key, true)); assert.equal(f.honey, 2);
  assert.ok(f.trees.some(t => E.hasAnts(f, t))); assert.ok(E.life(f) < E.landGoal(f), 'the next piece has its own price');
});
test('giants: made from 3 of a kind, worth more, dig up gives 3 seeds', () => {
  const f = fresh(), g = giantAt(f, 'paineira', 0, 0); assert.equal(f.trees.length, 1); assert.ok(E.life(f) > 3); E.digUp(f, g.id); assert.equal(f.bag['paineira:c'], 3);
});
// Every animal can really be attracted: builds its wish on some tile of the world.
const build = a => {
  const wants = [], n = a.near, home = { giant: 'big', anc: 'anc', palm: 'jeriva', ants: 'embauba', rare: 'jatoba', fruit: 'pitanga', flower: 'quaresmeira', ipe: 'ipe-roxo' }[a.home] || (a.home && FAMILY[a.home] ? a.home : 'pitanga');
  const kinds = ['quaresmeira', 'paineira', 'sibipiruna', 'manaca', 'primavera', 'caliandra'], fruits = ['aroeira', 'jabuticaba', 'clusia'];
  for (let i = 0; i < (n.twin || 0); i++) wants.push(['clusia', 't']); if (n.strong) wants.push(['aroeira', 's']);
  for (let i = 0; i < (n.fruit || 0); i++) wants.push([fruits[i], 'c']); for (let i = 0; i < (n.flower || n.flowerKinds || 0); i++) wants.push([kinds[i], 'c']);
  const total = Math.max(n.any || 0, n.kinds || 0) - (n.giant || 0); for (let i = 0; wants.length < total; i++) wants.push([kinds[i], 'c']);
  for (let x = -12; x < 14; x++) for (let y = -12; y < 18; y++) {
    const f = fresh(GUESTS.includes(a) ? `2027-${String(a.months[0]).padStart(2, '0')}-10` : undefined);
    f.lands = [...new Set([...Array(49)].map((_, i) => E.landOf(x + (i % 7) - 3, y + Math.floor(i / 7) - 3)))];
    const base = home === 'big' || home === 'anc' ? { x, y, tri: 0, big: true } : { x, y };
    if (!E.cellsOf(base).every(c => E.canPlant(f, 'pitanga', ...c))) continue;
    const t = home === 'anc' ? (E.addSeed(f, 'ipe-roxo', 'a'), E.plant(f, 'ipe-roxo', 'a', x, y).tree) : home === 'big' ? giantAt(f, 'ipe-roxo', x, y) : put(f, home, x, y);
    if (a.home === 'air') { E.addSeed(f, 'cravo-do-mato'); E.plant(f, 'cravo-do-mato', 'c', x, y); }
    const mine = E.cellsOf(t).map(String), nb = [...new Set(E.cellsOf(t).flatMap(([i, j]) => E.DIRS.map(([p, q]) => `${i + p},${j + q}`)))].filter(c => !mine.includes(c)).map(c => c.split(',').map(Number));
    if (['water', 'pond', 'flog', 'rock', 'log', 'blooms', 'sea'].some(g => n[g] && nb.filter(c => E.terrain(...c) === g).length < n[g])) continue;
    if (n.giant) { const far = nb.find(([i, j]) => { const c = [[i, j], [i + 1, j], [i, j + 1]]; return c.every(q => !mine.includes(String(q)) && E.canPlant(f, 'pitanga', ...q)); }); if (!far) continue; giantAt(f, 'guapuruvu', ...far); }
    const free = nb.filter(c => E.canPlant(f, 'pitanga', ...c)); if (free.length < wants.length) continue;
    wants.forEach(([p, k], i) => put(f, p, ...free[i], k));
    if (f.guest?.id === a.id || f.homes.some(h => h.a === a.id) || f.homes.some(h => h.t === t.id && ANIMALS.findIndex(o => o.id === h.a) < ANIMALS.indexOf(a))) return f;
  }
};
test('every animal and every guest has a wish that can come true', () => { for (const a of [...ANIMALS, ...GUESTS]) assert.ok(build(a), a.id); });
test('guests visit in their months, once a year, and leave when the season ends', () => {
  const f = fresh('2027-06-29'); for (let i = -3; i < 6; i++) for (let j = 2; j < 7; j++) if (E.landType(`${i},${j}`) === 'coast') f.lands.push(`${i},${j}`); const c = f.lands.flatMap(E.landCells).find(([x, y]) => E.canPlant(f, 'pitanga', x, y) && E.DIRS.some(([a, b]) => E.isOpen(f, x + a, y + b) && E.terrain(x + a, y + b) === 'sea'));
  const honey = f.honey; put(f, 'pitanga', ...c); assert.equal(f.guest?.id, 'jubarte'); assert.equal(f.honey, honey + D.GUEST_HONEY);
  E.update(f); assert.equal(f.honey, honey + D.GUEST_HONEY); E.newDay(f, '2027-09-20'); assert.notEqual(f.guest?.id, 'jubarte'); E.newDay(f, '2028-06-02'); assert.equal(f.guests.jubarte, 2028);
});
test('the paw hint tells the truth', () => {
  for (const seed of [1, 2]) {
    const { f } = play('planner', 20, seed); f.trees.forEach(t => (t.grown = true)); E.update(f); E.addSeed(f, 'pitanga', 'c', 1); f.lands.push(E.nextLands(f)[0]);
    for (const c of E.hints(f, 'pitanga', 'c').slice(0, 40)) {
      const g = structuredClone(f); E.plant(g, 'pitanga', 'c', c.x, c.y); g.trees.at(-1).grown = true;
      assert.equal(E.update(g).came.length > 0, c.animals > 0, `${c.x},${c.y}`);
    }
  }
});
test('gifts: one a day, the best is chosen, one for each kind, and the rest is gone tomorrow', () => {
  const { f } = play('planner', 60, 1); f.bag = {}; nights(f, 1); const all = E.offers(f), best = E.bestGifts(f);
  assert.ok(all.length > 3); assert.equal(best.length, 1); assert.equal(new Set(all.map(h => h.a)).size, all.length, 'one gift for each kind');
  f.bag = {}; E.collect(f, best); assert.equal(E.offers(f).length, 0); assert.equal(f.picks, 0); assert.deepEqual(E.collect(f, all), { honey: 0, seeds: {} });
});
test('digging up and planting again, or playing with the clock, cannot make free gifts', () => {
  const f = fresh(); put(f, 'pitanga', 0, 0, 's'); put(f, 'pitanga', 1, 0, 's'); put(f, 'pitanga', 0, 1, 's');
  for (let i = 0; i < 3; i++) { E.digUp(f, f.trees[0].id); E.plant(f, 'pitanga', 's', ...[[0, 0], [1, 0], [0, 1]].find(([x, y]) => !E.treeAt(f, x, y))); assert.deepEqual(E.collect(f, f.homes).seeds, {}); }
  const day = f.day; assert.equal(E.newDay(f, f.date), null); assert.equal(E.newDay(f, '2020-01-01'), null); assert.equal(f.day, day);
});
test('a long pause loses nothing and brings a letter with seeds', () => {
  const f = fresh(); nights(f, 9); put(f, 'pitanga', 0, 0); const trees = f.trees.length, had = E.seedCount(f), r = E.newDay(f, E.addDays(f.date, 20));
  assert.ok(r.letter.away); assert.equal(E.seedCount(f), had + D.AWAY_SEEDS); assert.equal(f.trees.length, trees); assert.equal(r.nights, 20);
});
// ---------- finds ----------
let id = 0;
const find = (plant_id, lat, extra = {}) => ({ id: 'f' + ++id, user_id: 'a', plant_id, lat, lng: lat && -46.6, day: '2027-01-10', created_at: `2027-01-10T10:00:${String(id % 60).padStart(2, '0')}Z`, ...extra });
test('one photo, one seed: your first photo of a real tree gives 1, more photos of it give nothing', () => {
  const f = fresh(), a = find('pitanga', -23.5);
  assert.deepEqual([E.claimFinds(f, [a])[0].kind, f.bag['pitanga:c']], ['c', 1]); assert.equal(E.claimFinds(f, [a]).length, 0, 'the same photo');
  assert.equal(E.claimFinds(f, [find('pitanga', -23.5)])[0].n, 0, 'same person, same tree, even with a new photo'); assert.equal(E.claimFinds(f, [find('pitanga', -23.6, { user_id: 'b' })])[0].kind, 'c');
  assert.equal(E.claimFinds(f, [find('pitanga', -23.5, { user_id: 'b' })])[0].kind, 's'); assert.equal(f.bag['pitanga:s'], 1);
  const t = E.claimFinds(f, [find('pitanga', -23.7, { together: true }), find('pitanga', -23.7, { user_id: 'b', together: true })]); assert.deepEqual([t[0].kind, t[0].n, t[1].n], ['t', 1, 1]); assert.equal(f.bag['pitanga:t'], 2);
  assert.equal(E.treesOf(f, 'pitanga'), 3);
});
test('without a location each plant is one tree, so it cannot be farmed', () => { const f = fresh(); E.claimFinds(f, [find('pitanga', null), find('pitanga', null), find('pitanga', null)]); assert.equal(f.bag['pitanga:c'], 1); assert.equal(f.found.length, 1); });
test('found together, one phone a moment before the other: both seeds are twins, in the basket or already planted', () => {
  const go = between => { const f = fresh(); E.claimFinds(f, [find('pitanga', -23.5, { day: f.date })]); between(f); const r = E.claimFinds(f, [find('pitanga', -23.5, { user_id: 'b', together: true, day: f.date })])[0]; assert.ok(r.dupla && r.n === 1 && r.kind === 't'); return f; };
  assert.deepEqual(go(() => {}).bag, { 'pitanga:t': 2 });
  const f = go(f => E.plant(f, 'pitanga', 'c', 0, 0)); assert.deepEqual(f.bag, { 'pitanga:t': 1 }); assert.equal(f.trees[0].k, 't');
  // a tree you both know already opens its Dupla card, without new seeds
  const g = fresh(); E.claimFinds(g, [find('pitanga', -23.5), find('pitanga', -23.5, { user_id: 'b' })]); const bag = { ...g.bag };
  const r = E.claimFinds(g, [find('pitanga', -23.5, { together: true, day: '2027-01-12' }), find('pitanga', -23.5, { user_id: 'b', together: true, day: '2027-01-12' })]); assert.deepEqual([r[0].dupla, r[0].n, r[1].n], [true, 0, 0]); assert.deepEqual(g.bag, bag);
});
test('a pair that wants only seeds of their own finds gets the letters without seeds', () => {
  const f = fresh(); f.once.ownSeeds = 1; const r = nights(f, 1); assert.equal(r.letter.day, 2); assert.equal(r.letter.p, undefined); assert.equal(E.seedCount(f), 0);
});
test('a tree seen again after a month gives a strong seed, at most 3 trees a day', () => {
  const f = fresh(), lat = [-23.1, -23.2, -23.3, -23.4]; E.claimFinds(f, lat.map(l => find('pitanga', l)));
  assert.equal(E.claimFinds(f, [find('pitanga', -23.1, { day: '2027-02-01' })])[0].n, 0); const r = E.claimFinds(f, lat.map(l => find('pitanga', l, { day: '2027-02-15' }))); assert.deepEqual(r.map(o => o.n), [1, 1, 1, 0]);
});
test('levels: every tree gives 1 seed at every level, Ancestral gives its own seed once', () => {
  const f = fresh(), r = Array.from({ length: 11 }, (_, i) => E.claimFinds(f, [find('pitanga', -23 - i / 100)])[0]);
  assert.deepEqual(r.map(o => o.n), Array(11).fill(1)); assert.deepEqual([r[0].level, r[3].level, r[9].level], [1, 2, 3]); assert.equal(f.bag['pitanga:a'], 1);
  assert.equal(E.claimFinds(f, [find('jatoba', -23.9)])[0].n, 1); E.claimFinds(f, [1, 2, 3, 4, 5].map(i => find('cravo-do-mato', -24 - i / 100))); assert.equal(f.bag['cravo-do-mato:t'], 3); assert.equal(f.bag['cravo-do-mato:a'], undefined);
});
test('season stamps come from the photo, each once a year, and all of them make a ring', () => {
  const f = fresh(), s = (stage, day) => E.claimFinds(f, [find('pitanga', -23.5, { stage, day })])[0]; f.honey = 0;
  assert.equal(s('le', '2027-01-10').stamp, 'le'); assert.equal(s('le', '2027-01-11').stamp, undefined); assert.equal(s('fl', '2027-09-10').stamp, 'fl'); assert.equal(s('fr', '2027-11-10').ring, 1);
  assert.equal(f.honey, 3 * D.STAMP_HONEY + D.RING_HONEY); assert.equal(s('le', '2027-12-01').stamp, undefined); assert.equal(s('le', '2028-01-10').stamp, 'le', 'a new year, a new ring');
  assert.equal(f.bag['pitanga:t'], undefined, 'twin seeds only come from finds together'); assert.deepEqual(stampsOf('primavera'), ['le', 'fl']);
});
test('found together when the first phone did not know the place: one tree, not two', () => {
  const f = fresh(), o = (id, user_id, more) => E.claimFinds(f, [{ id, user_id, plant_id: 'pitanga', created_at: '2026-12-23T10:00:00Z', ...more }])[0];
  o('1', 'b', { lat: null, lng: null }); const r = o('2', 'a', { lat: -23.5, lng: -46.6, together: true });
  assert.equal(f.found.length, 1); assert.deepEqual([r.why, r.kind, r.dupla, f.found[0].k, f.found[0].lat], ['together', 't', true, 'ct', -23.5]);
});
test('the same plant without a card is one traveller in every language', () => {
  assert.equal(otherKey('Jacaranda mimosifolia', 'Jacarandá mimoso'), 'jacaranda'); assert.equal(otherKey('Jacaranda mimosifolia', 'Jacaranda'), 'jacaranda');
  const f = fresh(), o = name => E.claimFinds(f, [{ id: name, user_id: 'a', plant_id: 'other', group: 'alien', name, created_at: '2026-12-23T10:00:00Z' }])[0];
  const a = o(otherKey('Rosa chinensis', 'Roseira')), b = o(otherKey('Rosa chinensis', 'China rose'));
  assert.deepEqual([a.points, a.first, a.name, b.points, b.first], [3, true, 'Roseira', 1, false]); assert.deepEqual(Object.keys(f.alien), ['Rosa chinensis']);
});
test('plants without a card: travellers give points, sleeping pages give honey and a seed, mysteries one point a day', () => {
  const f = fresh(), o = (group, name, day = '2027-01-10') => E.claimFinds(f, [find('other', -23.5, { group, name, day })])[0], honey = f.honey;
  assert.deepEqual([o('alien', 'ficus').points, o('alien', 'ficus').points, o('alien', 'ficus').points, o('alien', 'tipuana').points], [3, 1, 0, 3]); assert.equal(f.honey, honey); assert.equal(E.seedCount(f), 0);
  assert.equal(o('native', 'inga').honey, 2); assert.equal(o('native', 'inga').honey, 0); assert.equal(E.seedCount(f), 1); assert.deepEqual([o('mystery', '?').points, o('mystery', '?').points], [1, 0]); assert.equal(f.points, 8);
});
test('decorations cost points, never block a tree, and come back when a tree is planted there', () => {
  const f = fresh(); f.points = 5; assert.equal(E.buyDecor(f, 'bench'), false); assert.ok(E.buyDecor(f, 'mushrooms')); assert.equal(f.points, 2); assert.ok(E.putDecor(f, 'mushrooms', 0, 0)); const life = E.life(f);
  put(f, 'pitanga', 0, 0); assert.equal(f.decor.length, 0); assert.equal(f.box.mushrooms, 1); assert.equal(life, 0);
});
test('swap: 3 seeds for 1 of another plant or honey, never a rare plant', () => {
  const f = fresh(); E.addSeed(f, 'pitanga', 'c', 8); assert.ok(E.swap(f, 'pitanga', 'c', 'quaresmeira')); assert.equal(E.swap(f, 'pitanga', 'c', 'jatoba'), false); const h = f.honey; assert.ok(E.swap(f, 'pitanga', 'c', 'honey')); assert.equal(f.honey, h + 2); assert.equal(E.swap(f, 'pitanga', 'c', 'honey'), false);
});
test('walking deck: surprise seeds come only from it, 5 plants at most, no rare plants', () => {
  const f = fresh(); ['pitanga', 'jeriva', 'clusia', 'aroeira', 'paineira', 'manaca', 'jatoba'].forEach((p, i) => E.claimFinds(f, [find(p, -23 - i / 10)])); assert.ok(!E.pool(f).includes('jatoba')); assert.equal(E.toggleDeck(f, 'jatoba'), false);
  assert.ok(E.toggleDeck(f, 'clusia')); assert.deepEqual(E.pool(f), ['clusia']); for (const p of ['pitanga', 'jeriva', 'aroeira', 'paineira']) E.toggleDeck(f, p); assert.equal(E.toggleDeck(f, 'manaca'), false);
});
test('weekly wish: pays once, is never lost, and a new one comes each week', () => {
  const f = E.newForest('2027-01-04'), h = f.honey; assert.equal(f.week.id, 'plant'); E.addSeed(f, 'pitanga', 'c', 5); f.lands.flatMap(E.landCells).filter(c => E.canPlant(f, 'pitanga', ...c)).slice(0, 5).forEach(c => E.plant(f, 'pitanga', 'c', ...c));
  assert.ok(E.weekReady(f)); const r = nights(f, 7); assert.ok(r.week.reward); assert.equal(f.honey, h + D.WEEK_HONEY); assert.equal(f.week.n, 1); assert.equal(E.takeWeek(f), null);
});
test('chapters: open with trees found, not too early, and never later than their last day', () => {
  const f = E.newForest('2027-01-04'); assert.equal(E.openAnimals(f).size, 6); f.found = Array.from({ length: 400 }, () => ({ p: 'pitanga', k: 'c', u: [], last: '2027-01-04' })); nights(f, 6); assert.equal(f.chapter, 2, 'a huge walk cannot open everything');
  const g = E.newForest('2027-01-04'); E.newDay(g, '2027-12-31'); assert.equal(g.chapter, CHAPTERS.length, 'nobody gets stuck'); assert.equal(E.nextChapter(g), null);
});
test('the forest can be saved and loaded', () => { const { f } = play('planner', 15, 1); const g = JSON.parse(JSON.stringify(f)); assert.deepEqual(g, f); assert.ok(E.newDay(g)); });
// ---------- waking up cards ----------
const old = (id, u, name, more = {}) => ({ id, user_id: u, plant_id: 'other', group: 'native', name, lat: -23.5, lng: -46.6, day: '2027-01-02', created_at: '2027-01-02T12:00:00Z', ...more });
test('a sleeping plant wakes up: the old find counts, one seed, and the partner gets the moment too', () => {
  const f = fresh(), o = old('w1', 'a', 'Cereus jamacaru|Mandacaru'); E.claimFinds(f, [o]); assert.deepEqual(E.toWake(f, 'a'), ['mandacaru']);
  const bag = E.seedCount(f), r = E.wakeCard(f, 'mandacaru', 'a', [o]);
  assert.equal(r.n, 1); assert.equal(r.level, E.level(f, 'mandacaru')); assert.ok(r.level > 0); assert.equal(E.seedCount(f), bag + 1); assert.deepEqual(f.sleep, {});
  assert.equal(E.wakeCard(f, 'mandacaru', 'a', [o]), null, 'only once'); assert.deepEqual(E.toWake(f, 'a'), []); assert.deepEqual(E.toWake(f, 'b'), ['mandacaru']);
  assert.equal(E.wakeCard(f, 'mandacaru', 'b', []).n, 0); assert.equal(E.seedCount(f), bag + 1); assert.deepEqual(E.toWake(f, 'b'), []);
});
test('found on the same walk, minutes and steps apart: it wakes up as found together', () => {
  const f = fresh(), a = old('w1', 'a', 'Psidium cattleyanum|x'), b = old('w2', 'b', 'Psidium cattleyanum|y', { created_at: '2027-01-02T12:04:00Z', lat: -23.5001 });
  E.claimFinds(f, [a, b]); const r = E.wakeCard(f, 'araca', 'a', [a, b]); assert.ok(r.dupla); assert.equal(r.kind, 't'); assert.equal(f.found.filter(t => t.p === 'araca').length, 1);
  const g = fresh(), c = { ...b, created_at: '2027-01-02T13:00:00Z' }; E.claimFinds(g, [a, c]); assert.ok(!E.wakeCard(g, 'araca', 'a', [a, c]).dupla, 'an hour apart is not together');
});
test('a plant without a card keeps sleeping, and one whose card is already there joins without a scene', () => {
  const f = fresh(), s = old('w1', 'a', 'Myrcia splendens|Guamirim'), c = old('w2', 'a', 'Clusia panapanari|Clusia'); E.claimFinds(f, [s, c]);
  f.found.push({ p: 'clusia', k: 'c', u: ['a'], lat: 1, lng: 1, last: f.date }); assert.deepEqual(E.toWake(f, 'a'), ['clusia']);
  assert.equal(E.wakeCard(f, 'clusia', 'a', [c]).n, 0); assert.deepEqual(E.toWake(f, 'b'), []); assert.deepEqual(Object.keys(f.sleep).length, 1);
});
test('the last three plants found in a real forest before they had a card wake up too', () => {
  const f = fresh(), three = [old('w1', 'a', 'Sapindus saponaria|Sabão-de-soldado'), old('w2', 'a', 'Dieffenbachia seguine|Comigo-ninguém-pode'), old('w3', 'a', 'Rhodocactus grandifolius|Ora Pro-Nóbis')];
  E.claimFinds(f, three); assert.deepEqual(E.toWake(f, 'a').sort(), ['comigo-ninguem-pode', 'ora-pro-nobis-de-arvore', 'saboeiro']);
});
test('a forest from before the 76 plants: who lives there stays with the old wish, newcomers ask for one more', () => {
  const f = fresh(); for (const [p, x, y] of [['jeriva', 0, 0], ['pitanga', 1, 0], ['pitanga', 0, 1]]) put(f, p, x, y); nights(f, 1); assert.equal(lives(f, 'maritaca'), 0, 'two neighbours are not enough any more');
  f.v = 3; delete f.woken; f.homes.push({ a: 'maritaca', t: f.trees[0].id, n: 0 }); E.upgrade(f); assert.equal(f.v, E.VERSION); nights(f, 2); assert.equal(lives(f, 'maritaca'), 1);
});
