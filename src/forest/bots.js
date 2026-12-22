// Bots that play the forest for many days, to check the balance (used by tools/sim.js and the tests).
import * as E from './engine.js';
import { FAMILY, ANIMALS } from '../data/forest.js';

const ALL = Object.keys(FAMILY);
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The ways to play. random: anywhere. mono: only one kind of clump, never mixes. giants: turns everything into giants.
// planner: puts each seed where an animal would come, and makes some giants.
export const STYLES = ['random', 'mono', 'giants', 'planner'];
export function play(style, days, seed = 1, walkEvery = 3) {
  const rnd = rng(seed), known = ['pitanga', 'ipe-amarelo', 'quaresmeira', 'jabuticaba'], f = E.newForest('sim');
  E.addSeed(f, 'pitanga', 'c', 3); E.addSeed(f, 'ipe-amarelo', 'c', 3); E.addSeed(f, 'quaresmeira', 's', 3); E.addSeed(f, 'jabuticaba', 't', 3); const walk = p => f.found.push({ p, k: 'c' }); known.forEach(walk);
  const log = [];
  for (let d = 1; d <= days; d++) {
    const had = E.seedCount(f), before = f.lands.length + f.seen.length + f.trees.filter(t => t.big).length;
    if (walkEvery && d % walkEvery === 0) { const p = ALL[Math.floor(rnd() * ALL.length)]; if (!known.includes(p)) known.push(p); E.addSeed(f, p, 'c', 3); walk(p); }
    if (style === 'giants') for (let g; (g = E.giantSpots(f)[0]);) E.makeGiant(f, g.x, g.y, g.tri);
    if (style === 'planner') for (const g of E.giantSpots(f)) {   // only giants that make the forest livelier
      const was = { trees: f.trees, homes: f.homes, seen: f.seen.slice(), bag: { ...f.bag } }, life = E.life(f);
      if (E.makeGiant(f, g.x, g.y, g.tri) && E.life(f) <= life) Object.assign(f, was);
    }
    let put = 0;
    const plantAll = () => {
      for (const key of Object.keys(f.bag).sort(() => rnd() - 0.5)) {
        const [p, k] = key.split(':');
        while (f.bag[key]) {
          const cells = style === 'planner' ? E.hints(f, p, k) : emptyCells(f, p);
          if (!cells.length) break;
          let best = cells[Math.floor(rnd() * cells.length)];
          if (style !== 'random') for (const c of cells) { c.s = (style === 'planner' ? c.animals * 10 : 0) + friends(f, p, c, style) + rnd(); if (c.s > (best.s ?? -1)) best = c; }
          E.plant(f, p, k, best.x, best.y); put++;
        }
      }
    };
    plantAll();
    while (E.canOpen(f)) { const n = E.nextLands(f); 
      const wish = style === 'planner' ? n.filter(k => ANIMALS.some(a => a.land === E.landType(k) && !f.seen.includes(a.id))) : [], from = wish.length ? wish : n;   // a planner opens the land a new animal needs
      E.openLand(f, from[Math.floor(rnd() * from.length)]); plantAll(); }
    const now = f.lands.length + f.seen.length + f.trees.filter(t => t.big).length;
    log.push({ day: d, lands: f.lands.length, life: E.life(f), animals: f.homes.length, kinds: f.seen.length, spare: E.seedCount(f), trees: f.trees.length, planted: put, fresh: now > before, had });
    E.newDay(f, known, rnd); E.collect(f, known, f.homes, rnd);
  }
  return { f, log };
}
const emptyCells = (f, p) => f.lands.flatMap(E.landCells).filter(([x, y]) => E.canPlant(f, p, x, y)).map(([x, y]) => ({ x, y }));
function friends(f, p, c, style) {
  let n = 0;
  for (const [a, b] of E.DIRS) { const t = E.treeAt(f, c.x + a, c.y + b); if (t) n += t.p === p && !t.big ? 2.5 : style === 'giants' ? 0 : FAMILY[t.p] === FAMILY[p] ? 1.5 : 0.5; }
  return n;
}
// Longest wait, in days, without new land, a new kind of animal or a new giant.
export function longestWait(log, from = 0) { let best = 0, n = 0; for (const l of log.slice(from)) { n = l.fresh ? 0 : n + 1; best = Math.max(best, n); } return best; }
export function report({ styles = STYLES, days = [7, 30, 90], runs = 3, walkEvery = 3 } = {}) {
  const out = [];
  for (const style of styles) {
    const logs = Array.from({ length: runs }, (_, i) => play(style, days.at(-1), i + 1, walkEvery).log);
    for (const d of days) {
      const avg = fn => +(logs.reduce((a, l) => a + fn(l), 0) / runs).toFixed(1);
      out.push({ style, walkEvery, day: d, pieces: avg(l => l[d - 1].lands), life: avg(l => l[d - 1].life), animals: avg(l => l[d - 1].animals), kinds: avg(l => l[d - 1].kinds) + '/' + ANIMALS.length, spare: avg(l => l[d - 1].spare), planted: avg(l => l.slice(0, d).reduce((a, o) => a + o.planted, 0) / d), wait: avg(l => longestWait(l.slice(0, d))) });
    }
  }
  return out;
}
