// Bots that play the forest for a whole year, to check the balance (used by tools/sim-forest.js and the tests).
// How many trees a person meets on a walk is a guess (RATE), kept low on purpose: plants are hard to find in the city.
import * as E from './engine.js';
import * as D from '../data/forest.js';
import { plantById } from '../data/plants.js';
import { MORE_PLANTS } from '../data/plants-76.js';
import { stampsOf } from '../data/seasons.js';
const { FAMILY, FREQ, ANIMALS, animalById } = D;

const ALL = Object.keys(FAMILY);
const RATE = { A: 0.175, B: 0.075, C: 0.025, D: 0.0075 };   // new trees of each plant, per person and walk
const NEW = new Set(MORE_PLANTS.map(p => p.id)), NEW_RATE = 0.35;        // the plants of January 2027 are met less often (also a guess)
const OTHER = 0.7;                                          // plants without a card, per person and walk
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const poisson = (l, rnd) => { let k = 0, q = rnd(); const p = Math.exp(-l); while (q > p) { q *= rnd(); k++; } return k; };

// The ways to play. random: anywhere. mono: only clumps of one kind. giants: turns everything into giants.
// planner: reads the wishes, puts each seed where an animal would come, makes the giants that help.
export const STYLES = ['random', 'mono', 'giants', 'planner'];
//   walks    walks a week for each person (0 = never leaves the house)
//   people   1 = the partner never plays
//   street   only this many trees exist for them (the same street for ever), 0 = new places
export function play(style, days, seed = 1, { walks = 2, people = 2, street = 0, start = '2027-01-04' } = {}) {
  const rnd = rng(seed * 7919 + 3), f = E.newForest(start), log = [], news = [], pick = l => l[Math.floor(rnd() * l.length)];
  let nextFind = 1;
  const newTree = p => ({ p, lat: -23.5 - rnd() * 0.2, lng: -46.6 - rnd() * 0.2 }), weight = p => RATE[FREQ[p]] * (NEW.has(p) ? NEW_RATE : 1);
  const anyPlant = () => { let r = rnd() * ALL.reduce((a, p) => a + weight(p), 0); return ALL.find(p => (r -= weight(p)) < 0) || ALL[0]; };
  const known = Array.from({ length: street }, () => newTree(anyPlant()));
  const walk = () => {
    const who = Array.from({ length: people }, (_, i) => 'ab'[i]).filter(() => rnd() < walks / 7); if (!who.length) return [];
    const together = who.length === 2, finds = [], m = +f.date.slice(5, 7);
    const see = (t, u) => {
      const months = plantById[t.p].months, stages = stampsOf(t.p).filter(s => s === 'le' || (s === 'fl' ? months.flower : months.fruit).includes(m));
      for (const id of together ? who : [u]) finds.push({ id: 'n' + nextFind++, user_id: id, plant_id: t.p, lat: t.lat, lng: t.lng, together, stage: stages.at(-1), day: f.date, created_at: f.date + 'T12:00:00' });
    };
    for (const u of together ? [who[0], who[0]] : who) {
      if (street) { for (const t of known) if (rnd() < 0.3) see(t, u); } else for (const p of ALL) for (let i = poisson(weight(p), rnd); i--;) { const t = newTree(p); known.push(t); see(t, u); }
      if (!street && known.length && rnd() < 0.5) see(pick(known), u);        // sometimes the same tree again
      for (let i = poisson(OTHER, rnd); i--;) finds.push({ id: 'n' + nextFind++, user_id: u, plant_id: 'other', group: rnd() < 0.7 ? 'alien' : 'native', name: 'x' + Math.floor(rnd() * 40), day: f.date, created_at: f.date + 'T12:00:00' });
    }
    return finds;
  };
  const free = p => f.lands.flatMap(E.landCells).filter(([x, y]) => E.canPlant(f, p, x, y)).map(([x, y]) => ({ x, y }));
  const mark = (what, n = 1) => { for (let i = 0; i < n; i++) news.push([f.day, what]); };

  for (let d = 1; d <= days; d++) {
    const had = E.seedCount(f), lands = f.lands.length; let put = 0, kept = new Set();
    for (const r of E.claimFinds(f, walk())) { if (r.level) mark(r.level === 1 ? 'card' : 'level'); if (r.stamp) mark('stamp'); if (r.ring) mark('ring'); if (r.first) mark('page'); }
    if (E.takeWeek(f, rnd)) mark('week');
    if (style === 'giants') for (let g; (g = E.giantSpots(f)[0]);) E.makeGiant(f, g.x, g.y, g.tri);
    if (style === 'planner') for (const g of E.giantSpots(f)) {   // only giants that make the forest livelier
      if (g.p === 'embauba' && !f.seen.includes('preguica')) continue;
      const was = { trees: f.trees, homes: f.homes, seen: f.seen.slice(), bag: { ...f.bag } }, life = E.life(f);
      if (E.makeGiant(f, g.x, g.y, g.tri) && E.life(f) <= life) Object.assign(f, was);
    }
    if (style === 'planner') { kept = aim(f); swapSpare(f); for (const h of f.homes) if (!f.seen.includes(h.a) && E.canHurry(f, h)) E.hurry(f, h.t); }
    const plantAll = () => {
      for (const key of Object.keys(f.bag).sort((a, b) => b.endsWith(':a') - a.endsWith(':a') || rnd() - 0.5)) {
        const [p, k] = key.split(':');
        // a planner keeps one special seed for the wishes that ask for it
        if (style === 'planner' && f.bag[key] <= 2 && ((k === 't' && missing(f, ['boto', 'peixeboi'])) || (k === 's' && missing(f, ['bugio'])) || (D.isRare(p) && missing(f, ['peixeboi'])))) continue;
        while (f.bag[key]) {
          const cells = (style === 'planner' ? E.hints(f, p, k) : free(p)).filter(c => FAMILY[p] === 'air' || !kept.has(c.x + ',' + c.y));
          if (!cells.length) break;
          let best = pick(cells);
          if (style !== 'random') for (const c of cells) { c.s = (c.who || []).reduce((a, w) => a + (f.seen.includes(w) ? 10 : 30), 0) + friends(f, p, c, style) + rnd(); if (c.s > (best.s ?? -1)) best = c; }
          if (!E.plant(f, p, k, best.x, best.y)) break; put++;
        }
      }
    };
    plantAll();
    while (E.canOpen(f) || (style === 'planner' && f.honey >= E.landPrice(f) + 10)) {
      const n = E.nextLands(f), open = E.openAnimals(f), has = f.lands.map(E.landType);
      const wish = style === 'planner' ? n.filter(k => ANIMALS.some(a => a.land === E.landType(k) && open.has(a.id) && !f.seen.includes(a.id) && has.filter(t => t === a.land).length < 3)) : [];
      const south = style === 'planner' && !wish.length && !has.includes('coast') ? [n.slice().sort((a, b) => E.landCentre(b)[1] - E.landCentre(a)[1])[0]] : n;
      E.openLand(f, pick(wish.length ? wish : south), true); plantAll();
    }
    mark('land', f.lands.length - lands);
    const r = E.newDay(f, undefined, rnd); mark('animal', r.first.length); mark('chapter', r.chapters.length); if (r.guest) mark('guest'); if (r.letter) mark('letter'); if (r.week?.reward) mark('week');
    E.collect(f, style === 'planner' ? E.bestGifts(f) : E.offers(f).slice(0, f.picks), rnd);
    log.push({ day: d, lands: f.lands.length, life: E.life(f), animals: f.homes.length, kinds: f.seen.length, spare: E.seedCount(f), trees: f.trees.length, planted: put, had, honey: f.honey, points: f.points, cards: E.owned(f).length, anc: E.owned(f).filter(p => E.level(f, p) === 3).length, found: f.found.length, chapter: f.chapter });
  }
  return { f, log, news };
}
const missing = (f, list) => { const open = E.openAnimals(f); return list.some(a => open.has(a) && !f.seen.includes(a)); };
function friends(f, p, c, style) {
  let n = 0;
  for (const [a, b] of E.DIRS) { const t = E.treeAt(f, c.x + a, c.y + b); if (t) n += t.p === p && !t.big ? 2.5 : style === 'giants' ? 0 : FAMILY[t.p] === FAMILY[p] ? 1.5 : 0.5; }
  return n;
}
function swapSpare(f) {
  for (const key of Object.keys(f.bag)) { const [p, k] = key.split(':'); while (k !== 'a' && E.seedCount(f) > 40 && f.bag[key] >= (k === 'c' ? 3 : 5)) if (!E.swap(f, p, k, 'honey')) break; }
  if (E.seedCount(f) < 12) return;
  for (const key of Object.keys(f.bag)) { const [p, k] = key.split(':'); if (k !== 'c' || f.bag[key] < 5) continue; const to = E.swapTo(f, p).sort((a, b) => (f.bag[a + ':c'] || 0) - (f.bag[b + ':c'] || 0))[0]; if (to) E.swap(f, p, k, to); }
}

