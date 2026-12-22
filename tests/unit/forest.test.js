import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../src/forest/engine.js';
import { FAMILY, ANIMALS, BOOK, BASKET } from '../../src/data/forest.js';
import { PLANTS } from '../../src/data/plants.js';
import { LANGS } from '../../src/i18n.js';
import { play } from '../../src/forest/bots.js';

// put(f, 'pitanga', x, y) = a grown tree, without needing a seed
const put = (f, p, x, y, k = 'c') => { E.addSeed(f, p, k); const r = E.plant(f, p, k, x, y); assert.ok(r, `${p} at ${x},${y}`); r.tree.grown = true; E.update(f); return r.tree; };
const lives = (f, a) => f.homes.filter(h => h.a === a).length;
const giantAt = (f, p, x, y) => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(f, p, x + i, y + j); return E.makeGiant(f, x, y).tree; };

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
  assert.equal(E.plant(f, 'pitanga', 'c', 0, 0), null, 'square is taken');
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
  E.addSeed(f, 'jabuticaba'); E.plant(f, 'jabuticaba', 'c', 1, 1); assert.equal(lives(f, 'sabia'), 0);
  const r = E.newDay(f, []); assert.equal(lives(f, 'sabia'), 1); assert.deepEqual(r.first, ['sabia']);
  E.digUp(f, f.trees[1].id); assert.equal(lives(f, 'sabia'), 0);
});
test('same animals keep their distance; mixed trees hold more animals than one kind', () => {
  const one = E.newForest(), mix = E.newForest();
  for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) { put(one, 'pitanga', x, y); put(mix, y === 2 ? 'quaresmeira' : 'pitanga', x, y); }
  assert.ok(one.homes.length <= 4); assert.ok(mix.homes.length > one.homes.length);
});
test('giants: made from 4 of a kind, worth more, bring toucan and marmoset, dig up gives 4 seeds', () => {
  const f = E.newForest(); const g = giantAt(f, 'paineira', 0, 0);
  assert.equal(f.trees.length, 1); assert.equal(E.life(f), 15, 'giant 10 + first bee ever 5');
  put(f, 'pitanga', 2, 0); assert.equal(lives(f, 'tucano'), 1);
  put(f, 'quaresmeira', 2, 1); put(f, 'embauba', 0, 2); put(f, 'jeriva', 1, 2); assert.equal(lives(f, 'sagui'), 1);
  E.digUp(f, g.id); assert.equal(f.bag['paineira:c'], 4); assert.equal(lives(f, 'tucano'), 0);
});
test('hummingbird needs an air plant; air plants only go on trees', () => {
  const f = E.newForest(); E.addSeed(f, 'cravo-do-mato');
  assert.equal(E.plant(f, 'cravo-do-mato', 'c', 0, 0), null);
  put(f, 'pitanga', 0, 0); put(f, 'quaresmeira', 1, 0); put(f, 'paineira', 0, 1);
  assert.ok(E.plant(f, 'cravo-do-mato', 'c', 0, 0)); assert.equal(lives(f, 'beija'), 1);
});
test('river, rocks, sloth, owl and jaguar', () => {
  const f = E.newForest(); f.lands.push('1,0', '0,-1');
  const y = 2, x = E.riverX(y); assert.equal(E.canPlant(f, 'pitanga', x, y), false);
  put(f, 'pitanga', x - 1, y); put(f, 'quaresmeira', x - 2, y); put(f, 'jeriva', x - 2, y - 1); put(f, 'aroeira', x - 2, y + 1);
  assert.equal(lives(f, 'capivara'), 1);
  const s = E.newForest(); put(s, 'embauba', 1, 1); ['pitanga', 'jeriva', 'paineira', 'aroeira'].forEach((p, i) => put(s, p, i % 3, i < 3 ? 0 : 1 + i - 3)); assert.equal(lives(s, 'preguica'), 1);
  const big = E.newForest(); giantAt(big, 'pitanga', 0, 0); giantAt(big, 'paineira', 2, 0); assert.equal(lives(big, 'onca'), 0, 'needs 6 kinds first');
});
test('the paw hint tells the truth', () => {
  for (const seed of [1, 2]) {
    const { f } = play('planner', 6, seed); f.trees.forEach(t => (t.grown = true)); E.update(f);
    E.addSeed(f, 'pitanga', 'c', 1); f.lands.push('0,1');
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
  const f = E.newForest(); assert.equal(E.openLand(f, '1,0'), null);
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
test('balance: planning beats planting anywhere, and the planner keeps getting new land', () => {
  const r = play('random', 14, 3).log.at(-1), p = play('planner', 14, 3).log.at(-1);
  assert.ok(p.life > r.life * 2, `${p.life} vs ${r.life}`); assert.ok(p.lands >= 6); assert.ok(r.lands >= 2);
});
