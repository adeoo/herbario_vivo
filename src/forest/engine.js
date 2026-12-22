// ============================================================
//  FOREST RULES. Pure logic: no screen, no server, so it can be tested.
//  Numbers and lists are in src/data/forest.js.
//
//  Seeds come in three kinds:
//   c  common  one of you found the tree
//   s  strong  you both found the SAME tree: grows the moment it is planted
//   t  twin    you found it together: counts as a fruit tree AND a flower tree
// ============================================================
import { FAMILY, LAND, TERRITORY, SEEDS_PER_FIND, START_HONEY, BASKET, LIFE, LAND_STEPS, ANIMALS, animalById } from '../data/forest.js';
import { distKm } from '../data/zones.js';

export const KINDS = ['c', 's', 't'];
const SAME_TREE_KM = 0.04;

export function newForest(today = dateKey()) {
  return { v: 1, day: 1, date: today, honey: START_HONEY, bag: {}, trees: [], homes: [], lands: ['0,0'], seen: [], claimed: [], nextId: 1 };
}
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---------- the land ----------
const hash = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
export const landOf = (x, y) => `${Math.floor(x / LAND)},${Math.floor(y / LAND)}`;
export function landType(key) {
  const [lx, ly] = key.split(',').map(Number);
  if (lx === 1) return 'river';
  if (key === '0,0') return 'meadow';
  if (key === '0,-1') return 'hills';
  if (key === '-1,0') return 'oldwood';
  return ['meadow', 'hills', 'oldwood'][hash(lx, ly) % 3];
}
export const riverX = y => LAND + 2 + Math.round(Math.sin(y * 0.8));
function pickCells(key, n) {
  const [lx, ly] = key.split(',').map(Number);
  const out = [];
  for (let k = 0; out.length < n; k++) {
    const h = hash(lx, ly, k + 7), c = [lx * LAND + (h % LAND), ly * LAND + ((h >>> 8) % LAND)];
    if (!out.some(o => Math.abs(o[0] - c[0]) < 2 && Math.abs(o[1] - c[1]) < 2) || k > 60) out.push(c);
  }
  return out;
}
const seenCells = new Map(); // the land never changes, so each square is worked out once
export function terrain(x, y) {
  const c = x + ',' + y;
  if (!seenCells.has(c)) seenCells.set(c, terrainOf(x, y));
  return seenCells.get(c);
}
function terrainOf(x, y) {
  const key = landOf(x, y), type = landType(key);
  if (type === 'river' && x === riverX(y)) return 'water';
  if (type === 'hills' && pickCells(key, 3).some(c => c[0] === x && c[1] === y)) return 'rock';
  return 'soil';
}
export const isOpen = (f, x, y) => f.lands.includes(landOf(x, y));
export function nextLands(f) {
  const out = new Set();
  for (const k of f.lands) {
    const [lx, ly] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = `${lx + dx},${ly + dy}`; if (!f.lands.includes(n)) out.add(n); }
  }
  return [...out];
}

// ---------- trees ----------
export const size = t => (t.big ? 2 : 1);
export function treeAt(f, x, y) { return f.trees.find(t => x >= t.x && x < t.x + size(t) && y >= t.y && y < t.y + size(t)); }
export const isFruit = t => FAMILY[t.p] === 'fruit' || t.k === 't' || t.airK === 't';
export const isFlower = t => FAMILY[t.p] === 'flower' || t.k === 't' || t.airK === 't';

