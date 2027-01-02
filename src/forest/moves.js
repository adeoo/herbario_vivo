// Everything a player can do in the forest, as small moves that can be written down, sent and played again.
// When both partners play at once, the second phone puts its moves on top of the newest forest (see sync.js).
// So a move names places (x, y), never tree numbers: numbers can differ between two phones, places cannot.
// A move answers null or false when it is not possible (any more), and then it changes nothing.
import * as E from './engine.js';

// Luck that comes out the same when a move is played again.
export function luck(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
// Both phones may wake the same forest at the same moment: the same day brings the same surprises.
const daySeed = (f, day) => [...`${day}:${f.day}:${f.nextId}`].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

export const MOVES = {
  plant: (f, p, k, x, y) => E.plant(f, p, k, x, y),
  digUp: (f, p, x, y) => { const t = E.treeAt(f, x, y); return t?.p === p ? E.digUp(f, t.id) : null; },
  useHoney: (f, x, y) => { const t = E.treeAt(f, x, y); return t ? E.useHoney(f, t.id) : null; },
  hurry: (f, a, x, y) => { const t = E.treeAt(f, x, y); return t && f.homes.some(h => h.t === t.id && h.a === a) ? E.hurry(f, t.id) : null; },
  swap: (f, p, k, to) => E.swap(f, p, k, to),
  makeGiant: (f, x, y, tri) => E.makeGiant(f, x, y, tri),
  // price = the honey the player agreed to. If it costs more by now, ask again instead of just taking it.
  openLand: (f, key, price) => (E.landPrice(f) > price ? null : E.openLand(f, key, true)),
  // gifts = [[animal, x, y], ...]
  collect: (f, gifts, seed) => {
    const homes = gifts.map(([a, x, y]) => { const t = E.treeAt(f, x, y); return t && f.homes.find(h => h.t === t.id && h.a === a && h.gift); }).filter(Boolean);
    return homes.length ? E.collect(f, homes, luck(seed)) : null;
  },
  takeWeek: (f, seed) => E.takeWeek(f, luck(seed)),
  buyDecor: (f, id) => E.buyDecor(f, id),
  putDecor: (f, id, x, y) => E.putDecor(f, id, x, y),
  takeDecor: (f, x, y) => E.takeDecor(f, x, y),
  deck: (f, p, on) => (f.deck.includes(p) === on ? null : E.toggleDeck(f, p)),
  // The morning is remembered, so the partner who opens the game later still gets today's letter.
  wake: (f, day, skip = 0) => {
    if (E.daysBetween(f.date, day) <= 0) return null;
    if (skip > (f.skip || 0)) f.skip = skip;
    const r = E.newDay(f, day, luck(daySeed(f, day)));
    f.news = { day, r: JSON.parse(JSON.stringify(r)) };
    return r;
  },
  wakeCard: (f, p, user, finds) => E.wakeCard(f, p, user, finds),
  claim: (f, finds) => { const got = E.claimFinds(f, finds); return got.length ? got : null; }
};
// Quiet moves: nobody needs to hear that the partner's phone already did them.
export const QUIET = ['wake', 'claim', 'deck', 'collect', 'takeWeek', 'wakeCard'];

export function play(f, name, args) { return MOVES[name](f, ...args) || null; }
