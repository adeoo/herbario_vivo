// Art loader: painted files (art/plants/manifest.json, made by tools/import-art.js)
// win over the code drawings in draw.js. To swap a picture, overwrite the file
// with the same name in art/plants/ (or re-run the import tool).
import { plantArt } from './draw.js';

let manifest = {};
// The one-file build (tools/build-onefile.js) carries the pictures inside the page.
const src = file => window.HV_FILES?.[file] || 'art/plants/' + file;
export async function loadArtManifest() {
  if (window.HV_MANIFEST) { manifest = window.HV_MANIFEST; return; }
  try {
    const r = await fetch('art/plants/manifest.json', { cache: 'no-cache' });
    if (r.ok) manifest = await r.json();
  } catch { /* offline or missing: code drawings are used */ }
}
export const hasScene = (id, stage) => !!manifest[`${id}-${stage}-scene`];

export const plantFile = (id, stage = 'florida') => src(manifest[`${id}-${stage}`]);

// The plant alone (transparent): tiles, board squares, pickers.
export function plantImg(id, stage = 'florida', cls = '') {
  const file = manifest[`${id}-${stage}`];
  if (file) return `<img class="${cls}" src="${src(file)}" alt="" loading="lazy" draggable="false">`;
  return plantArt(id, stage).replace('<svg ', `<svg class="${cls}" aria-hidden="true" `);
}

// Full painted card picture with background (big cards). Falls back to the plant alone.
export function plantScene(id, stage = 'florida') {
  const file = manifest[`${id}-${stage}-scene`];
  if (file) return `<img class="scene" src="${src(file)}" alt="" draggable="false">`;
  return plantImg(id, stage);
}
