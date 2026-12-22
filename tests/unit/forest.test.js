import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../src/forest/engine.js';
import { FAMILY, ANIMALS, BOOK, BASKET } from '../../src/data/forest.js';
import { PLANTS } from '../../src/data/plants.js';
import { LANGS } from '../../src/i18n.js';
import { play, longestWait } from '../../src/forest/bots.js';

// put(f, 'pitanga', x, y) = a grown tree, without needing a seed
const put = (f, p, x, y, k = 'c') => { E.addSeed(f, p, k); const r = E.plant(f, p, k, x, y); assert.ok(r, `${p} at ${x},${y}`); r.tree.grown = true; E.update(f); return r.tree; };
const lives = (f, a) => f.homes.filter(h => h.a === a).length;
const giantAt = (f, p, x, y) => { for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) put(f, p, x + i, y + j); return E.makeGiant(f, x, y).tree; };

test('every plant has a family, every animal has its texts in both languages', () => {
  for (const p of PLANTS) assert.ok(FAMILY[p.id], p.id);
  assert.deepEqual(BOOK.slice().sort(), ANIMALS.map(a => a.id).sort());
  for (const l of Object.values(LANGS)) for (const a of BOOK) for (const k of ['', '_w', '_g']) assert.ok(l[`fa_${a}${k}`], a + k);
  const forest = l => Object.keys(l).filter(k => /^(fo|fa|di|te)_/.test(k)).sort();
  assert.deepEqual(forest(LANGS.en), forest(LANGS.pt));
});
test('planting uses a seed, needs free soil, and grows the next day', () => {
  const f = E.newForest(); E.addSeed(f, 'pitanga', 'c', 2);
  assert.ok(E.plant(f, 'pitanga', 'c', 0, 0));
  assert.equal(E.plant(f, 'pitanga', 'c', 0, 0), null, 'tile is taken');
  assert.equal(E.plant(f, 'pitanga', 'c', 9, 0), null, 'land is closed');
  assert.equal(f.bag['pitanga:c'], 1);
  assert.equal(E.life(f), 0); E.newDay(f, []); assert.equal(E.life(f), 1);
});
test('strong seeds grow at once, twin seeds count as fruit and flower', () => {
  const f = E.newForest(); E.addSeed(f, 'pitanga', 's');
  assert.equal(E.plant(f, 'pitanga', 's', 0, 0).tree.grown, true);
  put(f, 'jabuticaba', 1, 0, 't'); assert.equal(lives(f, 'sabia'), 0);
  put(f, 'quaresmeira', 2, 0, 't'); assert.equal(lives(f, 'sabia'), 1, 'twin flower tree works as the third fruit tree');
});
test('thrush: comes to 3 fruit trees, leaves when one is dug up, only counts grown trees', () => {
  const f = E.newForest(); put(f, 'pitanga', 0, 0); put(f, 'pitanga', 1, 0);
  E.addSeed(f, 'jabuticaba'); E.plant(f, 'jabuticaba', 'c', 0, 1); assert.equal(lives(f, 'sabia'), 0);
  const r = E.newDay(f, []); assert.equal(lives(f, 'sabia'), 1); assert.deepEqual(r.first, ['sabia']);
  E.digUp(f, f.trees[1].id); assert.equal(lives(f, 'sabia'), 0);
});
test('land: pieces of 7 fit without gaps, and the river never breaks', () => {
  const n = {};
  for (let x = -25; x < 25; x++) for (let y = -25; y < 25; y++) { const k = E.landOf(x, y); assert.ok(k, `${x},${y} has no land`); n[k] = (n[k] || 0) + 1; }
  assert.ok(Object.values(n).every(v => v <= 7));
  for (let y = -40; y < 40; y++) { const at = r => { for (let x = -30; x < 40; x++) if (2 * x + r > -4 && 2 * x + r < 24 && E.isRiver(x, r)) return x; }; assert.equal(E.hexDist(at(y), y, at(y + 1), y + 1), 1, `row ${y}`); }
  const near = E.nextLands(E.newForest()).map(E.landType); for (const k of ['river', 'lake', 'hills', 'oldwood']) assert.ok(near.includes(k), k + ' can be opened early');
});
test('same animals keep their distance; mixed trees hold more animals than one kind', () => {
  const one = E.newForest(), mix = E.newForest();
  one.lands.flatMap(E.landCells).filter(c => E.terrain(...c) === 'soil').forEach(([x, y]) => { put(one, 'pitanga', x, y); put(mix, y > 0 ? 'pitanga' : 'quaresmeira', x, y); });
  assert.ok(lives(one, 'sabia') <= 4); assert.ok(mix.homes.length > one.homes.length);
});
test('giants: made from 3 of a kind, worth more, bring toucan and marmoset, dig up gives 3 seeds', () => {
  const f = E.newForest(), g = giantAt(f, 'paineira', 0, 0);
  assert.equal(f.trees.length, 1); assert.ok(E.life(f) > 3);
  put(f, 'pitanga', 1, -1); assert.equal(lives(f, 'tucano'), 1);
  put(f, 'quaresmeira', 0, -1); put(f, 'embauba', -1, 0); put(f, 'jeriva', -1, 1); assert.equal(lives(f, 'sagui'), 1);
  E.digUp(f, g.id); assert.equal(f.bag['paineira:c'], 3); assert.equal(lives(f, 'tucano'), 0);
});
test('hummingbird needs an air plant; air plants only go on trees', () => {
  const f = E.newForest(); E.addSeed(f, 'cravo-do-mato');
  assert.equal(E.plant(f, 'cravo-do-mato', 'c', 0, 0), null);
  put(f, 'pitanga', 0, 0); put(f, 'quaresmeira', 1, 0); put(f, 'paineira', 0, 1);
  assert.ok(E.plant(f, 'cravo-do-mato', 'c', 0, 0)); assert.equal(lives(f, 'beija'), 1);
});
// Finds a free tile next to a kind of ground, opens the land around it, and plants the tree and 3 neighbours.
const beside = (ground, p) => {
  for (let x = -20; x < 20; x++) for (let y = -20; y < 20; y++) {
    const nb = E.DIRS.map(([a, b]) => [x + a, y + b]), soil = nb.filter(c => E.terrain(...c) === 'soil');
    if (E.terrain(x, y) !== 'soil' || soil.length < 3 || !nb.some(c => E.terrain(...c) === ground)) continue;
    const f = E.newForest(); f.lands = [...new Set([[x, y], ...nb].map(c => E.landOf(...c)))];
    put(f, p, x, y); ['aroeira', 'jeriva', 'paineira'].forEach((q, i) => put(f, q, ...soil[i]));
    return f;
  }
};
test('river, pond, log, wildflowers, sloth and jaguar', () => {
  for (const [ground, animal, p] of [['water', 'capivara', 'pitanga'], ['pond', 'perereca', 'pitanga'], ['log', 'tatu', 'pitanga'], ['blooms', 'borboleta', 'quaresmeira']]) assert.ok(lives(beside(ground, p), animal) >= 1, animal);
  assert.equal(E.canPlant(E.newForest(), 'pitanga', 2, 1), false, 'nothing grows on wildflowers');
  const s = E.newForest(); put(s, 'embauba', 0, 0); ['pitanga', 'jeriva', 'paineira', 'aroeira'].forEach((p, i) => put(s, p, ...E.DIRS[i])); assert.equal(lives(s, 'preguica'), 1);
  const big = E.newForest(); giantAt(big, 'pitanga', 0, -1); giantAt(big, 'paineira', 0, 1); assert.equal(lives(big, 'onca'), 0, 'needs 10 kinds first');
});
test('the paw hint tells the truth', () => {
  for (const seed of [1, 2]) {
    const { f } = play('planner', 6, seed); f.trees.forEach(t => (t.grown = true)); E.update(f);
    E.addSeed(f, 'pitanga', 'c', 1); f.lands.push(E.nextLands(f)[0]);
    for (const c of E.hints(f, 'pitanga', 'c').slice(0, 40)) {
      const g = structuredClone(f); E.plant(g, 'pitanga', 'c', c.x, c.y); g.trees.at(-1).grown = true;
      assert.equal(E.update(g).came.length > 0, c.animals > 0, `${c.x},${c.y}`);
    }
  }
});
test('gifts: once a day, not on the day an animal arrives, and they wait when the basket is full', () => {
  const f = E.newForest(); put(f, 'pitanga', 0, 0); put(f, 'pitanga', 1, 0); put(f, 'pitanga', 0, 1);
  assert.equal(f.homes[0].gift, false); E.newDay(f, []);
  assert.deepEqual(E.collect(f, []).seeds, { pitanga: 1 }); assert.deepEqual(E.collect(f, []).seeds, {});
  E.newDay(f, []); E.addSeed(f, 'pitanga', 'c', BASKET);
  assert.equal(E.collect(f, []).full, true); assert.equal(f.homes[0].gift, true);
});
test('digging up and planting again cannot make free gifts', () => {
  const f = E.newForest(); put(f, 'pitanga', 0, 0, 's'); put(f, 'pitanga', 1, 0, 's'); put(f, 'pitanga', 0, 1, 's');
  for (let i = 0; i < 3; i++) { E.digUp(f, f.trees[0].id); E.plant(f, 'pitanga', 's', ...[[0, 0], [1, 0], [0, 1]].find(([x, y]) => !E.treeAt(f, x, y))); assert.deepEqual(E.collect(f, ['pitanga']).seeds, {}); }
});
test('land opens with enough life, and there is always more land', () => {
  const f = E.newForest(); assert.equal(E.openLand(f, E.nextLands(f)[0]), null);
  for (let i = 0; i < 30; i++) { const n = E.nextLands(f); assert.ok(n.length); f.lands.push(n[i % n.length]); }
});
test('real finds give seeds once, and again only when the same tree gets better', () => {
  const f = E.newForest(), at = (user_id, lat, day, extra = {}) => ({ id: user_id + lat + day, user_id, plant_id: 'pitanga', lat, lng: -46.6, created_at: `2026-12-0${day}T10:00:00Z`, ...extra });
  const finds = [at('a', -23.5, 1)];
  assert.equal(E.claimFinds(f, finds)[0].kind, 'c'); assert.equal(E.claimFinds(f, finds).length, 0);
  finds.push(at('a', -23.5, 2)); assert.equal(E.claimFinds(f, finds).length, 0, 'same person, same tree');
  finds.push(at('b', -23.6, 3)); assert.equal(E.claimFinds(f, finds)[0].kind, 'c', 'another tree is not the same tree');
  finds.push(at('b', -23.5, 4)); assert.equal(E.claimFinds(f, finds)[0].kind, 's');
  finds.push(at('a', -23.7, 5, { together: true }), at('b', -23.7, 5, { together: true })); assert.equal(E.claimFinds(f, finds)[0].kind, 't');
});
test('no loophole: each kind of animal leaves one gift a day, however many there are', () => {
  const { f } = play('planner', 12, 1); E.newDay(f, ['pitanga']);
  const gifts = f.homes.filter(h => h.gift).map(h => h.a);
  assert.ok(f.homes.length > gifts.length); assert.equal(new Set(gifts).size, gifts.length);
});
test('no loophole: deleting a photo and taking it again gives nothing new', () => {
  const f = E.newForest(), find = (id, lat) => ({ id, user_id: 'a', plant_id: 'pitanga', lat, lng: lat && -46.6, created_at: '2026-12-01T10:00:00Z' });
  assert.equal(E.claimFinds(f, [find('1', -23.5)]).length, 1); assert.equal(E.claimFinds(f, []).length, 0);
  assert.equal(E.claimFinds(f, [find('2', -23.5)]).length, 0); assert.equal(E.claimFinds(f, [find('3', null)]).length, 1);
  assert.equal(E.claimFinds(f, [find('4', null)]).length, 0, 'without a place: once a day'); assert.equal(f.found.length, 2);
});
test('a forest from the square version keeps everything as seeds', () => {
  const n = E.upgrade({ v: 1, day: 5, date: '2026-12-22', honey: 4, bag: { 'pitanga:c': 1 }, trees: [{ id: 1, x: 0, y: 0, p: 'pitanga', k: 'c', grown: true, air: 'cravo-do-mato', airK: 'c' }, { id: 2, x: 2, y: 2, p: 'paineira', k: 's', big: true, from: ['c', 'c', 's', 'c'] }], homes: [], lands: ['0,0'], seen: ['sabia'], claimed: ['x:c'], nextId: 3 });
  assert.deepEqual(n.bag, { 'pitanga:c': 2, 'cravo-do-mato:c': 1, 'paineira:c': 3, 'paineira:s': 1 }); assert.equal(n.honey, 4); assert.deepEqual(n.seen, ['sabia']);
  assert.equal(E.claimFinds(n, [{ id: 'x', user_id: 'a', plant_id: 'pitanga', created_at: '2026-12-01T10:00:00Z' }]).length, 0, 'old finds do not pay twice'); assert.equal(E.upgrade(n), n);
});
test('balance: no trick beats planning, careless play still moves, and nobody runs away', () => {
  const runs = Object.fromEntries(['random', 'mono', 'giants', 'planner'].map(s => [s, [1, 2, 3].map(seed => play(s, 30, seed).log)]));
  const life = s => runs[s].reduce((a, l) => a + l.at(-1).life, 0) / 3, all = JSON.stringify(Object.keys(runs).map(s => [s, Math.round(life(s))]));
  assert.ok(life('giants') < life('planner') * 1.1, 'giants everywhere is no shortcut ' + all);
  assert.ok(life('planner') > life('random') * 1.8 && life('random') > life('mono'), all);
  for (const l of runs.planner) { assert.ok(l.at(-1).lands < 90, 'no snowball'); assert.ok(longestWait(l) <= 5, 'something new all the time'); }
  for (const l of runs.random) assert.ok(l[6].lands >= 5, 'a careless first week still opens land');
});
