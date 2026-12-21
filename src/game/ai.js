// ============================================================
//  BOT partner + balance simulator.
//  The same bot plays as your partner in practice games and
//  plays itself thousands of times in `npm run sim`.
// ============================================================
import { roleOf } from '../data/plants.js';
import {
  ADJ, isRole, clone, protectedCell, validCells, play, swapCard, threatTargets, endRound,
  forestN, grassN, rootsPlayer, newGame, stars, currentThreat
} from './engine.js';

export function evaluate(st) {
  let v = forestN(st) + st.animals.length * 3 - grassN(st) * 1.3;
  for (let i = 0; i < 9; i++) {
    const x = st.b[i];
    if (x.k === 'empty' && protectedCell(st, i) && ADJ(i).some(j => st.b[j].k === 'grass')) v += 0.6;
    if (isRole(x, 'grande')) v += 0.4;
    if (isRole(x, 'frutifera') && !st.jatai && !ADJ(i).some(j => isRole(st.b[j], 'grande'))) v -= 0.7;
  }
  return v;
}

export function bestMove(st, who, filter, rand = Math.random) {
  let best = null;
  st.hands[who].forEach((c, hi) => {
    if (filter && !filter(c)) return;
    validCells(st, c).forEach(i => {
      const s2 = clone(st);
      play(s2, who, hi, i);
      const v = evaluate(s2) + rand() * 0.05;
      if (!best || v > best.v) best = { hi, i, v, c };
    });
  });
  return best;
}

export const isExtraCard = c => ['frutifera', 'epifita'].includes(roleOf(c));

// One bot turn: plays its best card (or swaps), maybe uses Flowers power.
export function botTurn(st, who, rand = Math.random) {
  const m = bestMove(st, who, null, rand);
  if (!m) { const c = st.hands[who][0]; swapCard(st, who, 0); return { swap: true, c }; }
  const r = play(st, who, m.hi, m.i);
  if (st.pow[who] && st.roles[who] === 'flowers') {
    const m2 = bestMove(st, who, isExtraCard, rand);
    const now = evaluate(st);
    if (m2 && (m2.v - now >= 2 || st.round >= st.rounds - 1) && m2.v > now) {
      st.pow[who] = false;
      r.extra = play(st, who, m2.hi, m2.i);
    }
  }
  return r;
}

// Should the Roots player block this round's threat?
export function botWantsBlock(st) {
  const th = currentThreat(st);
  if (!th || th === 'calmo' || !st.pow[rootsPlayer(st)]) return false;
  const hit = threatTargets(st, th).length;
  return hit >= 2 || (hit >= 1 && st.round >= st.rounds - 1);
}

export function simulate(scenId, n = 1000, opt = {}) {
  const res = { n, stars: [0, 0, 0, 0], animals: {}, avgForest: 0 };
  for (let g = 0; g < n; g++) {
    const st = newGame(scenId, { roleA: opt.roleA, rand: opt.rand });
    if (opt.noPowers) st.pow = { A: false, B: false };
    while (!st.over) {
      botTurn(st, 'A', opt.rand); botTurn(st, 'B', opt.rand);
      endRound(st, botWantsBlock(st));
    }
    res.stars[stars(st)]++;
    res.avgForest += forestN(st) / n;
    st.animals.forEach(a => (res.animals[a] = (res.animals[a] || 0) + 1));
  }
  res.pct = res.stars.map(x => Math.round((100 * x) / n));
  return res;
}