// A planner reads the wish of the animals it has not met, picks the best spot, and keeps its free tiles for them.
const HARD = ['preguica', 'anta', 'boto', 'bugio', 'lontra', 'parda', 'peixeboi', 'onca', 'coruja', 'garca', 'teiu', 'quati'];
const GROUND = ['water', 'pond', 'flog', 'rock', 'log', 'sea', 'blooms'];
const isHomeFor = (a, t) => { const h = a.home; return !h ? !t.big : h === 'anc' ? t.k === 'a' : h === 'giant' ? t.big && t.k !== 'a' : !t.big && (h === 'fruit' ? E.isFruit(t) : h === 'flower' ? E.isFlower(t) : h === 'rare' ? D.isRare(t.p) : h === 'palm' ? D.PALMS.includes(t.p) : h === 'ants' ? t.p === 'embauba' : t.p === h); };
function needs(a) {   // one test for each neighbour the wish asks for
  const n = a.near, out = [], add = (k, fn) => { for (let i = 0; i < (n[k] || 0); i++) out.push(fn); };
  add('twin', t => t.k === 't'); add('strong', t => t.k === 's'); add('fruit', E.isFruit); add('flower', E.isFlower); add('giant', t => t.big);
  while (out.length < Math.max(n.any || 0, n.kinds || 0)) out.push(() => true);
  return out;
}
function spot(f, a, t) {
  const mine = new Set(E.cellsOf(t).map(String)), cells = new Map(), ground = {}, soil = [];
  for (const [x, y] of E.cellsOf(t)) for (const [i, j] of E.DIRS) { const c = [x + i, y + j]; if (!mine.has(String(c)) && E.isOpen(f, ...c)) cells.set(String(c), c); }
  for (const c of cells.values()) { const o = E.treeAt(f, ...c), g = E.terrain(...c); if (o || g === 'soil') soil.push([c, o]); else ground[g] = (ground[g] || 0) + 1; }
  if (GROUND.some(g => (a.near[g] || 0) > (ground[g] || 0))) return null;
  const used = new Set(), kinds = new Set([t.p]), miss = [];
  for (const need of needs(a)) { const hit = soil.find(([, o]) => o && !used.has(o) && need(o) && !(a.near.kinds && kinds.has(o.p))); if (hit) { used.add(hit[1]); kinds.add(hit[1].p); } else miss.push(need); }
  const free = soil.filter(s => !s[1]).map(s => s[0]), dig = soil.filter(([, o]) => o && !o.big && !used.has(o) && !f.homes.some(h => h.t === o.id)).map(s => s[1]);
  return free.length + dig.length < miss.length ? null : { miss, free, dig, kinds, cost: miss.length + Math.max(0, miss.length - free.length) * 0.6 };
}
function aim(f) {
  const kept = new Set(), open = E.openAnimals(f), seeds = () => Object.keys(f.bag).map(k => k.split(':')).filter(([p, k]) => k !== 'a' && FAMILY[p] !== 'air').sort((a, b) => worth(a) - worth(b));
  for (const id of HARD) {
    const a = animalById[id]; if (!open.has(id) || f.seen.includes(id) || f.homes.some(h => h.a === id)) { for (const h of f.homes) if (h.a === id) for (const c of E.cellsOf(f.trees.find(t => t.id === h.t))) kept.add(String(c)); continue; }
    let best = null; const consider = (s, extra) => { if (s && (!best || s.cost + extra.cost < best.cost)) best = { ...s, ...extra, cost: s.cost + extra.cost }; };
    for (const t of f.trees) if (isHomeFor(a, t) && !kept.has(t.x + ',' + t.y)) consider(spot(f, a, t), { t, cost: 0 });
    if (a.home === 'rare' && !seeds().some(([p]) => D.isRare(p))) { const o = f.trees.find(t => D.isRare(t.p) && !t.big); if (o) E.digUp(f, o.id); }   // it moves its rare tree
    const own = !['giant', 'anc'].includes(a.home) && seeds().find(([p, k]) => isHomeFor(a, { p, k }));
    if (own) for (const key of f.lands) for (const [x, y] of E.landCells(key)) {
      const o = E.treeAt(f, x, y);
      if (kept.has(x + ',' + y) || E.terrain(x, y) !== 'soil' || (o && (o.big || D.isRare(o.p) || f.homes.some(h => h.t === o.id)))) continue;
      consider(spot(f, a, { x, y, p: own[0] }), { t: null, x, y, move: o, cost: o ? 2 : 1 });
    }
    if (!best) continue;
    if (!best.t && best.move) E.digUp(f, best.move.id);
    if (!best.t) best.t = E.plant(f, own[0], own[1], best.x, best.y)?.tree;
    if (!best.t) continue;
    for (const c of E.cellsOf(best.t)) kept.add(String(c));
    for (const need of best.miss) {
      const s = seeds().find(([p, k]) => need({ p, k }) && !(a.near.kinds && best.kinds.has(p))); if (!s) continue;
      let c = best.free.pop(); if (!c && best.dig.length) { const o = best.dig.pop(); E.digUp(f, o.id); c = [o.x, o.y]; }
      if (!c) break;
      if (E.plant(f, ...s, ...c)) best.kinds.add(s[0]);
    }
    best.free.forEach(c => kept.add(String(c)));
  }
  return kept;
}
const worth = ([p, k]) => (D.isRare(p) ? 4 : 0) + (k === 't' ? 2 : k === 's' ? 1 : 0);

