// ============================================================
//  FOREST RULES. Pure logic: no screen, no server, so it can be tested.
//  Numbers and lists are in src/data/forest.js.
//
//  The land is made of hexagons. x and y are "axial" hexagon coordinates: the six neighbours
//  of a tile are in DIRS, and x + y/2 is how far right it is. Land opens in pieces of 7 tiles.
//
//  Seeds come in four kinds:
//   c  common  one of you found the tree
//   s  strong  you both found the SAME tree: grows the moment it is planted
//   t  twin    you found it together: counts as a fruit tree AND a flower tree
//   a  Ancestral  one for each card that reaches Ancestral: a tree of 3 tiles that grows at once
//
//  Days are calendar days. `f.date` is the last morning the forest woke up, `f.day` counts from 1.
// ============================================================
import * as D from '../data/forest.js';
import { FAMILY, ANIMALS, animalById, LIFE } from '../data/forest.js';
import { stampsOf } from '../data/seasons.js';
import { distKm } from '../data/zones.js';
import { cardOf } from '../data/others.js';

const START_LANDS = 3;
export const KINDS = ['c', 's', 't', 'a'];
const SAME_TREE_KM = 0.04;

// What a saved forest looks like. Raise it when that changes, and convert older forests in upgrade().
export const VERSION = 4;
export function upgrade(f) {
  if (f.v >= VERSION) return f;
  f.homes.forEach(h => (h.old = 1));   // 4: most animals ask for one tree more; who already lives here keeps the old wish
  f.woken ||= {}; f.v = VERSION;
  return f;
}
export function newForest(today = dateKey()) {
  const f = {
    v: VERSION, day: 1, date: today, honey: D.START_HONEY, bag: {}, trees: [], homes: [], lands: ['0,0', '1,0', '0,1'], seen: [], nextId: 1,
    found: [], done: {}, pages: {}, sleep: {}, alien: {}, points: 0, paid: 0, deck: [], picks: 0, chapter: 1, guests: {}, decor: [], box: {},
    c: { plant: 0, kinds: [], gifts: 0, trees: 0, stage: 0, other: 0, visit: 0 }, week: null, once: {}, woken: {}
  };
  for (const p of D.START_SEEDS) addSeed(f, p);
  newWeek(f);
  return f;
}
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const utc = k => Date.UTC(...k.split('-').map((n, i) => +n - (i === 1)));
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 86400000);
export const addDays = (k, n) => new Date(utc(k) + n * 86400000).toISOString().slice(0, 10);
const monthOf = k => +k.slice(5, 7);

// ---------- the land ----------
const hash = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
export const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const hexDist = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by), Math.abs(ax + ay - bx - by));
// A piece of land is a middle tile and the 6 around it. Pieces fit together without gaps.
export const landCentre = key => { const [i, j] = key.split(',').map(Number); return [2 * i - j, i + 3 * j]; };
export const landCells = key => { const [x, y] = landCentre(key); return [[x, y], ...DIRS.map(([a, b]) => [x + a, y + b])]; };
const landKeys = new Map();
export function landOf(x, y) {
  const c = x * 100003 + y;
  if (!landKeys.has(c)) landKeys.set(c, findLand(x, y));
  return landKeys.get(c);
}
function findLand(x, y) {
  const i = Math.round((3 * x + y) / 7), j = Math.round((2 * y - x) / 7);
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const [cx, cy] = landCentre(`${a},${b}`); if (hexDist(x, y, cx, cy) <= 1) return `${a},${b}`; }
}

// Rivers wind down the whole world, one every RIVER_GAP tiles. Each step goes to a touching tile, so a river never breaks.
const RIVER_GAP = 14, riverRows = new Map();
function riverAt(k, y) {
  if (y === 0) return 10 + 2 * RIVER_GAP * k; // counted in half tiles
  const id = k + ':' + y;
  if (!riverRows.has(id)) {
    const from = y > 0 ? y - 1 : y + 1; for (let r = Math.sign(y); r !== y; r += Math.sign(y)) riverAt(k, r);
    const at = riverAt(k, from), goal = 10 + 2 * RIVER_GAP * k + 4 * Math.sin(y * 0.42 + k * 2) - 4 * Math.sin(k * 2);
    riverRows.set(id, at + (at < goal ? 1 : -1));
  }
  return riverRows.get(id);
}
export function isRiver(x, y) { const h = 2 * x + y, k = Math.round((h - 10) / (2 * RIVER_GAP)); return riverAt(k, y) === h; }
// Where the river is on a row, in half tiles from the left (the screen draws one smooth line through these).
export const riverRow = (x, y) => riverAt(Math.round((2 * x + y - 10) / (2 * RIVER_GAP)), y);

