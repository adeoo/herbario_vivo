// Two phones, one forest: the server is a small copy of forest_open / forest_save (supabase/shared-forest.sql).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../src/forest/engine.js';
import { createSync } from '../../src/forest/sync.js';

const clone = o => JSON.parse(JSON.stringify(o)), DAY = '2027-01-04';
function makeServer() {
  let row = null, n = 0;
  return {
    get row() { return row; },
    restart() { row = null; },
    open: (id, v) => (!row ? { id: null } : row.id === id && row.version === v ? { id, same: true } : clone(row)),
    save(o) {
      if (o.id === null && !row) row = { id: 'f' + ++n, version: 1, state: clone(o.state), acks: { [o.device]: o.seq } };
      else if (row && o.id === row.id && o.version === row.version) row = { id: row.id, version: row.version + 1, state: clone(o.state), acks: { ...row.acks, [o.device]: o.seq } };
      else return this.open();
      return { ok: true, id: row.id, version: row.version };
    }
  };
}
// a new forest with a few more seeds, so there is enough to plant
const start = () => { const f = E.newForest(DAY); for (const k of Object.keys(f.bag)) f.bag[k] = 3; return f; };
function phone(server, saved = {}) {
  const net = { on: true, loseAnswer: false }, lost = [], down = () => { throw Object.assign(new Error('offline'), { code: 'offline' }); };
  const api = {
    openForest: async (id, v) => (net.on ? server.open(id, v) : down()),
    saveForest: async o => { if (!net.on) down(); const r = clone(server.save(clone(o))); if (net.loseAnswer) { net.loseAnswer = false; down(); } return r; }
  };
  const s = createSync({ api, store: { get: () => clone(saved.v ?? null), set: v => (saved.v = clone(v)) }, fresh: start, onChange: c => lost.push(...c.lost), wait: 1e6 });
  return { s, net, lost, saved, get f() { return s.forest; } };
}
async function two() { const server = makeServer(), a = phone(server), b = phone(server); await a.s.open(); await b.s.open(); return { server, a, b }; }
const settle = async (...ps) => { for (let i = 0; i < 3; i++) for (const p of ps) await p.s.tick(); };
const same = (a, b, server) => { assert.deepEqual(a.f, b.f); assert.deepEqual(a.f, server.row.state); };