// Longest wait, in days, between two pieces of news (all kinds of news, or only some).
export function longestWait(news, days, kinds, from = 0) {
  let last = from, best = 0;
  for (const [d] of news.filter(n => n[0] > from && (!kinds || kinds.includes(n[1])))) { best = Math.max(best, d - last); last = d; }
  return Math.max(best, days - last);
}
export const MARKS = [7, 14, 30, 60, 120, 180, 270, 365];
export function report({ styles = STYLES, days = 365, runs = 3, ...how } = {}) {
  const out = [];
  for (const style of styles) {
    const games = Array.from({ length: runs }, (_, i) => play(style, days, i + 1, how)), avg = fn => +(games.reduce((a, g) => a + fn(g), 0) / runs).toFixed(1);
    for (const d of [...MARKS.filter(m => m < days), days]) {
      const at = k => avg(g => g.log[d - 1][k]);
      out.push({ style, day: d, animals: at('kinds'), living: at('animals'), cards: at('cards'), anc: at('anc'), pieces: at('lands'), trees: at('trees'), found: at('found'), honey: at('honey'), points: at('points'), spare: at('spare'), planted: avg(g => g.log.slice(0, d).reduce((a, o) => a + o.planted, 0) / d), wait: avg(g => longestWait(g.news.filter(n => n[0] <= d), d)), waitBig: avg(g => longestWait(g.news.filter(n => n[0] <= d), d, ['animal', 'card', 'level', 'chapter', 'land'])) });
    }
  }
  return out;
}
