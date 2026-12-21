// Art loader: painted files (art/plants/manifest.json, made by tools/import-art.js)
// win over the code drawings in draw.js. To swap a picture, overwrite the file
// with the same name in art/plants/ (or re-run the import tool).
import { plantArt } from './draw.js';

let manifest = {};
export async function loadArtManifest() {
  try {
    const r = await fetch('art/plants/manifest.json', { cache: 'no-cache' });
    if (r.ok) manifest = await r.json();
  } catch { /* offline or missing: code drawings are used */ }
}
export const hasScene = (id, stage) => !!manifest[`${id}-${stage}-scene`];

// The plant alone (transparent): tiles, board squares, pickers.
export function plantImg(id, stage = 'florida', cls = '') {
  const file = manifest[`${id}-${stage}`];
  if (file) return `<img class="${cls}" src="art/plants/${file}" alt="" loading="lazy" draggable="false">`;
  return plantArt(id, stage).replace('<svg ', `<svg class="${cls}" aria-hidden="true" `);
}

// Full painted card picture with background (big cards). Falls back to the plant alone.
export function plantScene(id, stage = 'florida') {
  const file = manifest[`${id}-${stage}-scene`];
  if (file) return `<img class="scene" src="art/plants/${file}" alt="" draggable="false">`;
  return plantImg(id, stage);
}