test('a move on one phone shows on the other', async () => {
  const { server, a, b } = await two(); a.s.move('plant', 'pitanga', 'c', 0, 0); await settle(a, b);
  assert.equal(b.f.trees.length, 1); same(a, b, server);
});
test('both plant at the same moment, on different tiles: both trees stand and both seeds are paid', async () => {
  const { server, a, b } = await two(); a.s.move('plant', 'pitanga', 'c', 0, 0); b.s.move('plant', 'pitanga', 'c', 1, 0);
  await Promise.all([a.s.push(), b.s.push()]); await settle(a, b);
  assert.equal(a.f.trees.length, 2); assert.equal(a.f.bag['pitanga:c'], 1); assert.equal(new Set(a.f.trees.map(t => t.id)).size, 2); same(a, b, server);
});
test('both plant on the same tile: one tree, the other seed comes back, and that player is told', async () => {
  const { server, a, b } = await two(); a.s.move('plant', 'pitanga', 'c', 0, 0); b.s.move('plant', 'jeriva', 'c', 0, 0) || b.s.move('plant', 'ipe-amarelo', 'c', 0, 0);
  await a.s.push(); await settle(b, a);
  assert.equal(b.f.trees.length, 1); assert.equal(b.f.trees[0].p, 'pitanga'); assert.deepEqual(b.lost, ['plant']); assert.deepEqual(a.lost, []); assert.equal(E.seedCount(b.f), 8); same(a, b, server);
});
test('the last honey cannot be spent twice', async () => {
  const { server, a, b } = await two(); a.s.move('plant', 'pitanga', 'c', 0, 0); a.s.move('plant', 'pitanga', 'c', 1, 0);
  while (a.f.honey > 1) a.s.move('plant', 'pitanga', 'c', 0, 1) ? a.s.move('useHoney', 0, 1) && a.s.move('digUp', 'pitanga', 0, 1) : assert.fail('no seed');
  await settle(a, b); a.s.move('useHoney', 0, 0); b.s.move('useHoney', 1, 0); await settle(a, b);
  assert.equal(a.f.honey, 0); assert.equal(a.f.trees.filter(t => t.grown).length, 1); same(a, b, server);
});
test('offline: moves wait, survive closing the game, and go out later on top of the partner\'s', async () => {
  const { server, a, b } = await two(); await settle(a, b); b.net.on = false;
  b.s.move('plant', 'pitanga', 'c', 0, 0); b.s.move('useHoney', 0, 0); await assert.rejects(b.s.push());
  a.s.move('plant', 'ipe-amarelo', 'c', 1, 0); await a.s.push();
  const again = phone(server, b.saved); again.net.on = false; await again.s.open(); assert.equal(again.f.trees.length, 1); assert.equal(again.s.waiting, 2);
  again.net.on = true; await settle(again, a);
  assert.equal(a.f.trees.length, 2); assert.ok(E.treeAt(a.f, 0, 0).grown, 'the honey went to the right tree although its number changed'); same(a, again, server);
});
test('a lost answer does not play a move twice', async () => {
  const { server, a, b } = await two(); a.s.move('swap', 'pitanga', 'c', 'honey'); const honey = a.f.honey;
  a.net.loseAnswer = true; await assert.rejects(a.s.push()); await settle(a, b);
  assert.equal(a.f.honey, honey); assert.equal(a.s.waiting, 0); same(a, b, server);
});
test('a move made while a save is on its way is kept', async () => {
  const { server, a, b } = await two(); a.s.move('plant', 'pitanga', 'c', 0, 0); const p = a.s.push(); a.s.move('plant', 'pitanga', 'c', 1, 0); await p; await settle(a, b);
  assert.equal(b.f.trees.length, 2); same(a, b, server);
});
test('both wake the forest: one new day, one gift, the same surprises', async () => {
  const { server, a, b } = await two(); const day = E.addDays(DAY, 1), ra = a.s.move('wake', day), rb = b.s.move('wake', day);
  assert.deepEqual(ra, rb); await settle(a, b); assert.equal(a.f.day, 2); assert.equal(a.f.news.day, day); assert.deepEqual(b.lost, []); same(a, b, server);
});
test('a find is paid once, also when both phones know it', async () => {
  const { server, a, b } = await two(), find = { id: 'x1', user_id: 'u', plant_id: 'embauba', lat: -23.5, lng: -46.6, created_at: DAY + 'T12:00:00Z' };
  a.s.move('claim', [find]); b.s.move('claim', [find]); const n = a.f.bag['embauba:c']; await settle(a, b);
  assert.equal(a.f.bag['embauba:c'], n); assert.equal(a.f.found.length, 1); same(a, b, server);
});
test('the deck: both add the same plant, and it stays in', async () => {
  const { server, a, b } = await two(); a.s.move('claim', [{ id: 'x1', user_id: 'u', plant_id: 'embauba', lat: -23.5, lng: -46.6, created_at: DAY + 'T12:00:00Z' }]); await settle(a, b);
  a.s.move('deck', 'embauba', true); b.s.move('deck', 'embauba', true); await settle(a, b); assert.deepEqual(a.f.deck, ['embauba']); same(a, b, server);
});
test('land is never paid with more honey than the player agreed to', async () => {
  const { server, a, b } = await two();
  for (const [p, x, y] of [['pitanga', 0, 0], ['pitanga', 1, 0], ['pitanga', -1, 0]]) a.s.move('plant', p, 'c', x, y);
  a.s.move('claim', Array.from({ length: 60 }, (_, i) => ({ id: 'q' + i, user_id: 'u', plant_id: 'pitanga', lat: -23.5 + i / 100, lng: -46.6, created_at: DAY + 'T12:00:00Z' }))); await settle(a, b);
  let price = 0, n = 0; while (E.canOpen(a.f) && n++ < 50) { const k = E.nextLands(a.f)[0], next = clone(a.f); E.openLand(next, k); if (!E.canOpen(next)) break; a.s.move('openLand', k, 0); }
  await settle(a, b); const [k1, k2] = E.nextLands(a.f), honey = a.f.honey, lands = a.f.lands.length;
  assert.ok(a.s.move('openLand', k1, price)); assert.ok(b.s.move('openLand', k2, price)); await a.s.push(); await settle(b, a);
  assert.equal(a.f.lands.length, lands + 1); assert.equal(a.f.honey, honey); assert.deepEqual(b.lost, ['openLand']); same(a, b, server);
});
test('start over: the other phone gets the new forest and its waiting moves are dropped', async () => {
  const { server, a, b } = await two(); a.s.move('plant', 'pitanga', 'c', 0, 0); await settle(a, b); server.restart(); b.s.move('plant', 'pitanga', 'c', 1, 0);
  await settle(a, b); await settle(a, b); assert.equal(a.f.trees.length, 0); same(a, b, server);
});
test('200 random moves on two phones with a bad connection end in one same forest', async () => {
  const { server, a, b } = await two(); let seed = 5; const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
  let day = DAY;
  for (let i = 0; i < 200; i++) {
    const p = rnd(2) ? a : b, x = rnd(5) - 2, y = rnd(5) - 2, bag = Object.keys(p.f.bag), k = bag[rnd(bag.length || 1)]; p.net.on = rnd(3) > 0; p.net.loseAnswer = rnd(6) === 0;
    [() => k && p.s.move('plant', ...k.split(':'), x, y), () => p.s.move('useHoney', x, y), () => { const t = E.treeAt(p.f, x, y); return t && p.s.move('digUp', t.p, x, y); }, () => p.s.move('wake', (day = E.addDays(day, rnd(2)))),
      () => { const g = E.offers(p.f).map(h => [h.a, ...E.cellsOf(p.f.trees.find(t => t.id === h.t))[0]]); return g.length && p.s.move('collect', g, rnd(1000)); }][rnd(5)]();
    if (rnd(2)) await p.s.tick().catch(() => {});
  }
  for (const p of [a, b]) Object.assign(p.net, { on: true, loseAnswer: false }); await settle(a, b);
  assert.equal(a.s.waiting + b.s.waiting, 0); assert.ok(a.f.trees.length > 3); same(a, b, server);
  assert.equal(new Set(a.f.trees.map(t => `${t.x},${t.y}`)).size, a.f.trees.length, 'never two trees on one tile');
});