const START = { '0,0': null, '1,0': 'blooms', '0,1': 'log' };
const FIRST = { '1,-1': 'hills', '-1,1': 'lake', '0,-1': 'oldwood' };   // every kind of land is close to the start
const COAST_ROW = 11;   // from this row down it is all beach and sea
const typeOf = new Map();
export function landType(key) {
  if (!typeOf.has(key)) {
    const [i, j] = key.split(',').map(Number);
    typeOf.set(key, key in START ? 'meadow' : landCells(key).some(([x, y]) => isRiver(x, y)) ? 'river' : landCentre(key)[1] >= COAST_ROW ? 'coast' : FIRST[key] || ['meadow', 'hills', 'oldwood', 'lake'][hash(i, j) % 4]);
  }
  return typeOf.get(key);
}
const ring = (key, n) => DIRS[(hash(...key.split(',').map(Number), 5) + n) % 6];
const oldTrees = key => { const [x, y] = landCentre(key); return [0, 3].map(n => { const [a, b] = ring(key, n); return [x + a, y + b]; }); };
const seenCells = new Map(); // the land never changes, so each tile is worked out once
// soil (free to plant) | water (river) | pond | flog (floating log in calm water) | rock | log | blooms (wildflowers) | sea
export function terrain(x, y) {
  const c = x + ',' + y;
  if (!seenCells.has(c)) seenCells.set(c, terrainOf(x, y));
  return seenCells.get(c);
}
function terrainOf(x, y) {
  const key = landOf(x, y), type = landType(key), [cx, cy] = landCentre(key), dx = x - cx, dy = y - cy;
  const is = n => { const [a, b] = ring(key, n); return a === dx && b === dy; };
  if (key in START) return START[key] && !dx && !dy ? START[key] : 'soil';
  if (type === 'river') return isRiver(x, y) ? 'water' : 'soil';
  if (type === 'hills') return is(0) || is(1) ? 'rock' : 'soil';
  if (type === 'coast') return (!dx && !dy) || is(0) || is(1) ? 'sea' : 'soil';
  if (type === 'lake') return !dx && !dy ? 'flog' : is(0) ? 'pond' : 'soil';
  if (type === 'oldwood') return is(1) ? 'log' : 'soil';
  return is(0) ? 'blooms' : 'soil';
}
const opened = new WeakMap();
export const isOpen = (f, x, y) => { let c = opened.get(f.lands); if (!c || c.n !== f.lands.length) opened.set(f.lands, (c = { n: f.lands.length, s: new Set(f.lands) })); return c.s.has(landOf(x, y)); };
export function nextLands(f) {
  const out = new Set();
  for (const k of f.lands) { const [i, j] = k.split(',').map(Number); for (const [a, b] of DIRS) { const n = `${i + a},${j + b}`; if (!f.lands.includes(n)) out.add(n); } }
  return [...out];
}

// ---------- trees ----------
// A giant covers three tiles that all touch each other: pointing down (tri 0) or up (tri 1).
const TRI = [[[0, 0], [1, 0], [0, 1]], [[1, 0], [0, 1], [1, 1]]];
export const cellsOf = t => (t.big ? TRI[t.tri || 0].map(([a, b]) => [t.x + a, t.y + b]) : [[t.x, t.y]]);
export const isFruit = t => FAMILY[t.p] === 'fruit' || both(t);
export const isFlower = t => FAMILY[t.p] === 'flower' || both(t);
const both = t => t.k === 't' || t.k === 'a' || t.airK === 't';
export const hasAnts = (f, t) => t.p === 'embauba' && t.grown && f.day - (t.d ?? -99) >= D.ANTS_DAYS;

function grid(f) {
  const g = new Map();
  for (const t of f.trees) for (const [x, y] of cellsOf(t)) g.set(x + ',' + y, t);
  return g;
}
const grids = new WeakMap();   // trees are only added at the end or the whole list is replaced, so the length tells if it changed
export function treeAt(f, x, y) {
  let c = grids.get(f.trees);
  if (!c || c.n !== f.trees.length) grids.set(f.trees, (c = { n: f.trees.length, g: grid(f) }));
  return c.g.get(x + ',' + y);
}
const GROUND = ['water', 'pond', 'flog', 'rock', 'log', 'blooms', 'sea'];
// The tiles around a tree never change, so they are worked out once: [key, x, y, ground].
const edges = new WeakMap();
function edgeOf(t) {
  if (!edges.has(t)) {
    const out = new Map(), mine = new Set(cellsOf(t).map(String));
    for (const [cx, cy] of cellsOf(t)) for (const [a, b] of DIRS) { const x = cx + a, y = cy + b, c = x + ',' + y; if (!mine.has(c)) out.set(c, [c, x, y, terrain(x, y)]); }
    edges.set(t, [...out.values()]);
  }
  return edges.get(t);
}
// Everything that touches a tree.
function around(f, g, t, allGrown) {
  const trees = [], n = { water: 0, pond: 0, flog: 0, rock: 0, log: 0, blooms: 0, sea: 0 };
  for (const [c, x, y, ground] of edgeOf(t)) {
    const o = g.get(c);
    if (o) { if ((o.grown || allGrown) && !trees.includes(o)) trees.push(o); } else if (ground in n && isOpen(f, x, y)) n[ground]++;
  }
  n.trees = trees;
  return n;
}
const HOME = {
  fruit: isFruit, flower: isFlower, giant: t => t.big, anc: t => t.k === 'a', air: t => t.air, rare: t => D.isRare(t.p), palm: t => D.PALMS.includes(t.p), ipe: t => t.p.startsWith('ipe-')
};
// Is this animal's (or guest's) wish true for tree t?
function fits(a, t, near, f, allGrown, less = 0) {
  if (a.home === 'ants' ? !(allGrown ? t.p === 'embauba' : hasAnts(f, t)) : a.home && !(HOME[a.home] ? HOME[a.home](t) : t.p === a.home)) return false;
  const n = a.near, T = near.trees, count = fn => T.reduce((s, o) => s + (fn(o) ? 1 : 0), 0);
  if (n.any && T.length < n.any - less) return false;
  for (const k of GROUND) if (n[k] && near[k] < n[k]) return false;
  if (n.fruit && count(isFruit) < n.fruit) return false;
  if (n.flower && count(isFlower) < n.flower) return false;
  if (n.giant && count(o => o.big) < n.giant) return false;
  if (n.strong && count(o => o.k === 's') < n.strong) return false;
  if (n.twin && count(o => o.k === 't') < n.twin) return false;
  if (n.kinds && new Set(T.map(o => o.p).filter(p => p !== t.p)).size < n.kinds - less) return false;
  if (n.flowerKinds && new Set(T.filter(isFlower).map(o => o.p)).size < n.flowerKinds) return false;
  return true;
}
// Free tiles between two trees (0 = touching).
function gap(a, b) {
  if (!a.big && !b.big) return Math.max(0, hexDist(a.x, a.y, b.x, b.y) - 1);
  let d = Infinity;
  for (const p of cellsOf(a)) for (const q of cellsOf(b)) d = Math.min(d, hexDist(...p, ...q));
  return Math.max(0, d - 1);
}

