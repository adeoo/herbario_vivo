// Bots that play the forest for many days, to check the balance (used by tools/sim.js and the tests).
import * as E from './engine.js';
import { FAMILY, ANIMALS } from '../data/forest.js';

const ALL = Object.keys(FAMILY);
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// style: 'random' puts seeds anywhere. 'planner' puts a seed where an animal would come, and makes giants.
export function play(style, days, seed = 1, walkEvery = 3) {
  const rnd = rng(seed), known = ['pitanga', 'ipe-amarelo', 'quaresmeira', 'jabuticaba'], f = E.newForest('sim');
  E.addSeed(f, 'pitanga', 'c', 3); E.addSeed(f, 'ipe-amarelo', 'c', 3); E.addSeed(f, 'quaresmeira', 'c', 3); E.addSeed(f, 'quaresmeira', 's', 3); E.addSeed(f, 'jabuticaba', 't', 3);
  const log = [];
  for (let d = 1; d <= days; d++) {
    if (d % walkEvery === 0) { const p = ALL[Math.floor(rnd() * ALL.length)]; if (!known.includes(p)) known.push(p); E.addSeed(f, p, 'c', 3); }
    if (style === 'planner') for (let g; (g = E.giantSpots(f)[0]) && f.trees.filter(t => t.big).length < f.lands.length * 1.5;) E.makeGiant(f, g.x, g.y);
    while (E.canOpen(f)) { const n = E.nextLands(f); E.openLand(f, n[Math.floor(rnd() * n.length)]); }
    for (const key of Object.keys(f.bag).sort(() => rnd() - 0.5)) {
      const [p, k] = key.split(':');
      while (f.bag[key]) {
        const cells = style === 'planner' ? E.hints(f, p, k) : emptyCells(f, p);
        if (!cells.length) break;
        let best = cells[Math.floor(rnd() * cells.length)];
        if (style === 'planner') for (const c of cells) { c.s = c.animals * 10 + friends(f, p, c) + rnd(); if (c.s > (best.s ?? -1)) best = c; }
        E.plant(f, p, k, best.x, best.y);
      }
    }
    log.push({ day: d, lands: f.lands.length, life: E.life(f), animals: f.homes.length, kinds: f.seen.length, spare: E.seedCount(f), trees: f.trees.length });
    E.newDay(f, known, rnd); E.collect(f, known, f.homes, rnd);
  }
  return { f, log };
}
function emptyCells(f, p) {
  const out = [];
  for (const l of f.lands) { const [lx, ly] = l.split(',').map(Number); for (let x = lx * 5; x < lx * 5 + 5; x++) for (let y = ly * 5; y < ly * 5 + 5; y++) if (E.canPlant(f, p, x, y)) out.push({ x, y }); }
  return out;
}
function friends(f, p, c) {
  let n = 0;
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) { const t = E.treeAt(f, c.x + x, c.y + y); if (t) n += t.p === p && !t.big ? 2.5 : FAMILY[t.p] === FAMILY[p] ? 1.5 : 0.5; }
  return n;
}
export function report(days = 60, runs = 6) {
  const out = [];
  for (const style of ['random', 'planner']) for (const d of [3, 7, 14, 30, days]) {
    const rs = Array.from({ length: runs }, (_, i) => play(style, d, i + 1).log.at(-1));
    const avg = k => +(rs.reduce((a, r) => a + r[k], 0) / runs).toFixed(1);
    out.push({ style, day: d, lands: avg('lands'), life: avg('life'), trees: avg('trees'), animals: avg('animals'), kinds: avg('kinds') + '/' + ANIMALS.length, spare: avg('spare') });
  }
  return out;
}
