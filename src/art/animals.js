// The toy animals (art/animals/<id>.webp, cut with tools/art/cut-animals.py) and where each one lives in the forest.

// place, size (1 = normal), trick when tapped (src/art/life.js), way of moving on the ground.
//   leaves: comes out of the crown, trunk: holds on to it and also hides in the crown, ground: walks around the tree,
//   air: flies from flower to flower, water: swims in the water tile next to its tree.
export const SPOT = {
  sabia: ['leaves', 0.95, 'sing'], bemtevi: ['leaves', 0.95, 'sing'], maritaca: ['leaves', 1, 'dance'], tucano: ['leaves', 1.15, 'nod'], coruja: ['leaves', 1.05, 'look'], saira: ['leaves', 0.85, 'sing'], periquito: ['leaves', 0.9, 'dance'], tesourinha: ['leaves', 1.05, 'sing'],
  jatai: ['air', 0.7, 'loop'], borboleta: ['air', 0.85, 'loop'], beija: ['air', 0.95, 'loop'], mamangava: ['air', 0.75, 'loop'], vagalume: ['air', 0.75, 'loop'],
  preguica: ['trunk', 1, 'love'], sagui: ['trunk', 0.9, 'swing'], bugio: ['trunk', 1.1, 'swing'],
  gamba: ['ground', 0.95, 'faint'], tatu: ['ground', 0.9, 'roll'], teiu: ['ground', 1.05, 'jump'], quati: ['ground', 1, 'jump'], perereca: ['ground', 0.65, 'jump', 'hop'], garca: ['ground', 1.1, 'nod'], capivara: ['ground', 1.1, 'love'], parda: ['ground', 1.2, 'jump'], anta: ['ground', 1.25, 'love'], onca: ['ground', 1.3, 'jump'],
  lontra: ['water', 0.9, 'roll'], peixeboi: ['water', 1.05, 'roll'], boto: ['water', 1.05, 'leap'], jubarte: ['water', 1.35, 'leap']
};
// Eyelids, so they blink: colour, then each eye [from the left, from the top, radius] in % of the picture. Insects have none.
export const EYES = {
  anta: ['#6e4f3e', [78, 48, 3.3]], beija: ['#164abc', [76, 42, 2.7]], bemtevi: ['#4a3a33', [70, 23, 4.3]], boto: ['#a49a9f', [75, 71, 3]], bugio: ['#645449', [42, 14, 3], [50, 15, 3]],
  capivara: ['#bc885c', [69, 31, 3.7]], coruja: ['#e3cfa8', [61, 19, 6.3], [79, 18, 4.3]], gamba: ['#e9d9c1', [82, 65, 3.7], [95, 62, 2]], garca: ['#e4e2d8', [62, 6, 2.7]], jubarte: ['#596173', [66, 58, 2.3]],
  lontra: ['#c38d6f', [82, 56, 2.7], [96, 54, 1.7]], maritaca: ['#7490b6', [74, 16, 5.3]], onca: ['#e6ab72', [83, 30, 3], [95, 28, 2]], parda: ['#ebb37d', [87, 36, 2.7], [96, 35, 1.7]], peixeboi: ['#9c9087', [74, 51, 3.3], [92, 48, 2]],
  perereca: ['#7fb43c', [59, 19, 8.7], [87, 12, 3.7]], periquito: ['#86b41f', [83, 26, 3.7]], preguica: ['#8a6a52', [53, 18, 3.7], [71, 23, 3.7]], quati: ['#7a4a30', [72, 52, 3.3], [83, 51, 1.7]], sabia: ['#9a6f44', [73, 14, 4.7]],
  sagui: ['#725544', [45, 18, 3.3], [54, 21, 3.3]], saira: ['#2fb4c4', [78, 29, 4.3]], tatu: ['#7e5332', [83, 69, 3.3]], teiu: ['#5a4a40', [80, 56, 3.7]], tesourinha: ['#3e3737', [84, 18, 3]], tucano: ['#4f7db2', [46, 21, 4.3]]
};
const pic = id => `<img src="${globalThis.HV_FILES?.[id + '.webp'] || `art/animals/${id}.webp`}" alt="" draggable="false">`;
export const ANIMALS_ART = Object.fromEntries(Object.keys(SPOT).map(id => [id, pic(id)]));
export const animalArt = id => ANIMALS_ART[id];
export const CURUPIRA = pic('curupira');

// Rings in the water around a swimming animal.
export const RIPPLE = '<svg class="ripple" viewBox="0 0 60 24" aria-hidden="true"><ellipse cx="30" cy="11" rx="27" ry="8" fill="#8fdcd8" opacity=".75"/><path d="M4 11q6-4 13 0t13 0t13 0t13 0M12 17q5-3 9 0t9 0t9 0t9 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/></svg>';
