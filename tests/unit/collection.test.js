import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCollection, countedFinds, revealedZones, weeklyStats, progress } from '../../src/core/collection.js';
import { zoneFor } from '../../src/data/zones.js';
import { PLANTS } from '../../src/data/plants.js';

const A = 'adel', C = 'carol';
let n = 0;
const f = (user, plant, lat, lng, extra = {}) => ({ id: 'f' + ++n, user_id: user, plant_id: plant, lat, lng, zone: zoneFor(lat, lng), together: false, created_at: new Date(Date.UTC(2026, 11, 1, 10, n)).toISOString(), ...extra });

test('one finder = seed waiting for the other', () => {
  const col = buildCollection([f(A, 'pitanga', -23.58, -46.65)], A, C);
  assert.equal(col.pitanga.state, 'semente'); assert.equal(col.pitanga.waitingFor, 'partner');
  const colC = buildCollection([f(A, 'pitanga', -23.58, -46.65)], C, A);
  assert.equal(colC.pitanga.waitingFor, 'me'); assert.ok(colC.pitanga.clue);
});
test('both finders apart = Eco card, together = Dupla card with memory', () => {
  const eco = buildCollection([f(A, 'pitanga', -23.58, -46.65), f(C, 'pitanga', -23.60, -46.70)], A, C).pitanga;
  assert.equal(eco.state, 'card'); assert.ok(eco.eco); assert.ok(!eco.dupla); assert.equal(eco.stage, 'broto');
  const du = buildCollection([f(A, 'ipe-roxo', -23.58, -46.65, { together: true }), f(C, 'ipe-roxo', -23.58, -46.65, { together: true })], A, C)['ipe-roxo'];
  assert.ok(du.dupla); assert.ok(!du.eco); assert.ok(du.memory);
});
test('same tree does not count twice; evolution at 5 and 15 + 3 bairros', () => {
  const same = [f(A, 'jeriva', -23.58, -46.65), f(C, 'jeriva', -23.58001, -46.65001)];
  assert.equal(countedFinds(same).length, 1);
  const many = [];
  for (let i = 0; i < 5; i++) many.push(f(i % 2 ? A : C, 'jeriva', -23.55 - i * 0.01, -46.64));
  assert.equal(buildCollection(many, A, C).jeriva.stage, 'florida');
  const lots = [];
  for (let i = 0; i < 15; i++) lots.push(f(i % 2 ? A : C, 'jeriva', -23.58 + (i % 5) * 0.001, -46.65 + Math.floor(i / 5) * 0.001));
  const c1 = buildCollection(lots, A, C).jeriva;
  assert.equal(c1.count, 15); assert.equal(c1.stage, 'florida', 'one bairro is not enough for Ancestral');
  const spread = lots.map((x, i) => ({ ...x, lat: [-23.5489, -23.5667, -23.5893][i % 3] + Math.floor(i / 3) * 0.001, lng: [-46.6388, -46.6930, -46.6345][i % 3], zone: ['centro', 'pinheiros', 'vila-mariana'][i % 3] }));
  assert.equal(buildCollection(spread, A, C).jeriva.stage, 'ancestral');
});
test('compost finds are not cards; progress counts cards only', () => {
  const col = buildCollection([f(A, 'other', -23.58, -46.65), f(A, 'pitanga', 1, 1), f(C, 'pitanga', 2, 2)], A, C);
  assert.deepEqual(progress(col), { have: 1, seeds: 0, total: PLANTS.length, pct: Math.round(100 / PLANTS.length) });
});
test('map: Eco finds also uncover nearby bairros; outside SP is ignored', () => {
  const z = revealedZones([f(A, 'pitanga', -23.5667, -46.6930)]);
  assert.ok(z.has('pinheiros')); assert.ok([...z].some(x => x.endsWith(':near')));
  assert.equal(zoneFor(-22.9, -43.2), 'fora');
  assert.equal(zoneFor(null, null), null);
});
test('weekly stats and streak', () => {
  const now = new Date(Date.UTC(2026, 11, 21));
  const finds = [0, 7, 14].map(d => ({ user_id: A, plant_id: 'pitanga', together: d === 0, created_at: new Date(now - d * 86400000).toISOString() }));
  const w = weeklyStats(finds, now);
  assert.equal(w.streak, 3); assert.equal(w.thisWeek.total, 1); assert.equal(w.thisWeek.together, 1);
});

test('week: a plant found together counts once, plants without a card count too', () => {
  const now = new Date(Date.UTC(2026, 11, 23, 15)), at = s => new Date(Date.UTC(2026, 11, 23, 10, 0, s)).toISOString();
  const both = (plant, s, a = {}, c = {}) => [f(A, plant, -23.5324, -46.6492, { together: true, created_at: at(s), ...a }), f(C, plant, -23.5324, -46.6492, { together: true, created_at: at(s + 1), ...c })];
  const jaca = { name: 'jacaranda', group: 'alien' };
  const day = [...both('clusia', 0), ...both('pau-brasil', 200), ...both('other', 300, jaca, { ...jaca, lat: null, lng: null })];
  const count = list => { const w = weeklyStats(list, now).thisWeek; return [w.total, w.together, w.apart]; };
  assert.deepEqual(count(day), [3, 3, 0]);
  assert.deepEqual(count([...day, f(A, 'pitanga', -23.5, -46.6, { created_at: at(900) }), f(C, 'pitanga', -23.5, -46.6, { created_at: at(5000) })]), [5, 3, 2], 'apart: one for each of you');
  assert.deepEqual(count([...both('clusia', 0), ...both('clusia', 120, { lat: -23.54 }, { lat: -23.54 })]), [2, 2, 0], 'two trees of one plant');
  const latin = { name: 'Tipuana tipu|Tipu tree', together: false }, latinPt = { name: 'Tipuana tipu|Tipuana', together: false };
  assert.deepEqual(count(both('other', 0, latin, latinPt)), [1, 1, 0], 'no card, names in two languages');
});