function grid(f) {
  const g = new Map();
  for (const t of f.trees) for (let i = 0; i < size(t); i++) for (let j = 0; j < size(t); j++) g.set((t.x + i) + ',' + (t.y + j), t);
  return g;
}
// Everything that touches a tree (corners count).
function around(f, g, t, allGrown) {
  const trees = new Set(); let water = 0, rock = 0;
  for (let x = t.x - 1; x <= t.x + size(t); x++) for (let y = t.y - 1; y <= t.y + size(t); y++) {
    if (x >= t.x && x < t.x + size(t) && y >= t.y && y < t.y + size(t)) continue;
    if (!isOpen(f, x, y)) continue;
    const o = g.get(x + ',' + y);
    if (o) { if (o.grown || allGrown) trees.add(o); continue; }
    const ter = terrain(x, y);
    if (ter === 'water') water++; else if (ter === 'rock') rock++;
  }
  return { trees: [...trees], water, rock };
}
function fits(a, t, near, kindsLiving) {
  if (a.home === 'giant' ? !t.big : a.home === 'fruit' ? !isFruit(t) : a.home === 'flower' ? !isFlower(t) : a.home === 'air' ? !t.air : a.home ? t.p !== a.home : false) return false;
  const n = a.near, T = near.trees;
  if (n.any && T.length < n.any) return false;
  if (n.water && near.water < n.water) return false;
  if (n.rock && near.rock < n.rock) return false;
  if (n.fruit && T.filter(isFruit).length < n.fruit) return false;
  if (n.flower && T.filter(isFlower).length < n.flower) return false;
  if (n.giant && T.filter(o => o.big).length < n.giant) return false;
  if (n.kinds && new Set(T.map(o => o.p).filter(p => p !== t.p)).size < n.kinds) return false;
  if (n.flowerKinds && new Set(T.filter(isFlower).map(o => o.p)).size < n.flowerKinds) return false;
  if (a.forest && kindsLiving < a.forest) return false;
  return true;
}
// Free squares between two trees (0 = touching).
function gap(a, b) {
  const d = (p, s, q, r) => Math.max(q - (p + s), p - (q + r), 0);
  return Math.max(d(a.x, size(a), b.x, size(b)), d(a.y, size(a), b.y, size(b)));
}