// Works out which animals live where. Animals already at home stay while their wish holds,
// but a rarer animal may take the tree of a more common one (which then looks for another tree).
const RANK = Object.fromEntries(ANIMALS.map((a, i) => [a.id, i]));
export const openAnimals = f => new Set(D.CHAPTERS.slice(0, f.chapter).flatMap(c => c.animals));
export const isHome = h => (h.n || 0) >= animalById[h.a].nights;      // it has moved in for good (before that it is only trying the place)
export const nightsLeft = h => Math.max(0, animalById[h.a].nights - (h.n || 0));
function settle(f, trees, homes, allGrown) {
  const g = grid(f), byId = new Map(trees.map(t => [t.id, t])), cache = new Map(), open = openAnimals(f);
  const near = t => { if (!cache.has(t.id)) cache.set(t.id, around(f, g, t, allGrown)); return cache.get(t.id); };
  let living = homes.filter(h => { const t = byId.get(h.t), a = animalById[h.a]; return t && a && (t.grown || allGrown) && fits(a, t, near(t), f, allGrown, h.old ? a.plus : 0); });
  const came = [], lodgers = new Map(living.map(h => [h.t, h])), grown = trees.filter(t => t.grown || allGrown);
  for (const a of ANIMALS) {
    if (!open.has(a.id)) continue;
    const terr = a.territory ?? D.TERRITORY, kin = living.filter(h => h.a === a.id).map(h => byId.get(h.t));
    for (const t of grown) {
      const lodger = lodgers.get(t.id);
      if ((lodger && RANK[lodger.a] <= RANK[a.id]) || !fits(a, t, near(t), f, allGrown)) continue;
      if (kin.some(o => gap(o, t) <= terr)) continue;
      if (lodger) living = living.filter(h => h !== lodger);
      const h = { a: a.id, t: t.id, gift: false, n: 0 }; living.push(h); came.push(h); lodgers.set(t.id, h); kin.push(t);
    }
  }
  return { living, came: came.filter(h => living.includes(h)), left: homes.filter(h => !living.includes(h)), near, grown };
}
export function update(f) {
  const r = settle(f, f.trees, f.homes, false);
  f.homes = r.living;
  const first = [...new Set(f.homes.filter(isHome).map(h => h.a))].filter(a => !f.seen.includes(a));
  f.seen.push(...first);
  // the guest of the season stays at the first tree it likes, once a year
  const m = monthOf(f.date), year = +f.date.slice(0, 4); let guest = null;
  if (f.guest && (!D.guestById[f.guest.id].months.includes(m) || !f.trees.some(t => t.id === f.guest.t))) f.guest = null;
  for (const a of D.GUESTS) {
    if (f.guest || !a.months.includes(m)) continue;
    const t = r.grown.find(t => fits(a, t, r.near(t), f)); if (!t) continue;
    f.guest = { id: a.id, t: t.id };
    const season = a.months[0] > m ? year - 1 : year;   // November to January is one visit
    if (f.guests[a.id] !== season) { f.guests[a.id] = season; f.honey += D.GUEST_HONEY; guest = a.id; }
  }
  return { came: r.came, left: r.left, first, guest };
}

// ---------- planting ----------
export const bagKey = (p, k) => p + ':' + k;
export function addSeed(f, p, k = 'c', n = 1) { const key = bagKey(p, k); f.bag[key] = (f.bag[key] || 0) + n; if (f.bag[key] <= 0) delete f.bag[key]; }
export const seedCount = f => Object.values(f.bag).reduce((a, b) => a + b, 0);

