// ============================================================
//  Plant identification.
//  v1 ('manual'): you choose the plant from the list; the list is
//  sorted so plants in season right now come first.
//  Later ('plantnet'): send the photo to a small server function
//  that calls Pl@ntNet with a secret key and returns
//  [{ id, confidence }] for plants in our list.
// ============================================================
import { CONFIG } from '../config.js';
import { PLANTS } from '../data/plants.js';

export async function identify(/* photoDataUrl */) {
  if (CONFIG.identify === 'plantnet') {
    // TODO v2: call the server function here and map scientific names to plant ids.
  }
  const m = new Date().getMonth() + 1;
  const inSeason = p => p.months.flower.includes(m) || p.months.fruit.includes(m);
  return PLANTS.slice().sort((a, b) => inSeason(b) - inSeason(a)).map(p => ({ id: p.id, confidence: null }));
}
