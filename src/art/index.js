// Art loader: painted files (art/plants/manifest.json, made by tools/import-art.js)
// win over the code drawings in draw.js. To swap a picture, overwrite the file
// with the same name in art/plants/ (or re-run the import tool).
import { plantArt } from './draw.js';

let manifest = {};
let trees = {};   // little toy trees for the map and the forest: art/trees/manifest.json
// The one-file build (tools/build-onefile.js) carries the pictures inside the page.
const src = file => window.HV_FILES?.[file] || 'art/plants/' + file;
const treeSrc = file => window.HV_FILES?.[file] || 'art/trees/' + file;
export async function loadArtManifest() {
  if (window.HV_MANIFEST) { manifest = window.HV_MANIFEST; trees = window.HV_TREES || {}; return; }
  try {
    const r = await fetch('art/plants/manifest.json', { cache: 'no-cache' });
    if (r.ok) manifest = await r.json();
  } catch { /* offline or missing: code drawings are used */ }
  try {
    const r = await fetch('art/trees/manifest.json', { cache: 'no-cache' });
    if (r.ok) trees = await r.json();
  } catch { /* the plant pictures are used instead */ }
}
export const hasScene = (id, stage) => !!(manifest[`${id}-${stage}-scene`] || manifest[`${id}-${stage}-back`]);

// A card made from a real photo has two layers: the card with its scene, and what comes out of the card.
// In the album the small pictures do. A big card shows them at once, until its full pictures have arrived.
export function photoCard(id, stage, mini = false) {
  if (stage === 'ancestral' && !hasScene(id, stage)) stage = 'florida';   // the Bloom picture stands in
  const back = manifest[`${id}-${stage}-back`], top = manifest[`${id}-${stage}-top`];
  return back && top ? [back, top].map((f, i) => `<img class="${i ? 'st-top' : 'st-card'}" src="${window.HV_FILES ? src(f) : 'art/plants/small/' + f}"${mini || window.HV_FILES ? '' : ` data-full="${src(f)}"`} alt="" loading="lazy" draggable="false">`) : null;
}
// Load events do not bubble, so this listens on the way down. Without internet the small picture stays.
if (typeof document !== 'undefined') document.addEventListener('load', async e => {
  const el = e.target, url = el.dataset?.full; if (!url) return;
  delete el.dataset.full;
  const full = new Image(); full.src = url;
  try { await full.decode(); } catch { return; }
  el.decoding = 'sync'; el.src = url;
}, true);

// Fetch the full pictures of these cards ahead of time, one by one and only when nothing else is going on.
export async function fetchAhead(cards, here) {
  for (const [id, stage] of cards) for (const f of [manifest[`${id}-${stage}-back`], manifest[`${id}-${stage}-top`]]) {
    if (!f || window.HV_FILES) continue;
    await new Promise(r => (window.requestIdleCallback || setTimeout)(r));
    if (!here()) return;
    try { await (await fetch(src(f), { priority: 'low' })).blob(); } catch { return; }
  }
}

export const plantFile = (id, stage = 'florida') => { const file = manifest[`${id}-${stage}`], toy = trees[`${id}-${stage}`]; return file ? src(file) : toy ? treeSrc(toy + '.webp') : ''; };

// A close-up: a round cut of the plant's Bloom picture. at = [x, y, width] in pixels of that picture (src/data/closeups.js).
export function closeUp(id, [x, y, d]) {
  const file = manifest[`${id}-florida-top`], W = 1200, H = 1590, pc = (p, all) => ((100 * (p - d / 2)) / (all - d)).toFixed(2) + '%';
  return file ? `<span class="closeup" style="background-image:url('${src(file)}');background-size:${((100 * W) / d).toFixed(1)}% auto;background-position:${pc(x, W)} ${pc(y, H)}"></span>` : '';
}

// The plant alone (transparent): tiles, board squares, pickers.
export function plantImg(id, stage = 'florida', cls = '') {
  const file = manifest[`${id}-${stage}`];
  if (file) return `<img class="${cls}" src="${src(file)}" alt="" loading="lazy" draggable="false">`;
  const toy = trees[`${id}-${stage}`];   // a new plant without a card picture yet: its little tree
  if (toy) return `<img class="${cls}" src="${treeSrc(toy + '.webp')}" alt="" loading="lazy" draggable="false">`;
  return plantArt(id, stage).replace('<svg ', `<svg class="${cls}" aria-hidden="true" `);
}

// A little tree standing still (map, seed basket). Plants without a toy tree keep their old picture.
export function treeImg(id, stage = 'florida') {
  const file = trees[`${id}-${stage}`];
  return file ? `<img src="${treeSrc(file + '.webp')}" alt="" draggable="false">` : plantImg(id, stage);
}

// A plant growing on another tree: only its leaves and flower, without the ground.
export const airImg = id => `<img src="${treeSrc(trees[id + '-florida'] + '-crown.webp')}" alt="" draggable="false">`;

// A little tree in the forest: the crown is its own layer, so it can move in the breeze.
// n (the tree's number) gives each tree its own rhythm. Giants also drop petals.
// home: animals live here (src/art/life.js puts them in), so a tree that stands still gets its frame too.
export function treeLive(id, stage, n, { home = false, still = false } = {}) {
  const file = trees[`${id}-${stage}`];
  if (!file) return plantImg(id, stage);
  if (still && !home) return treeImg(id, stage);
  const spot = trees.spots?.[file] || {}, pic = part => `<img src="${treeSrc(file + part + '.webp')}" alt="" draggable="false">`;
  const inner = still ? pic('') : `${pic('-base')}<span class="crown">${pic('-crown')}</span>${stage === 'ancestral' ? '<i></i><i></i><i></i>' : ''}`;
  return `<span class="toy ${file}" style="--t:${3.6 + (n % 5) * 0.4}s;--d:${-((n * 1.7) % 8)}s${spot.pivot ? `;--pivot:${spot.pivot}%` : ''}">${inner}</span>`;
}
// Places in the crown where an animal can come out of the leaves: [% from the left, % from the top], best one first.
export const nooksOf = (id, stage) => trees.spots?.[trees[`${id}-${stage}`]]?.nooks || [[50, 25]];

// Full painted card picture with background (big cards). Falls back to the plant alone.
export function plantScene(id, stage = 'florida') {
  const file = manifest[`${id}-${stage}-scene`];
  if (file) return `<img class="scene" src="${src(file)}" alt="" draggable="false">`;
  if (stage === 'ancestral') return plantScene(id);   // not painted yet: the Bloom picture in the Ancestral frame
  return plantImg(id);   // not painted yet: the plant's own little tree, at every level
}
