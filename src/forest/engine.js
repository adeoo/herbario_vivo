// ============================================================
//  FOREST RULES. Pure logic: no screen, no server, so it can be tested.
//  Numbers and lists are in src/data/forest.js.
//
//  The land is made of hexagons. x and y are "axial" hexagon coordinates: the six neighbours
//  of a tile are in DIRS, and x + y/2 is how far right it is. Land opens in pieces of 7 tiles.
//
//  Seeds come in three kinds:
//   c  common  one of you found the tree
//   s  strong  you both found the SAME tree: grows the moment it is planted
//   t  twin    you found it together: counts as a fruit tree AND a flower tree
// ============================================================
import { FAMILY, TERRITORY, SEEDS_PER_FIND, START_HONEY, BASKET, LIFE, LAND_STEPS, ANIMALS, animalById } from '../data/forest.js';
import { distKm } from '../data/zones.js';

const START_LANDS = 3;
export const KINDS = ['c', 's', 't'];
const SAME_TREE_KM = 0.04;

export function newForest(today = dateKey()) {
  return { v: 2, day: 1, date: today, honey: START_HONEY, bag: {}, trees: [], homes: [], lands: ['0,0', '1,0', '0,1'], found: [], seen: [], nextId: 1 };
}
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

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
const typeOf = new Map();
export function landType(key) {
  if (!typeOf.has(key)) {
    const [i, j] = key.split(',').map(Number);
    typeOf.set(key, key in START ? 'meadow' : landCells(key).some(([x, y]) => isRiver(x, y)) ? 'river' : FIRST[key] || ['meadow', 'hills', 'oldwood', 'lake'][hash(i, j) % 4]);
  }
  return typeOf.get(key);
}
const ring = (key, n) => DIRS[(hash(...key.split(',').map(Number), 5) + n) % 6];
const oldTrees = key => { const [x, y] = landCentre(key); return [0, 3].map(n => { const [a, b] = ring(key, n); return [x + a, y + b]; }); };
const seenCells = new Map(); // the land never changes, so each tile is worked out once
// soil (free to plant) | water | pond | rock | log | blooms (wildflowers)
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
  if (type === 'lake') return (!dx && !dy) || is(0) ? 'pond' : 'soil';
  if (type === 'oldwood') return is(1) ? 'log' : 'soil';
  return is(0) ? 'blooms' : 'soil';
}
export const isOpen = (f, x, y) => f.lands.includes(landOf(x, y));
export function nextLands(f) {
  const out = new Set();
  for (const k of f.lands) { const [i, j] = k.split(',').map(Number); for (const [a, b] of DIRS) { const n = `${i + a},${j + b}`; if (!f.lands.includes(n)) out.add(n); } }
  return [...out];
}

// ---------- trees ----------
// A giant covers three tiles that all touch each other: pointing down (tri 0) or up (tri 1).
const TRI = [[[0, 0], [1, 0], [0, 1]], [[1, 0], [0, 1], [1, 1]]];
export const cellsOf = t => (t.big ? TRI[t.tri || 0].map(([a, b]) => [t.x + a, t.y + b]) : [[t.x, t.y]]);
export function treeAt(f, x, y) { return f.trees.find(t => (t.big ? cellsOf(t).some(c => c[0] === x && c[1] === y) : t.x === x && t.y === y)); }
export const isFruit = t => FAMILY[t.p] === 'fruit' || t.k === 't' || t.airK === 't';
export const isFlower = t => FAMILY[t.p] === 'flower' || t.k === 't' || t.airK === 't';

