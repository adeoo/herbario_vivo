// ============================================================
//  FOREST GAME: all the numbers and lists you may want to tune.
//  Rules live in src/forest/engine.js. Texts live in src/lang/*.js.
//  After a change, run `npm run sim` (bots play 60 days) and `npm test`.
// ============================================================

// Every plant is a fruit tree or a flower tree. A new plant only needs one line here.
// 'air' = grows on top of another tree instead of on the ground.
export const FAMILY = {
  pitanga: 'fruit', jabuticaba: 'fruit', aroeira: 'fruit', jeriva: 'fruit', embauba: 'fruit',
  quaresmeira: 'flower', 'ipe-amarelo': 'flower', 'ipe-roxo': 'flower', paineira: 'flower',
  'cravo-do-mato': 'air'
};
export const FAMILY_ICON = { fruit: 'cherries', flower: 'flower', air: 'flower-lotus', twin: 'heart' };

export const LAND = 5;            // a land is 5 x 5 squares
export const TERRITORY = 2;       // two animals of the same kind need more than this many squares between them
export const SEEDS_PER_FIND = 3;
export const START_HONEY = 3;
export const BASKET = 30;         // with this many seeds, animals keep their seed gifts until there is room

// "Life" of the forest: opens new land.
export const LIFE = { tree: 1, air: 1, giant: 10, firstOfKind: 5 };
// Extra life needed for the 1st, 2nd, 3rd... new land. After the list, the last number repeats forever.
export const LAND_STEPS = [30, 45, 60, 70];

// Animals, rarest first (the rarest gets the first choice of tree).
//   home   which tree it lives in: fruit | flower | giant | air (has an air plant) | <plant id>
//   near   what must touch that tree (corners count):
//          { fruit: 2 } { flower: 2 } { any: 4 } { giant: 1 } { kinds: 3 } { flowerKinds: 2 } { water: 1 } { rock: 1 }
//   forest how many kinds of animal must already live in the forest
//   gift   what it leaves every day: { same } { honey } { any } { flower } { rare }
export const ANIMALS = [
  { id: 'onca', home: 'giant', near: { giant: 1 }, forest: 6, gift: { any: 3 }, life: 15, territory: 8 },
  { id: 'coruja', home: 'giant', near: { rock: 1 }, land: 'hills', gift: { honey: 2 }, life: 8 },
  { id: 'sagui', home: 'giant', near: { any: 4 }, gift: { same: 2 }, life: 6 },
  { id: 'capivara', near: { water: 1, any: 3 }, land: 'river', gift: { any: 2 }, life: 6 },
  { id: 'preguica', home: 'embauba', near: { kinds: 4 }, gift: { rare: 2 }, life: 6 },
  { id: 'tucano', home: 'fruit', near: { giant: 1 }, gift: { any: 2 }, life: 6 },
  { id: 'beija', home: 'air', near: { flowerKinds: 2 }, gift: { flower: 1 }, life: 5 },
  { id: 'jatai', home: 'flower', near: { flower: 2 }, gift: { honey: 1 }, life: 4 },
  { id: 'sabia', home: 'fruit', near: { fruit: 2 }, gift: { same: 1 }, life: 4 }
];
export const animalById = Object.fromEntries(ANIMALS.map(a => [a.id, a]));
// Order used by the animal book and the "wish" line (easiest first).
export const BOOK = ['sabia', 'jatai', 'beija', 'sagui', 'tucano', 'preguica', 'capivara', 'coruja', 'onca'];