export function canPlant(f, p, x, y) {
  if (!isOpen(f, x, y)) return false;
  const t = treeAt(f, x, y);
  if (FAMILY[p] === 'air') return !!t && !t.air;
  return !t && terrain(x, y) === 'soil';
}
// An Ancestral seed needs three free touching tiles. Finds a way to fit them that uses tile x, y.
function fitThree(f, p, x, y) {
  for (const tri of [0, 1]) for (const [a, b] of TRI[tri]) { const t = { x: x - a, y: y - b, tri, big: true }; if (cellsOf(t).every(c => canPlant(f, p, ...c))) return t; }
  return null;
}
function place(f, p, k, x, y) {
  if (FAMILY[p] === 'air') { const t = treeAt(f, x, y); t.air = p; t.airK = k; return t; }
  const t = k === 'a' ? { id: f.nextId++, ...fitThree(f, p, x, y), p, k, grown: true, d: f.day } : { id: f.nextId++, x, y, p, k, grown: k === 's', d: f.day };
  f.trees.push(t);
  for (const c of cellsOf(t)) takeDecor(f, ...c);
  return t;
}
export function plant(f, p, k, x, y) {
  if (!f.bag[bagKey(p, k)] || !canPlant(f, p, x, y) || (k === 'a' && !fitThree(f, p, x, y))) return null;
  addSeed(f, p, k, -1);
  const tree = place(f, p, k, x, y);
  f.c.plant++; if (!f.c.kinds.includes(p)) f.c.kinds.push(p);
  return { tree, ...update(f) };
}
// Which animals would move in (once everything is grown) if this seed went on each free tile.
export function hints(f, p, k) {
  const cells = [], open = openAnimals(f), homes = settle(f, f.trees, f.homes, true).living, g = grid(f);
  const lodger = new Map(homes.map(h => [h.t, RANK[h.a]])), byId = new Map(f.trees.map(t => [t.id, t]));
  const spots = homes.map(h => [h.a, byId.get(h.t)]), list = ANIMALS.filter(a => open.has(a.id));
  for (const key of f.lands) for (const [x, y] of landCells(key)) {
    if (!canPlant(f, p, x, y)) continue;
    const three = k === 'a' && fitThree(f, p, x, y); if (k === 'a' && !three) continue;
    const old = treeAt(f, x, y), t = old ? { ...old, air: p, airK: k } : { id: -1, x, y, p, k, ...(three || {}) };
    const put = o => { for (const c of cellsOf(t).map(String)) o ? g.set(c, o) : g.delete(c); };
    put(t);
    // only the new tree and the trees touching it can change
    const here = [t, ...around(f, g, t, true).trees].map(o => [o, around(f, g, o, true)]), came = [];
    for (const a of list) for (const [o, near] of here) {
      if (came.some(c => c[1] === o) || lodger.get(o.id) <= RANK[a.id] || !fits(a, o, near, f, true)) continue;
      if ([...spots, ...came].some(([id, q]) => id === a.id && gap(q, o) <= (a.territory ?? D.TERRITORY))) continue;
      came.push([a.id, o]);
    }
    put(old);
    cells.push({ x, y, animals: came.length, who: came.map(c => c[0]) });
  }
  return cells;
}
export function digUp(f, id) {
  const t = f.trees.find(o => o.id === id); if (!t) return null;
  if (t.air) addSeed(f, t.air, t.airK);
  for (const k of t.from || [t.k]) addSeed(f, t.p, k);
  f.trees = f.trees.filter(o => o !== t);
  return update(f);
}
export function useHoney(f, id) {
  const t = f.trees.find(o => o.id === id);
  if (!t || t.grown || f.honey < 1) return null;
  f.honey--; t.grown = true;
  return update(f);
}
// Honey makes an animal that is still trying the place decide one night sooner. Once a day for each animal.
export const canHurry = (f, h) => !isHome(h) && h.hd !== f.day && f.honey >= D.HURRY;
export function hurry(f, id) {
  const h = f.homes.find(o => o.t === id);
  if (!h || !canHurry(f, h)) return null;
  f.honey -= D.HURRY; h.hd = f.day; h.n = (h.n || 0) + 1;
  return update(f);
}
// Three equal seeds become one seed of another plant you know, or honey. Rare plants can be given away but never received.
export function swap(f, p, k, to) {
  if (k === 'a' || (f.bag[bagKey(p, k)] || 0) < D.SWAP || (to !== 'honey' && !swapTo(f, p).includes(to))) return false;
  addSeed(f, p, k, -D.SWAP);
  if (to === 'honey') f.honey += D.SWAP_HONEY; else addSeed(f, to);
  return true;
}
export const swapTo = (f, p) => [...new Set([...owned(f), ...D.START_SEEDS])].filter(q => q !== p && !D.isRare(q));
// Three grown trees of one kind that all touch each other can become one giant.
export function giantSpots(f) {
  const g = grid(f), out = [];
  const starts = new Set(f.trees.filter(t => !t.big).flatMap(t => [`${t.x},${t.y}`, `${t.x - 1},${t.y}`]));
  for (const c of starts) for (const tri of [0, 1]) {
    const [x, y] = c.split(',').map(Number);
    const three = TRI[tri].map(([a, b]) => g.get((x + a) + ',' + (y + b)));
    if (three.every(o => o && !o.big && o.grown && o.p === three[0].p)) out.push({ x, y, tri, p: three[0].p, ids: three.map(o => o.id) });
  }
  return out;
}
export function makeGiant(f, x, y, tri = 0) {
  const s = giantSpots(f).find(o => o.x === x && o.y === y && o.tri === tri); if (!s) return null;
  const three = s.ids.map(id => f.trees.find(t => t.id === id));
  const airs = three.filter(t => t.air);
  airs.slice(1).forEach(t => addSeed(f, t.air, t.airK));
  const from = three.map(t => t.k);
  const big = { id: f.nextId++, x, y, tri, p: s.p, k: from.includes('t') ? 't' : from.includes('s') ? 's' : 'c', grown: true, big: true, from, d: f.day };
  if (airs[0]) { big.air = airs[0].air; big.airK = airs[0].airK; }
  f.trees = [...f.trees.filter(t => !s.ids.includes(t.id)), big];
  return { tree: big, ...update(f) };
}

