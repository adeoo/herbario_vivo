// ============================================================
//  FOREST GAME: all the numbers and lists you may want to tune.
//  Rules live in src/forest/engine.js. Texts live in src/lang/*.js.
//  After a change, run `npm run sim` (bots play 90 days) and `npm test`.
// ============================================================

// Every plant is a fruit tree or a flower tree. A new plant only needs one line here.
// 'air' = grows on top of another tree instead of on the ground.
export const FAMILY = {
  pitanga: 'fruit', jabuticaba: 'fruit', aroeira: 'fruit', jeriva: 'fruit', embauba: 'fruit',
  quaresmeira: 'flower', 'ipe-amarelo': 'flower', 'ipe-roxo': 'flower', paineira: 'flower',
  'cravo-do-mato': 'air'
};
export const FAMILY_ICON = { fruit: 'cherries', flower: 'flower', air: 'flower-lotus', twin: 'heart' };

export const TERRITORY = 2;       // two animals of the same kind need more than this many tiles between them
export const SEEDS_PER_FIND = 3;
export const START_HONEY = 3;
export const BASKET = 30;         // with this many seeds, animals keep their seed gifts until there is room

// "Life" of the forest: opens new land. 'found' = each real tree the pair has found, for ever.
export const LIFE = { tree: 1, air: 1, giant: 4, firstOfKind: 5, found: 2 };
// Extra life needed for the 1st, 2nd, 3rd... new piece of 7 tiles. After the list, the last number repeats forever.
export const LAND_STEPS = [28, 12, 14, 16, 17];

// Animals, rarest first (the rarest gets the first choice of tree).
//   home   which tree it lives in: fruit | flower | giant | air (has an air plant) | <plant id>
//   near   what must touch that tree (a tile has 6 neighbours):
//          { fruit: 2 } { flower: 2 } { any: 4 } { giant: 1 } { kinds: 3 } { flowerKinds: 2 } { water: 1 } { pond: 1 } { rock: 1 } { log: 1 } { blooms: 1 }
//   forest how many kinds of animal must already live in the forest
//   gift   what this KIND leaves every day (one gift per kind, however many live here): { same } { honey } { any } { flower } { rare }
export const ANIMALS = [
  { id: 'onca', home: 'giant', near: { giant: 1 }, forest: 10, gift: { any: 2 }, life: 15, territory: 8 },
  { id: 'coruja', home: 'giant', near: { rock: 1 }, land: 'hills', gift: { honey: 2 }, life: 8 },
  { id: 'sagui', home: 'giant', near: { any: 4 }, gift: { same: 1 }, life: 4 },
  { id: 'capivara', near: { water: 1, any: 3 }, land: 'river', gift: { any: 1 }, life: 6 },
  { id: 'preguica', home: 'embauba', near: { kinds: 4 }, gift: { rare: 1 }, life: 6 },
  { id: 'tucano', home: 'fruit', near: { giant: 1 }, gift: { any: 1 }, life: 5 },
  { id: 'perereca', near: { pond: 1, any: 3 }, land: 'lake', gift: { honey: 1 }, life: 5 },
  { id: 'beija', home: 'air', near: { flowerKinds: 2 }, gift: { flower: 1 }, life: 5 },
  { id: 'tatu', near: { log: 1, any: 3 }, gift: { any: 1 }, life: 5 },
  { id: 'borboleta', home: 'flower', near: { blooms: 1, any: 2 }, gift: { flower: 1 }, life: 4 },
  { id: 'jatai', home: 'flower', near: { flower: 2 }, gift: { honey: 1 }, life: 4 },
  { id: 'sabia', home: 'fruit', near: { fruit: 2 }, gift: { same: 1 }, life: 4 }
];
export const animalById = Object.fromEntries(ANIMALS.map(a => [a.id, a]));
// Order used by the animal book and the "wish" line (easiest first).
export const BOOK = ['sabia', 'jatai', 'borboleta', 'tatu', 'beija', 'sagui', 'tucano', 'perereca', 'preguica', 'capivara', 'coruja', 'onca'];