function grid(f) {
  const g = new Map();
  for (const t of f.trees) for (const [x, y] of cellsOf(t)) g.set(x + ',' + y, t);
  return g;
}
// Everything that touches a tree.
function around(f, g, t, allGrown) {
  const mine = new Set(cellsOf(t).map(String)), done = new Set(), trees = new Set(), n = { water: 0, pond: 0, rock: 0, log: 0, blooms: 0 };
  for (const [cx, cy] of cellsOf(t)) for (const [a, b] of DIRS) {
    const x = cx + a, y = cy + b, c = x + ',' + y;
    if (mine.has(c) || done.has(c)) continue;
    done.add(c);
    if (!isOpen(f, x, y)) continue;
    const o = g.get(c);
    if (o) { if (o.grown || allGrown) trees.add(o); continue; }
    const ter = terrain(x, y); if (ter in n) n[ter]++;
  }
  return { trees: [...trees], ...n };
}
function fits(a, t, near, kindsLiving) {
  if (a.home === 'giant' ? !t.big : a.home === 'fruit' ? !isFruit(t) : a.home === 'flower' ? !isFlower(t) : a.home === 'air' ? !t.air : a.home ? t.p !== a.home : false) return false;
  const n = a.near, T = near.trees;
  if (n.any && T.length < n.any) return false;
  for (const k of ['water', 'pond', 'rock', 'log', 'blooms']) if (n[k] && near[k] < n[k]) return false;
  if (n.fruit && T.filter(isFruit).length < n.fruit) return false;
  if (n.flower && T.filter(isFlower).length < n.flower) return false;
  if (n.giant && T.filter(o => o.big).length < n.giant) return false;
  if (n.kinds && new Set(T.map(o => o.p).filter(p => p !== t.p)).size < n.kinds) return false;
  if (n.flowerKinds && new Set(T.filter(isFlower).map(o => o.p)).size < n.flowerKinds) return false;
  if (a.forest && kindsLiving < a.forest) return false;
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
function settle(f, trees, homes, allGrown) {
  const g = grid(f), byId = new Map(trees.map(t => [t.id, t])), cache = new Map();
  const near = t => { if (!cache.has(t.id)) cache.set(t.id, around(f, g, t, allGrown)); return cache.get(t.id); };
  let living = homes.filter(h => { const t = byId.get(h.t), a = animalById[h.a]; return t && a && (t.grown || allGrown) && fits(a, t, near(t), 99); });
  const came = [], lodgers = new Map(living.map(h => [h.t, h]));
  const grown = trees.filter(t => t.grown || allGrown);
  for (const pass of [ANIMALS.filter(a => !a.forest), ANIMALS.filter(a => a.forest)]) for (const a of pass) {
    const kinds = new Set(living.map(h => h.a)).size, terr = a.territory ?? TERRITORY, kin = living.filter(h => h.a === a.id).map(h => byId.get(h.t));
    for (const t of grown) {
      const lodger = lodgers.get(t.id);
      if ((lodger && RANK[lodger.a] <= RANK[a.id]) || !fits(a, t, near(t), kinds)) continue;
      if (kin.some(o => gap(o, t) <= terr)) continue;
      if (lodger) living = living.filter(h => h !== lodger);
      const h = { a: a.id, t: t.id, gift: false }; living.push(h); came.push(h); lodgers.set(t.id, h); kin.push(t);
    }
  }
  return { living, came: came.filter(h => living.includes(h)), left: homes.filter(h => !living.includes(h)) };
}
export function update(f) {
  const r = settle(f, f.trees, f.homes, false);
  f.homes = r.living;
  const first = [...new Set(r.came.map(h => h.a))].filter(a => !f.seen.includes(a));
  f.seen.push(...first);
  return { came: r.came, left: r.left, first };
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
function place(f, p, k, x, y) {
  if (FAMILY[p] === 'air') { const t = treeAt(f, x, y); t.air = p; t.airK = k; return t; }
  const t = { id: f.nextId++, x, y, p, k, grown: k === 's' };
  f.trees.push(t); return t;
}
export function plant(f, p, k, x, y) {
  if (!f.bag[bagKey(p, k)] || !canPlant(f, p, x, y)) return null;
  addSeed(f, p, k, -1);
  const tree = place(f, p, k, x, y);
  return { tree, ...update(f) };
}
// Which animals would move in (once everything is grown) if this seed went on each free tile.
export function hints(f, p, k) {
  const cells = [], homes = settle(f, f.trees, f.homes, true).living, g = grid(f);
  const lodger = new Map(homes.map(h => [h.t, RANK[h.a]])), byId = new Map(f.trees.map(t => [t.id, t])), kinds = new Set(homes.map(h => h.a)).size;
  const spots = homes.map(h => [h.a, byId.get(h.t)]);
  for (const key of f.lands) {
    for (const [x, y] of landCells(key)) {
      if (!canPlant(f, p, x, y)) continue;
      const old = treeAt(f, x, y), t = old ? { ...old, air: p, airK: k } : { id: -1, x, y, p, k };
      const put = o => { for (const c of cellsOf(t).map(String)) o ? g.set(c, o) : g.delete(c); };
      put(t);
      // only the new tree and the trees touching it can change
      const here = [t, ...around(f, g, t, true).trees].map(o => [o, around(f, g, o, true)]);
      const came = [];
      for (const a of ANIMALS) for (const [o, near] of here) {
        if (came.some(c => c[1] === o) || lodger.get(o.id) <= RANK[a.id] || !fits(a, o, near, kinds)) continue;
        if ([...spots, ...came].some(([id, q]) => id === a.id && gap(q, o) <= (a.territory ?? TERRITORY))) continue;
        came.push([a.id, o]);
      }
      put(old);
      cells.push({ x, y, animals: came.length, who: came.map(c => c[0]) });
    }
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
  const big = { id: f.nextId++, x, y, tri, p: s.p, k: from.includes('t') ? 't' : from.includes('s') ? 's' : 'c', grown: true, big: true, from };
  if (airs[0]) { big.air = airs[0].air; big.airK = airs[0].airK; }
  f.trees = [...f.trees.filter(t => !s.ids.includes(t.id)), big];
  return { tree: big, ...update(f) };
}

// ---------- life and new land ----------
export function life(f) {
  let n = f.seen.length * LIFE.firstOfKind + f.found.length * LIFE.found;
  for (const t of f.trees) { if (t.grown) n += t.big ? LIFE.giant : LIFE.tree; if (t.air) n += LIFE.air; }
  for (const h of f.homes) n += animalById[h.a].life;
  return n;
}
export function landGoal(f) {
  let sum = 0;
  for (let i = 0; i <= f.lands.length - START_LANDS; i++) sum += LAND_STEPS[Math.min(i, LAND_STEPS.length - 1)];
  return sum;
}
export const canOpen = f => life(f) >= landGoal(f);
export function openLand(f, key) {
  if (!canOpen(f) || !nextLands(f).includes(key)) return null;
  f.lands.push(key);
  if (landType(key) === 'oldwood') oldTrees(key).forEach(([x, y], i) => f.trees.push({ id: f.nextId++, x, y, p: [['embauba', 'jeriva'], ['aroeira', 'embauba'], ['jeriva', 'aroeira']][hash(x, y) % 3][i], k: 'c', grown: true }));
  return update(f);
}

// ---------- days and gifts ----------
export function newDay(f, known, rnd = Math.random) {
  f.day++;
  const grew = f.trees.filter(t => !t.grown); grew.forEach(t => (t.grown = true));
  const r = update(f);
  // Each KIND of animal leaves one gift a day, so a varied forest pays and copies of one animal do not.
  // An animal that arrives today starts tomorrow. The kind's animals take turns.
  for (const a of ANIMALS) {
    const kin = f.homes.filter(h => h.a === a.id);
    if (kin.some(h => h.gift)) continue;
    const settled = kin.filter(h => !r.came.includes(h));
    if (settled.length) settled[f.day % settled.length].gift = true;
  }
  const wind = anyOf(known, rnd); if (wind) addSeed(f, wind);
  return { ...r, grew: grew.length, wind };
}
const anyOf = (list, rnd) => (list.length ? list[Math.floor(rnd() * list.length)] : null);

export function collect(f, known, homes = f.homes, rnd = Math.random) {
  const got = { honey: 0, seeds: {} };
  const seed = (p, n) => { for (let i = 0; i < n; i++) { const id = typeof p === 'function' ? p() : p; if (id) { addSeed(f, id); got.seeds[id] = (got.seeds[id] || 0) + 1; } } };
  const flowers = known.filter(p => FAMILY[p] === 'flower');
  for (const h of homes) {
    if (!h.gift) continue;
    const gift = animalById[h.a].gift, t = f.trees.find(o => o.id === h.t);
    if (!gift.honey && seedCount(f) >= BASKET) { got.full = true; continue; }
    h.gift = false;
    if (gift.honey) { f.honey += gift.honey; got.honey += gift.honey; }
    if (gift.same) seed(t.p, gift.same);
    if (gift.any) seed(() => anyOf(known, rnd), gift.any);
    if (gift.flower) seed(() => anyOf(flowers.length ? flowers : known, rnd), gift.flower);
    if (gift.rare) seed(() => rarest(f, known), gift.rare);
  }
  return got;
}
// The plant you have least of (planted + in the bag).
function rarest(f, known) {
  const n = p => f.trees.filter(t => t.p === p || t.air === p).length + KINDS.reduce((a, k) => a + (f.bag[bagKey(p, k)] || 0), 0);
  return known.slice().sort((a, b) => n(a) - n(b))[0] || null;
}

// ---------- real finds -> seeds ----------
// Groups finds of the same plant at the same place into one real tree.
export function realTrees(finds) {
  const out = [], dayOf = o => o.created_at.slice(0, 10);
  for (const f of finds.filter(o => o.plant_id && o.plant_id !== 'other').sort((a, b) => new Date(a.created_at) - new Date(b.created_at))) {
    // without a location we cannot tell trees apart, so the same plant counts once a day
    const same = out.find(o => o.plant === f.plant_id && (f.lat != null ? o.lat != null && distKm(o.lat, o.lng, f.lat, f.lng) < SAME_TREE_KM : o.lat == null && dayOf(o.list[0]) === dayOf(f)));
    if (same) { same.users.add(f.user_id); same.list.push(f); same.together ||= !!f.together; }
    else out.push({ key: f.id, plant: f.plant_id, lat: f.lat, lng: f.lng, zone: f.zone, users: new Set([f.user_id]), list: [f], together: !!f.together });
  }
  for (const o of out) o.kind = o.together ? 't' : o.users.size > 1 ? 's' : 'c';
  return out;
}
// Gives the seeds of new finds once. The same tree can pay again only when it gets better (c -> s or t).
// The forest remembers each tree by plant and place, so deleting a photo and taking it again gives nothing new.
export function claimFinds(f, finds) {
  const got = [];
  f.found ||= [];
  for (const o of realTrees(finds)) {
    const day = o.list[0].created_at.slice(0, 10);
    let tree = f.found.find(q => q.p === o.plant && (o.lat != null ? q.lat != null && distKm(q.lat, q.lng, o.lat, o.lng) < SAME_TREE_KM : q.lat == null && q.day === day));
    if (!tree) f.found.push((tree = { p: o.plant, lat: o.lat ?? null, lng: o.lng ?? null, day, k: '' }));
    if (tree.k.includes(o.kind)) continue;
    tree.k += o.kind;
    if (f.claimed?.includes(o.key + ':' + o.kind)) continue;   // already paid before the forest had hexagons
    addSeed(f, o.plant, o.kind, SEEDS_PER_FIND);
    got.push({ plant: o.plant, kind: o.kind, n: SEEDS_PER_FIND });
  }
  return got;
}

// Forests from the old square version: every planted tree goes back to the basket as a seed. Nothing is lost.
export function upgrade(f) {
  if (!f || f.v === 2) return f;
  const n = { ...newForest(f.date), day: f.day, honey: f.honey, bag: { ...f.bag }, seen: f.seen, claimed: f.claimed };
  for (const t of f.trees) { for (const k of t.from || [t.k]) addSeed(n, t.p, k); if (t.air) addSeed(n, t.air, t.airK); }
  return n;
}