// ---------- decorations (only for looks) ----------
export function buyDecor(f, id) {
  const d = D.DECOR.find(o => o.id === id); if (!d || f.points < d.cost) return false;
  f.points -= d.cost; f.box[id] = (f.box[id] || 0) + 1; return true;
}
export const canDecorate = (f, x, y) => isOpen(f, x, y) && terrain(x, y) === 'soil' && !treeAt(f, x, y) && !decorAt(f, x, y);
export const decorAt = (f, x, y) => f.decor.find(o => o.x === x && o.y === y);
export function putDecor(f, id, x, y) { if (!f.box[id] || !canDecorate(f, x, y)) return false; if (!--f.box[id]) delete f.box[id]; f.decor.push({ id, x, y }); return true; }
export function takeDecor(f, x, y) { const o = decorAt(f, x, y); if (!o) return false; f.decor = f.decor.filter(q => q !== o); f.box[o.id] = (f.box[o.id] || 0) + 1; return true; }

// ---------- life and new land ----------
export function life(f) {
  let n = f.paid + f.seen.length * LIFE.firstOfKind + f.found.length * LIFE.found;
  for (const t of f.trees) { if (t.grown) n += t.big ? LIFE.giant : LIFE.tree; if (t.air) n += LIFE.air; }
  const have = new Set();
  for (const h of f.homes) if (isHome(h)) { n += have.has(h.a) ? LIFE.copy : animalById[h.a].life; have.add(h.a); }
  return n;
}
export function landGoal(f) {
  let sum = 0;
  for (let i = 0; i <= f.lands.length - START_LANDS; i++) sum += D.landStep(i);
  return sum;
}
export const canOpen = f => life(f) >= landGoal(f);
// Honey can stand in for the life that is still missing, so saved honey always turns into room for more trees.
export const landPrice = f => Math.max(0, landGoal(f) - life(f)) * D.LAND_HONEY;
export function openLand(f, key, pay = false) {
  const price = landPrice(f);
  if ((price && (!pay || f.honey < price)) || !nextLands(f).includes(key)) return null;
  f.honey -= price; f.paid += price / D.LAND_HONEY;
  f.lands.push(key);
  // an old wood always has an embauba, already old enough to have ants
  if (landType(key) === 'oldwood') oldTrees(key).forEach(([x, y], i) => f.trees.push({ id: f.nextId++, x, y, p: [['embauba', 'jeriva'], ['aroeira', 'embauba'], ['embauba', 'aroeira']][hash(x, y) % 3][i], k: 'c', grown: true, d: -99 }));
  return update(f);
}

// ---------- mornings ----------
// `today` is the real date. Nothing happens unless it is later than the last morning, so an old clock gives nothing.
export function newDay(f, today = addDays(f.date, 1), rnd = Math.random) {
  const nights = daysBetween(f.date, today); if (!(nights > 0)) return null;
  f.day += nights; f.date = today; f.picks = D.PICKS;
  const grew = f.trees.filter(t => !t.grown); grew.forEach(t => (t.grown = true));
  for (const h of f.homes) h.n = (h.n || 0) + nights;
  const chapters = openChapters(f), r = update(f);
  // Each KIND of animal offers one gift a day, so a varied forest pays and copies of one animal do not.
  // An animal that arrives today starts tomorrow. The kind's animals take turns. Gifts left from yesterday are gone.
  for (const h of f.homes) h.gift = false;
  for (const a of ANIMALS) { const kin = f.homes.filter(h => h.a === a.id && !r.came.includes(h) && isHome(h)); if (kin.length) kin[f.day % kin.length].gift = true; }
  const week = endWeek(f, rnd), letter = nights >= D.AWAY_DAYS && f.day > 8 ? { away: true } : D.LETTERS[f.day] && !f.once['l' + f.day] ? { day: f.day } : null;
  if (letter?.away) letter.seeds = Array.from({ length: D.AWAY_SEEDS }, () => { const p = oneOf(pool(f), rnd); addSeed(f, p); return p; });
  if (letter?.day) { const [p, k, n] = D.LETTERS[f.day]; f.once['l' + f.day] = 1; if (!f.once.ownSeeds) { addSeed(f, p, k, n); Object.assign(letter, { p, k, n }); } }   // ownSeeds: this pair wants seeds of their own finds only
  let hint = false;
  if (f.day >= D.RARE_HINT_DAY && !f.once.rare && !owned(f).some(D.isRare)) hint = f.once.rare = 1;
  return { ...r, grew: grew.length, nights, chapters, week, letter, hint: !!hint };
}
function openChapters(f) {
  const out = [];
  for (let c; (c = D.CHAPTERS[f.chapter]) && (f.day >= c.by || (f.day >= c.from && f.found.length >= c.trees)); f.chapter++) out.push(f.chapter);
  return out;
}
// What is still missing for the next chapter: { trees, days, by } or null when all are open.
export function nextChapter(f) { const c = D.CHAPTERS[f.chapter]; return c ? { animals: c.animals, trees: Math.max(0, c.trees - f.found.length), days: Math.max(0, c.from - f.day), by: Math.max(1, c.by - f.day) } : null; }
const oneOf = (list, rnd) => (list.length ? list[Math.floor(rnd() * list.length)] : null);

