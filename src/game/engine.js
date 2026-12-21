// ============================================================
//  CLAREIRA ENGINE: pure game rules, no screen code.
//  Works in the browser and in Node (tests + balance simulator).
//  Players are 'A' (you) and 'B' (partner or bot).
// ============================================================
import { PLANTS, roleOf } from '../data/plants.js';
import { scenarioById, ANIMALS, TOUCAN_SPROUT } from '../data/clareira.js';

export const N = 9;
export const ADJ = i => [i - 3, i + 3, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].filter(j => j >= 0 && j < N);
const cells = () => [...Array(N).keys()];

export const isRole = (cell, r) => cell.k === 'plant' && roleOf(cell.c) === r;
export const clone = st => JSON.parse(JSON.stringify(st));

// small seeded random generator so games and tests can be replayed
export function rng(seed = Date.now()) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function shuffle(a, rand = Math.random) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function fullDeck() {
  return PLANTS.flatMap(p => Array(p.copies).fill(p.id));
}

export function newGame(scenId, opt = {}) {
  const s = scenarioById[scenId];
  if (!s) throw new Error('unknown scenario ' + scenId);
  const rand = opt.rand || Math.random;
  const b = cells().map(i => ({ k: s.rock.includes(i) ? 'rock' : s.grass.includes(i) ? 'grass' : 'empty', c: null, epi: null }));
  const st = {
    scen: scenId, b,
    deck: opt.deck ? opt.deck.slice() : shuffle(fullDeck(), rand),
    hands: { A: [], B: [] },
    threats: opt.threats ? opt.threats.slice() : shuffle(s.threats, rand).slice(0, s.rounds),
    rounds: s.rounds, round: 1,
    roles: { A: opt.roleA || 'roots', B: (opt.roleA || 'roots') === 'roots' ? 'flowers' : 'roots' },
    pow: { A: true, B: true },
    animals: [], jatai: false, events: [], over: false
  };
  if (opt.hands) st.hands = clone(opt.hands);
  else for (let k = 0; k < 3; k++) { st.hands.A.push(st.deck.shift()); st.hands.B.push(st.deck.shift()); }
  return st;
}

export const rootsPlayer = st => (st.roles.A === 'roots' ? 'A' : 'B');
export const protectedCell = (st, i) => ADJ(i).some(j => isRole(st.b[j], 'pioneira'));

// Where can card c go?
export function valid(st, c, i) {
  const cell = st.b[i], adj = ADJ(i).map(j => st.b[j]);
  switch (roleOf(c)) {
    case 'pioneira': return cell.k === 'empty';
    case 'grande': return cell.k === 'empty' && adj.some(x => isRole(x, 'pioneira'));
    case 'epifita': return isRole(cell, 'grande') && !cell.epi;
    case 'frutifera': return cell.k === 'empty' && adj.some(x => x.k === 'plant');
    case 'palmeira': return cell.k === 'empty' || cell.k === 'grass';
  }
  return false;
}
export const validCells = (st, c) => cells().filter(i => valid(st, c, i));

export function draw(st, who) { if (st.deck.length) st.hands[who].push(st.deck.shift()); }
export function refill(st, who) { while (st.hands[who].length < 3 && st.deck.length) draw(st, who); }

// Animal combos
export const COMBOS = {
  sabia: st => cells().some(i => isRole(st.b[i], 'frutifera') && ADJ(i).some(j => isRole(st.b[j], 'grande') && st.b[j].epi)),
  beija: st => cells().filter(i => st.b[i].epi).length >= 2,
  tucano: st => cells().some(i => isRole(st.b[i], 'palmeira') && ADJ(i).some(j => isRole(st.b[j], 'grande'))),
  jatai: st => cells().some(i => isRole(st.b[i], 'frutifera') && ADJ(i).some(j => isRole(st.b[j], 'frutifera'))),
  sagui: st => cells().filter(i => isRole(st.b[i], 'grande')).length >= 3
};

export function checkCombos(st) {
  const got = [];
  let again = true;
  while (again) {
    again = false;
    for (const a of ANIMALS) {
      if (st.animals.includes(a) || !COMBOS[a](st)) continue;
      st.animals.push(a); got.push(a); again = true;
      if (a === 'sabia') { draw(st, 'A'); draw(st, 'B'); }
      if (a === 'beija') { st.pow.A = true; st.pow.B = true; }
      if (a === 'jatai') st.jatai = true;
      if (a === 'tucano') {
        const empt = cells().filter(i => st.b[i].k === 'empty');
        const best = empt.filter(i => !protectedCell(st, i) && ADJ(i).some(j => st.b[j].k === 'grass'));
        const pick = (best.length ? best : empt)[0];
        if (pick !== undefined) { st.b[pick] = { k: 'plant', c: TOUCAN_SPROUT, epi: null }; st.events.push({ sprout: pick }); }
      }
    }
  }
  return got;
}

export function play(st, who, hi, i) {
  const c = st.hands[who][hi];
  if (c === undefined || !valid(st, c, i)) throw new Error('illegal move');
  st.hands[who].splice(hi, 1);
  if (roleOf(c) === 'epifita') st.b[i].epi = c; else st.b[i] = { k: 'plant', c, epi: null };
  const got = checkCombos(st);
  refill(st, who);
  return { c, i, got };
}

export function swapCard(st, who, hi) {
  const c = st.hands[who].splice(hi, 1)[0];
  st.deck.push(c); draw(st, who);
}

// What the threat WOULD hit (does not change the board)
export function threatTargets(st, th) {
  const out = [];
  if (th === 'capim') {
    for (const g of cells().filter(i => st.b[i].k === 'grass'))
      for (const j of ADJ(g)) if (st.b[j].k === 'empty' && !protectedCell(st, j) && !out.includes(j)) out.push(j);
  }
  if (th === 'seca' && !st.jatai) {
    for (const i of cells()) if (isRole(st.b[i], 'frutifera') && !ADJ(i).some(j => isRole(st.b[j], 'grande'))) out.push(i);
  }
  return out;
}

export function applyThreat(st, th) {
  const hit = threatTargets(st, th);
  if (th === 'capim') hit.forEach(j => (st.b[j] = { k: 'grass', c: null, epi: null }));
  if (th === 'seca') hit.forEach(j => (st.b[j] = { k: 'empty', c: null, epi: null }));
  return hit;
}

export const currentThreat = st => (st.round <= st.rounds ? st.threats[st.round - 1] : null);

// End of round: block (uses Roots power) or let the threat happen.
export function endRound(st, block = false) {
  const th = currentThreat(st);
  let hit = [];
  if (block) {
    const r = rootsPlayer(st);
    if (!st.pow[r]) throw new Error('roots power already used');
    st.pow[r] = false;
  } else hit = applyThreat(st, th);
  st.round++;
  if (st.round > st.rounds) st.over = true;
  return { th, hit, blocked: block };
}

export const forestN = st => st.b.filter(x => x.k === 'plant').length;
export const grassN = st => st.b.filter(x => x.k === 'grass').length;

export function stars(st) {
  const s = scenarioById[st.scen].stars;
  const f = forestN(st), a = st.animals.length;
  for (const n of [3, 2, 1]) if (f >= s[n].forest && a >= (s[n].animals || 0)) return n;
  return 0;
}
