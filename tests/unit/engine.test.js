// Rule tests for the Clareira puzzle: node --test tests/unit/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../src/game/engine.js';
import { simulate } from '../../src/game/ai.js';
import { SCENARIOS } from '../../src/data/clareira.js';
import { PLANTS } from '../../src/data/plants.js';
import { TUT, TUT_SETUP } from '../../src/game/tutorial.js';

const board = (spec) => { // spec: 9 strings: '.', 'g'(grass), 'r'(rock), or plant id
  const st = E.newGame('corrego', { deck: [], hands: { A: [], B: [] }, threats: ['capim', 'capim', 'capim', 'capim', 'capim'] });
  st.b = spec.map(x => x === '.' ? { k: 'empty', c: null, epi: null } : x === 'g' ? { k: 'grass', c: null, epi: null } : x === 'r' ? { k: 'rock', c: null, epi: null } : { k: 'plant', c: x, epi: null });
  return st;
};

test('deck keeps the balanced role mix 6/5/4/4/3', () => {
  const by = r => E.fullDeck().filter(c => PLANTS.find(p => p.id === c).role === r).length;
  assert.deepEqual([by('pioneira'), by('grande'), by('frutifera'), by('epifita'), by('palmeira')], [6, 5, 4, 4, 3]);
});
test('every scenario has valid squares, enough threats and star rules', () => {
  for (const s of SCENARIOS) {
    assert.ok(s.threats.length >= s.rounds, s.id);
    for (const i of [...s.grass, ...s.rock]) assert.ok(i >= 0 && i < 9, s.id);
    assert.ok(s.stars[1] && s.stars[2] && s.stars[3], s.id);
  }
});
test('placement rules', () => {
  const st = board(['.', '.', '.', '.', 'embauba', '.', 'g', '.', 'r']);
  assert.ok(E.valid(st, 'aroeira', 0)); // pioneer anywhere empty
  assert.ok(!E.valid(st, 'aroeira', 6)); // not on grass
  assert.ok(!E.valid(st, 'aroeira', 8)); // not on rock
  assert.ok(E.valid(st, 'ipe-amarelo', 1)); // big tree next to pioneer
  assert.ok(!E.valid(st, 'ipe-amarelo', 0)); // no pioneer next to it
  assert.ok(E.valid(st, 'jeriva', 6)); // palm on grass
  assert.ok(!E.valid(st, 'jeriva', 8)); // palm not on rock
  assert.ok(!E.valid(st, 'cravo-do-mato', 4)); // epiphyte only on big tree
  assert.ok(E.valid(st, 'pitanga', 3)); // fruit next to a plant
  assert.ok(!E.valid(st, 'pitanga', 0));
});
test('grass spreads only to unprotected empty squares', () => {
  const st = board(['g', '.', '.', '.', 'embauba', '.', '.', '.', '.']);
  assert.deepEqual(E.threatTargets(st, 'capim'), []); // 1 and 3 are next to the embaúba
  const st2 = board(['g', '.', '.', '.', '.', '.', '.', '.', 'r']);
  assert.deepEqual(E.threatTargets(st2, 'capim').sort(), [1, 3]);
});
test('drought wilts fruit trees without a big tree, jataí protects', () => {
  const st = board(['pitanga', 'ipe-roxo', '.', 'jabuticaba', '.', '.', '.', '.', '.']);
  assert.deepEqual(E.threatTargets(st, 'seca'), [3]);
  st.jatai = true;
  assert.deepEqual(E.threatTargets(st, 'seca'), []);
});
test('combos: hummingbird recharges powers, toucan sprouts a pioneer', () => {
  const st = board(['ipe-roxo', 'embauba', 'ipe-amarelo', '.', '.', '.', 'g', '.', '.']);
  st.b[0].epi = 'cravo-do-mato'; st.pow = { A: false, B: false };
  st.hands.A = ['cravo-do-mato'];
  const r = E.play(st, 'A', 0, 2);
  assert.ok(r.got.includes('beija')); assert.deepEqual(st.pow, { A: true, B: true });
  st.hands.A = ['jeriva'];
  const r2 = E.play(st, 'A', 0, 3);
  assert.ok(r2.got.includes('tucano')); assert.equal(E.forestN(st), 5); // 4 played + 1 sprouted
});
test('illegal moves are refused', () => {
  const st = board(['.', '.', '.', '.', '.', '.', '.', '.', '.']);
  st.hands.A = ['ipe-amarelo'];
  assert.throws(() => E.play(st, 'A', 0, 4));
});
test('roots power blocks once', () => {
  const st = E.newGame('fogo', { threats: ['capim', 'capim', 'capim', 'capim', 'capim'] });
  E.endRound(st, true);
  assert.throws(() => E.endRound(st, true));
});
test('scripted tutorial is playable and ends in a 3-star puzzle', () => {
  const st = E.newGame(TUT_SETUP.scen, { roleA: 'roots', deck: TUT_SETUP.deck, hands: TUT_SETUP.hands, threats: TUT_SETUP.threats });
  for (const s of TUT) {
    if (s.w === 'play' || s.w === 'bot') { const who = s.w === 'play' ? 'A' : 'B'; E.play(st, who, st.hands[who].indexOf(s.card), s.cell); }
    if (s.w === 'threat') E.endRound(st, !!s.mustBlock);
  }
  // final round: big tree on 7, then epiphyte on it -> hummingbird -> 3 stars
  E.play(st, 'A', st.hands.A.indexOf('ipe-roxo'), 7);
  E.play(st, 'B', st.hands.B.indexOf('cravo-do-mato'), 7);
  E.endRound(st, false);
  assert.equal(E.stars(st), 3);
});
test('balance: every scenario is winnable, none is trivial, harder = fewer 3 stars', () => {
  const rate = {};
  for (const s of SCENARIOS) {
    const r = simulate(s.id, 300);
    rate[s.id] = r.pct[3];
    assert.ok(r.pct[3] >= 1, `${s.id}: bots never get 3 stars`);
    assert.ok(r.pct[3] <= 80, `${s.id}: too easy (${r.pct[3]}% 3 stars)`);
  }
  const avg = d => { const l = SCENARIOS.filter(s => s.difficulty === d).map(s => rate[s.id]); return l.reduce((a, b) => a + b, 0) / l.length; };
  assert.ok(avg('easy') > avg('medium') && avg('medium') > avg('hard'), JSON.stringify(rate));
});
