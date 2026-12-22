// Art loader: painted files (art/plants/manifest.json, made by tools/import-art.js)
// win over the code drawings in draw.js. To swap a picture, overwrite the file
// with the same name in art/plants/ (or re-run the import tool).
import { plantArt } from './draw.js';

let manifest = {};
let trees = {};   // little toy trees for the map and the forest: art/trees/manifest.json
// The one-file build (tools/build-onefile.js) carries the pictures inside the page.
const src = file => window.HV_FILES?.[file] || 'art/plants/' + file;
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

export const plantFile = (id, stage = 'florida') => src(manifest[`${id}-${stage}`]);

// The plant alone (transparent): tiles, board squares, pickers.
export function plantImg(id, stage = 'florida', cls = '') {
  const file = manifest[`${id}-${stage}`];
  if (file) return `<img class="${cls}" src="${src(file)}" alt="" loading="lazy" draggable="false">`;
  return plantArt(id, stage).replace('<svg ', `<svg class="${cls}" aria-hidden="true" `);
}

const treeSrc = file => window.HV_FILES?.[file] || 'art/trees/' + file;

// A little tree standing still (map, seed basket). Plants without a toy tree keep their old picture.
export function treeImg(id, stage = 'florida') {
  const file = trees[`${id}-${stage}`];
  return file ? `<img src="${treeSrc(file + '.webp')}" alt="" draggable="false">` : plantImg(id, stage);
}

// Small green tree that marks a park on the map.
export const parkTree = () => (trees.park ? `<img src="${treeSrc(trees.park + '.webp')}" alt="" draggable="false">` : '');

// A little tree in the forest: the crown is its own layer, so it can move in the breeze.
// n (the tree's number) gives each tree its own rhythm. Giants also drop petals.
export function treeLive(id, stage, n) {
  const file = trees[`${id}-${stage}`];
  if (!file) return plantImg(id, stage);
  const layer = part => `<img class="${part}" src="${treeSrc(`${file}-${part}.webp`)}" alt="" draggable="false">`;
  return `<span class="toy ${file}" style="--t:${3.6 + (n % 5) * 0.4}s;--d:${-((n * 1.7) % 8)}s">${layer('base')}${layer('crown')}${stage === 'ancestral' ? '<i></i><i></i><i></i>' : ''}</span>`;
}

// Full painted card picture with background (big cards). Falls back to the plant alone.
export function plantScene(id, stage = 'florida') {
  const file = manifest[`${id}-${stage}-scene`];
  if (file) return `<img class="scene" src="${src(file)}" alt="" draggable="false">`;
  return plantImg(id, stage);
}
