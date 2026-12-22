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
export const hasScene = (id, stage) => !!manifest[`${id}-${stage}-scene`];

export const plantFile = (id, stage = 'florida') => { const file = manifest[`${id}-${stage}`], toy = trees[`${id}-${stage}`]; return file ? src(file) : toy ? treeSrc(toy + '.webp') : ''; };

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

// Small green tree that marks a park on the map.
export const parkTree = () => (trees.park ? `<img src="${treeSrc(trees.park + '.webp')}" alt="" draggable="false">` : '');

// A little tree in the forest: the crown is its own layer, so it can move in the breeze.
// n (the tree's number) gives each tree its own rhythm. Giants also drop petals.
// animals = [{ spot, html }]: they live inside the tree. The ones on top have leaves in front of their feet and move with the crown.
export function treeLive(id, stage, n, { animals = [], still = false } = {}) {
  const file = trees[`${id}-${stage}`];
  if (!file) return plantImg(id, stage) + animals.map(a => a.html).join('');
  const spot = trees.spots?.[file] || {}, pic = (part, cls = '') => `<img class="${cls}" src="${treeSrc(file + part + '.webp')}" alt="" draggable="false">`;
  const html = (...spots) => animals.filter(a => spots.includes(a.spot)).map(a => a.html).join(''), top = html('top'), wrap = inner => `<span class="toy ${file}" style="--t:${3.6 + (n % 5) * 0.4}s;--d:${-((n * 1.7) % 8)}s${spot.pivot ? `;--pivot:${spot.pivot}%;--px:${spot.perch[0]}%;--perch:${spot.perch[1]}%` : ''}">${inner}</span>`;
  if (still) return animals.length ? wrap(pic('') + top + (top ? pic('', 'front') : '') + html('trunk', 'side', 'fly')) : treeImg(id, stage);
  const crown = `<span class="crown">${pic('-crown')}${top && top + pic('-crown', 'front')}</span>`;
  // spot.pivot: the crown layer includes the upper trunk, so an animal holding the trunk goes in front of it
  const hug = html('trunk');
  return wrap(pic('-base') + (spot.pivot ? crown + hug : hug + crown) + html('side', 'fly') + (stage === 'ancestral' ? '<i></i><i></i><i></i>' : ''));
}

// Full painted card picture with background (big cards). Falls back to the plant alone.
export function plantScene(id, stage = 'florida') {
  const file = manifest[`${id}-${stage}-scene`];
  if (file) return `<img class="scene" src="${src(file)}" alt="" draggable="false">`;
  if (stage === 'ancestral') return plantScene(id);   // not painted yet: the Bloom picture in the Ancestral frame
  return plantImg(id);   // not painted yet: the plant's own little tree, at every level
}