// ---------- cards ----------
export const treesOf = (f, p) => f.found.reduce((n, o) => n + (o.p === p), 0);
export const owned = f => [...new Set(f.found.map(o => o.p))];
// 0 no card, 1 Sprout, 2 Bloom, 3 Ancestral
export function level(f, p) { const n = treesOf(f, p), [b, a] = D.LEVELS[D.FREQ[p]]; return !n ? 0 : n >= a ? 3 : n >= b ? 2 : 1; }
// The Dupla card of a plant: opens the first time the two of you find that plant together.
export const hasDupla = (f, p) => f.found.some(o => o.p === p && o.k.includes('t'));
export function levelGoal(f, p) { const l = level(f, p); return l === 3 ? null : { n: treesOf(f, p), goal: D.LEVELS[D.FREQ[p]][l === 2 ? 1 : 0], next: l === 2 ? 3 : 2 }; }
// Surprise seeds come only from these plants: the walking deck, or every plant you know. Never a rare plant.
export function pool(f) {
  const own = owned(f).filter(p => !D.isRare(p)), deck = (f.deck || []).filter(p => own.includes(p));
  return deck.length ? deck : own.length ? own : D.START_SEEDS;
}
export const DECK = 5;
export function toggleDeck(f, p) {
  if (f.deck.includes(p)) { f.deck = f.deck.filter(q => q !== p); return true; }
  if (f.deck.length >= DECK || D.isRare(p) || !level(f, p)) return false;
  f.deck.push(p); return true;
}

// ---------- gifts ----------
const giftValue = (f, h) => { const g = animalById[h.a].gift, full = seedCount(f) >= D.BASKET; return g.honey ? (full ? 9 : f.honey < 10 ? 2 : 1) + g.honey / 10 : full ? 0 : g.rare ? 3 : g.any ? 2 + g.any / 10 : g.flower ? 1.5 : 1.2; };
// Gifts you can take now. With a full basket only honey is left; seeds wait until you plant or swap some.
export const offers = f => { const full = seedCount(f) >= D.BASKET; return f.homes.filter(h => h.gift && (!full || animalById[h.a].gift.honey)); };
// The game picks a good set for today. The player may change it.
export const bestGifts = f => offers(f).sort((a, b) => giftValue(f, b) - giftValue(f, a)).slice(0, f.picks);
export function collect(f, homes = bestGifts(f), rnd = Math.random) {
  const got = { honey: 0, seeds: {} }, P = pool(f), flowers = P.filter(p => FAMILY[p] === 'flower');
  const seed = (pick, n) => { for (let i = 0; i < n; i++) { const p = pick(); if (p) { addSeed(f, p); got.seeds[p] = (got.seeds[p] || 0) + 1; } } };
  for (const h of homes) {
    if (!h.gift || f.picks < 1) continue;
    const gift = animalById[h.a].gift, t = f.trees.find(o => o.id === h.t);
    if (!gift.honey && seedCount(f) >= D.BASKET) { got.full = true; continue; }
    h.gift = false; f.picks--;
    if (gift.honey) { f.honey += gift.honey; got.honey += gift.honey; }
    if (gift.same) seed(() => (D.isRare(t.p) ? oneOf(P, rnd) : t.p), gift.same);
    if (gift.any) seed(() => oneOf(P, rnd), gift.any);
    if (gift.flower) seed(() => oneOf(flowers.length ? flowers : P, rnd), gift.flower);
    if (gift.rare) seed(() => least(f, P), gift.rare);
  }
  if (f.picks < 1) for (const h of f.homes) h.gift = false;
  if (f.once.giftDay !== f.day && (got.honey || Object.keys(got.seeds).length)) { f.once.giftDay = f.day; f.c.gifts++; }
  return got;
}
// The plant you have least of (planted + in the basket).
function least(f, list) {
  const n = p => f.trees.filter(t => t.p === p || t.air === p).length + KINDS.reduce((a, k) => a + (f.bag[bagKey(p, k)] || 0), 0);
  return list.slice().sort((a, b) => n(a) - n(b))[0] || null;
}

