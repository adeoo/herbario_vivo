// The toy animals (art/animals/<id>.webp, cut with tools/art/cut-animals.py) and where each one lives in the forest.

// Place and size (1 = normal). top: on the crown, trunk: holding on to it, side: on the ground beside it,
// fly: in the air next to the crown, water: in the water tile next to its tree.
export const SPOT = {
  sabia: ['top', 0.95], bemtevi: ['top', 0.95], maritaca: ['top', 1], tucano: ['top', 1.15], coruja: ['top', 1.05], saira: ['top', 0.85], periquito: ['top', 0.9], tesourinha: ['top', 1.05],
  jatai: ['fly', 0.75], borboleta: ['fly', 0.95], beija: ['fly', 1.05], mamangava: ['fly', 0.85], vagalume: ['fly', 0.85],
  preguica: ['trunk', 1], sagui: ['trunk', 0.9], bugio: ['trunk', 1.1],
  gamba: ['side', 0.95], tatu: ['side', 0.95], teiu: ['side', 1.1], quati: ['side', 1.05], perereca: ['side', 0.65], garca: ['side', 1.15], capivara: ['side', 1.15], parda: ['side', 1.3], anta: ['side', 1.35], onca: ['side', 1.4],
  lontra: ['water', 0.9], peixeboi: ['water', 1.05], boto: ['water', 1.05], jubarte: ['water', 1.35]
};
const pic = id => `<img src="${globalThis.HV_FILES?.[id + '.webp'] || `art/animals/${id}.webp`}" alt="" draggable="false">`;
export const ANIMALS_ART = Object.fromEntries(Object.keys(SPOT).map(id => [id, pic(id)]));
export const animalArt = id => ANIMALS_ART[id];
export const CURUPIRA = pic('curupira');

// Rings in the water around a swimming animal.
export const RIPPLE = '<svg class="ripple" viewBox="0 0 60 24" aria-hidden="true"><ellipse cx="30" cy="11" rx="27" ry="8" fill="#8fdcd8" opacity=".75"/><path d="M4 11q6-4 13 0t13 0t13 0t13 0M12 17q5-3 9 0t9 0t9 0t9 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/></svg>';