// Works out which animals live where. Animals already at home stay while their wish holds,
// but a rarer animal may take the tree of a more common one (which then looks for another tree).
const RANK = Object.fromEntries(ANIMALS.map((a, i) => [a.id, i]));
function settle(f, trees, homes, allGrown) {
  const g = grid(f), byId = new Map(trees.map(t => [t.id, t])), cache = new Map();
  const near = t => { if (!cache.has(t.id)) cache.set(t.id, around(f, g, t, allGrown)); return cache.get(t.id); };
  let living = homes.filter(h => { const t = byId.get(h.t), a = animalById[h.a]; return t && a && (t.grown || allGrown) && fits(a, t, near(t), 99); });
  const came = [];
  const grown = trees.filter(t => t.grown || allGrown);
  for (const pass of [ANIMALS.filter(a => !a.forest), ANIMALS.filter(a => a.forest)]) for (const a of pass) {
    const kinds = new Set(living.map(h => h.a)).size, terr = a.territory ?? TERRITORY;
    for (const t of grown) {
      const lodger = living.find(h => h.t === t.id);
      if ((lodger && RANK[lodger.a] <= RANK[a.id]) || !fits(a, t, near(t), kinds)) continue;
      if (living.some(h => h.a === a.id && gap(byId.get(h.t), t) <= terr)) continue;
      if (lodger) living = living.filter(h => h !== lodger);
      const h = { a: a.id, t: t.id, gift: false }; living.push(h); came.push(h);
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
// Which animals would move in (once everything is grown) if this seed went on each free square.
export function hints(f, p, k) {
  const cells = [], homes = settle(f, f.trees, f.homes, true).living, g = grid(f);
  const lodger = new Map(homes.map(h => [h.t, RANK[h.a]])), byId = new Map(f.trees.map(t => [t.id, t])), kinds = new Set(homes.map(h => h.a)).size;
  const spots = homes.map(h => [h.a, byId.get(h.t)]);
  for (const key of f.lands) {
    const [lx, ly] = key.split(',').map(Number);
    for (let x = lx * LAND; x < (lx + 1) * LAND; x++) for (let y = ly * LAND; y < (ly + 1) * LAND; y++) {
      if (!canPlant(f, p, x, y)) continue;
      const old = treeAt(f, x, y), t = old ? { ...old, air: p, airK: k } : { id: -1, x, y, p, k };
      const put = o => { for (let i = 0; i < size(t); i++) for (let j = 0; j < size(t); j++) { const c = (t.x + i) + ',' + (t.y + j); o ? g.set(c, o) : g.delete(c); } };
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
// Four grown trees of one kind in a 2 x 2 square can become one giant.
export function giantSpots(f) {
  const g = grid(f), out = [];
  for (const t of f.trees) {
    const four = [t, g.get((t.x + 1) + ',' + t.y), g.get(t.x + ',' + (t.y + 1)), g.get((t.x + 1) + ',' + (t.y + 1))];
    if (four.every(o => o && !o.big && o.grown && o.p === t.p)) out.push({ x: t.x, y: t.y, p: t.p, ids: four.map(o => o.id) });
  }
  return out;
}
export function makeGiant(f, x, y) {
  const s = giantSpots(f).find(o => o.x === x && o.y === y); if (!s) return null;
  const four = s.ids.map(id => f.trees.find(t => t.id === id));
  const airs = four.filter(t => t.air);
  airs.slice(1).forEach(t => addSeed(f, t.air, t.airK));
  const from = four.map(t => t.k);
  const big = { id: f.nextId++, x, y, p: s.p, k: from.includes('t') ? 't' : from.includes('s') ? 's' : 'c', grown: true, big: true, from };
  if (airs[0]) { big.air = airs[0].air; big.airK = airs[0].airK; }
  f.trees = f.trees.filter(t => !s.ids.includes(t.id)); f.trees.push(big);
  return { tree: big, ...update(f) };
}

// ---------- life and new land ----------
export function life(f) {
  let n = f.seen.length * LIFE.firstOfKind;
  for (const t of f.trees) { if (t.grown) n += t.big ? LIFE.giant : LIFE.tree; if (t.air) n += LIFE.air; }
  for (const h of f.homes) n += animalById[h.a].life;
  return n;
}
export function landGoal(f) {
  let sum = 0;
  for (let i = 0; i < f.lands.length; i++) sum += LAND_STEPS[Math.min(i, LAND_STEPS.length - 1)];
  return sum;
}
export const canOpen = f => life(f) >= landGoal(f);
export function openLand(f, key) {
  if (!canOpen(f) || !nextLands(f).includes(key)) return null;
  f.lands.push(key);
  if (landType(key) === 'oldwood') pickCells(key, 3).forEach(([x, y], i) => f.trees.push({ id: f.nextId++, x, y, p: ['embauba', 'jeriva', 'aroeira'][i], k: 'c', grown: true }));
  return update(f);
}

// ---------- days and gifts ----------
export function newDay(f, known, rnd = Math.random) {
  f.day++;
  const grew = f.trees.filter(t => !t.grown); grew.forEach(t => (t.grown = true));
  const r = update(f);
  // animals that were already home leave a gift; one that arrives today starts tomorrow
  for (const h of f.homes) if (!r.came.includes(h)) h.gift = true;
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
  const out = [];
  for (const f of finds.filter(o => o.plant_id && o.plant_id !== 'other').sort((a, b) => new Date(a.created_at) - new Date(b.created_at))) {
    const same = f.lat != null && out.find(o => o.plant === f.plant_id && o.lat != null && distKm(o.lat, o.lng, f.lat, f.lng) < SAME_TREE_KM);
    if (same) { same.users.add(f.user_id); same.list.push(f); same.together ||= !!f.together; }
    else out.push({ key: f.id, plant: f.plant_id, lat: f.lat, lng: f.lng, zone: f.zone, users: new Set([f.user_id]), list: [f], together: !!f.together });
  }
  for (const o of out) o.kind = o.together ? 't' : o.users.size > 1 ? 's' : 'c';
  return out;
}
// Gives the seeds of new finds once. The same tree can pay again only when it gets better (c -> s or t).
export function claimFinds(f, finds) {
  const got = [];
  for (const o of realTrees(finds)) {
    const key = o.key + ':' + o.kind;
    if (f.claimed.includes(key)) continue;
    f.claimed.push(key);
    addSeed(f, o.plant, o.kind, SEEDS_PER_FIND);
    got.push({ plant: o.plant, kind: o.kind, n: SEEDS_PER_FIND });
  }
  return got;
}