// ---------- the weekly wish ----------
const progress = (f, id) => (id === 'trees' ? f.found.length : id === 'kinds' ? f.c.kinds.length : f.c[id]);
function newWeek(f) {
  const n = Math.floor((f.day - 1) / 7), list = n % 2 ? D.WEEK_WALK : D.WEEK_FOREST;
  let w = list[Math.floor(n / 2) % list.length];
  if (w.id === 'visit' && f.day < 40) w = D.WEEK_WALK[0];     // nobody has a tree old enough to visit again yet
  if (w.id === 'kinds') f.c.kinds = [];
  f.week = { n, id: w.id, goal: w.goal, from: progress(f, w.id), paid: false };
}
export const weekNow = f => Math.min(f.week.goal, progress(f, f.week.id) - f.week.from);
export const weekReady = f => !f.week.paid && weekNow(f) >= f.week.goal;
export function takeWeek(f, rnd = Math.random) {
  if (!weekReady(f)) return null;
  f.week.paid = true; f.honey += D.WEEK_HONEY;
  const p = oneOf(pool(f), rnd); addSeed(f, p);
  return { honey: D.WEEK_HONEY, p };
}
// A finished wish is never lost: if you forgot to take the reward, it comes with the new week.
function endWeek(f, rnd) { if (Math.floor((f.day - 1) / 7) === f.week.n) return null; const r = takeWeek(f, rnd); newWeek(f); return { reward: r }; }

// ---------- real finds -> trees, seeds, stamps ----------
const near = (a, b) => a.lat != null && b.lat != null && distKm(a.lat, a.lng, b.lat, b.lng) < Math.max(SAME_TREE_KM, Math.min(0.15, (b.acc || 0) / 1000));
const dayOf = o => o.day || dateKey(new Date(o.created_at));
// Groups finds of the same plant at the same place into one real tree (used by the map).
// Without a location trees cannot be told apart, so each plant has one tree "somewhere".
export function realTrees(finds) {
  const out = [];
  for (const f of finds.filter(o => o.plant_id && o.plant_id !== 'other').sort(byTime)) {
    const same = out.find(o => o.plant === f.plant_id && (f.lat != null ? near(o, f) : o.lat == null));
    if (same) { same.users.add(f.user_id); same.list.push(f); same.together ||= !!f.together; }
    else out.push({ key: f.id, plant: f.plant_id, lat: f.lat, lng: f.lng, zone: f.zone, users: new Set([f.user_id]), list: [f], together: !!f.together });
  }
  for (const o of out) o.kind = o.together ? 't' : o.users.size > 1 ? 's' : 'c';
  return out;
}
const byTime = (a, b) => new Date(a.created_at) - new Date(b.created_at);

// Pays every find exactly once. The forest remembers trees by plant and place, so deleting a photo and taking it again gives nothing.
// Returns one result per find: { plant, kind, n, why, level, stamp, ring } or { other, group, ... }.
export function claimFinds(f, finds) {
  const got = [];
  for (const o of finds.filter(q => q.plant_id && !f.done[q.id]).sort(byTime)) {
    f.done[o.id] = 1;
    got.push(o.plant_id === 'other' ? claimOther(f, o) : FAMILY[o.plant_id] ? claimTree(f, o) : null);
  }
  return got.filter(Boolean);
}
function claimTree(f, o) {
  const p = o.plant_id, day = dayOf(o), was = level(f, p), r = { find: o.id, plant: p, kind: 'c', n: 0, why: 'known' };
  let tree = f.found.find(q => q.p === p && (o.lat != null ? near(q, o) : q.lat == null));
  // Found together, but the partner's phone did not know the place: it is the tree the partner just brought.
  if (!tree && o.together && o.lat != null && (tree = f.found.find(q => q.p === p && q.lat == null && q.last === day && !q.u.includes(o.user_id)))) Object.assign(tree, { lat: o.lat, lng: o.lng });
  const isNew = !tree;
  if (!tree) f.found.push((tree = { p, lat: o.lat ?? null, lng: o.lng ?? null, k: '', u: [], last: day }));
  const others = tree.u.some(u => u !== o.user_id), kind = o.together ? 't' : others ? 's' : 'c', mine = !tree.u.includes(o.user_id);
  if (mine) tree.u.push(o.user_id);
  const pay = k => { addSeed(f, p, k); r.kind = k; r.n = 1; };
  const now = level(f, p), news = !tree.k.includes(kind);
  if (kind === 't' && news) {
    if (!hasDupla(f, p)) r.dupla = true;
    // The partner's phone was first and could not know yet that you were together: that seed becomes a twin too.
    if (mine && tree.k === 'c' && tree.last === day) makeTwin(f, p);
  }
  if (news) tree.k += kind;
  if (mine || news) { r.why = isNew ? 'new' : kind === 't' ? 'together' : 'both'; r.kind = kind; tree.last = day; }
  if (mine) pay(kind);   // one photo, one seed: your first photo of a tree
  else if (!news && daysBetween(tree.last, day) >= D.BACK_DAYS) {
    if (f.once.backDay !== day) { f.once.backDay = day; f.once.back = 0; }
    if (f.once.back < D.BACK_A_DAY) { f.once.back++; tree.last = day; r.why = 'back'; pay('s'); f.c.visit++; }
  }
  if (now > was && !(was === 0 && now === 1)) {
    r.level = now;
    if (now === 3) { if (FAMILY[p] === 'air') addSeed(f, p, 't', 3); else addSeed(f, p, 'a'); r.anc = true; }
  } else if (was === 0) r.level = now;
  if (o.stage) stamp(f, o, day, r);
  return r;
}
// Turns one common seed of this plant into a twin, in the basket or already planted.
function makeTwin(f, p) {
  if (f.bag[bagKey(p, 'c')]) { addSeed(f, p, 'c', -1); return addSeed(f, p, 't'); }
  const air = FAMILY[p] === 'air', t = f.trees.findLast(o => (air ? o.air === p && o.airK === 'c' : o.p === p && o.k === 'c' && !o.big && o.d === f.day));
  if (t) { t[air ? 'airK' : 'k'] = 't'; update(f); }
}
// Season stamps: each stage gives one stamp a year. All of them together make a ring.
function stamp(f, o, day, r) {
  const p = o.plant_id, s = o.stage, year = +day.slice(0, 4); if (!stampsOf(p).includes(s)) return;
  if (s === 'fl' || s === 'fr') f.c.stage++;
  const page = (f.pages[p] ||= { st: {}, rings: 0, full: 0 });
  if (page.full && page.full < year) { page.st = {}; page.full = 0; }   // a new year, a new ring to earn
  if (page.st[s]) return;
  page.st[s] = day; f.honey += D.STAMP_HONEY; r.stamp = s;
  if (stampsOf(p).every(q => page.st[q])) { page.rings++; page.full = year; f.honey += D.RING_HONEY; r.ring = page.rings; }
}
// ---------- waking up a card ----------
// Plants found before they had a card sleep in f.sleep (or f.alien). When the card exists, the pair wakes it up.
// f.woken remembers who already saw it wake, so both partners get the moment on their own phone.
export const sleepersOf = (f, p) => [...Object.keys(f.sleep), ...Object.keys(f.alien)].filter(k => cardOf(k) === p);
export function toWake(f, user) {
  const ready = [...Object.keys(f.sleep), ...Object.keys(f.alien)].map(cardOf).filter(Boolean);
  return [...new Set([...ready, ...Object.keys(f.woken).filter(p => !f.woken[p].includes(user))])];
}
const TOGETHER_MS = 600000, TOGETHER_KM = 0.06;
const sameWalk = (a, b) => a.user_id !== b.user_id && Math.abs(new Date(a.created_at) - new Date(b.created_at)) <= TOGETHER_MS && a.lat != null && b.lat != null && distKm(a.lat, a.lng, b.lat, b.lng) <= TOGETHER_KM;
// Old finds of a plant without a card, with "together" worked out the way the server does it for cards.
export const withTogether = finds => finds.map(o => ({ ...o, together: !!o.together || finds.some(q => sameWalk(o, q)) }));
// The old finds count as real trees now. Waking gives one seed of the plant, once.
export function wakeCard(f, p, user, finds = []) {
  const keys = sleepersOf(f, p), first = !f.woken[p];
  if (!keys.length && (first || f.woken[p].includes(user))) return null;
  f.woken[p] = [...new Set([...(f.woken[p] || []), user])];
  const r = { plant: p, kind: 'c', n: 0, level: level(f, p), dupla: hasDupla(f, p), anc: false };
  if (!keys.length) return r;
  for (const k of keys) { delete f.sleep[k]; delete f.alien[k]; }
  const was = r.level; if (first && was) delete f.woken[p];   // the card was there already: no scene for the partner either
  const mine = withTogether(finds).sort(byTime);
  for (const o of mine.length ? mine : [{ user_id: user, lat: null, lng: null }]) {
    f.done[o.id] = 1;
    let tree = f.found.find(q => q.p === p && (o.lat != null ? near(q, o) || (o.together && q.lat != null && distKm(q.lat, q.lng, o.lat, o.lng) <= TOGETHER_KM) : q.lat == null));
    if (!tree) f.found.push((tree = { p, lat: o.lat ?? null, lng: o.lng ?? null, k: '', u: [], last: dayOf(o) || f.date }));
    if (!tree.u.includes(o.user_id)) tree.u.push(o.user_id);
    const kind = o.together ? 't' : tree.u.length > 1 ? 's' : 'c';
    if (!tree.k.includes(kind)) tree.k += kind;
    if ('cst'.indexOf(kind) > 'cst'.indexOf(r.kind)) r.kind = kind;
  }
  r.level = level(f, p); r.dupla = hasDupla(f, p);
  if (first && !was) { addSeed(f, p, r.kind); r.n = 1; }
  if (r.level === 3 && was < 3) { if (FAMILY[p] === 'air') addSeed(f, p, 't', 3); else addSeed(f, p, 'a'); r.anc = true; }
  return r;
}
function claimOther(f, o) {
  const day = dayOf(o), group = o.group || 'mystery', [key, common] = (o.name || '?').split('|'), r = { find: o.id, other: key, name: common, group, points: 0, honey: 0 };
  if (group === 'native') {
    r.first = !f.sleep[key]; f.sleep[key] ||= day;
    if (r.first) { f.honey += D.SLEEP_HONEY; r.honey = D.SLEEP_HONEY; r.p = pool(f)[f.found.length % pool(f).length]; addSeed(f, r.p); f.c.other++; }
  } else if (group === 'alien') {
    r.first = !f.alien[key]; f.alien[key] ||= day;
    if (r.first) { r.points = D.POINTS.alien; f.c.other++; } else if (f.once.again !== day) { f.once.again = day; r.points = D.POINTS.again; }
  } else if (f.once.mystery !== day) { f.once.mystery = day; r.points = D.POINTS.mystery; }
  f.points += r.points;
  return r;
}
