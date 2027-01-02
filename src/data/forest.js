// ============================================================
//  FOREST GAME: all the numbers and lists you may want to tune.
//  Rules live in src/forest/engine.js. Texts live in src/lang/*.js.
//  After a change, run `npm run sim` (bots play a whole year) and `npm test`.
// ============================================================

// Every plant is a fruit tree or a flower tree. A new plant only needs one line here.
// 'air' = grows on top of another tree instead of on the ground.
export const FAMILY = {
  pitanga: 'fruit', jabuticaba: 'fruit', aroeira: 'fruit', jeriva: 'fruit', embauba: 'fruit', goiabeira: 'fruit', clusia: 'fruit', 'pau-ferro': 'fruit', jucara: 'fruit', jatoba: 'fruit',
  sibipiruna: 'flower', primavera: 'flower', quaresmeira: 'flower', 'ipe-amarelo': 'flower', 'ipe-roxo': 'flower', 'ipe-branco': 'flower', paineira: 'flower', manaca: 'flower',
  'pau-brasil': 'flower', caliandra: 'flower', dedaleiro: 'flower', guapuruvu: 'flower',
  'cravo-do-mato': 'air', guaimbe: 'air',
  // January 2027
  abacaxi: 'fruit', mandacaru: 'fruit', maracuja: 'fruit', araucaria: 'fruit', cajueiro: 'fruit', butia: 'fruit', 'aroeira-salsa': 'fruit', 'abrico-de-macaco': 'fruit', cacaueiro: 'fruit', urucum: 'fruit', 'goiaba-serrana': 'fruit', buriti: 'fruit', araca: 'fruit', jenipapo: 'fruit', monguba: 'fruit', macauba: 'fruit', 'maracuja-doce': 'fruit', 'ora-pro-nobis': 'fruit', tamboril: 'fruit', 'chal-chal': 'fruit', cereja: 'fruit', uvaia: 'fruit', grumixama: 'fruit', cambuci: 'fruit', mutambo: 'fruit', saboeiro: 'fruit',
  'comigo-ninguem-pode': 'flower', 'ora-pro-nobis-de-arvore': 'flower', cambara: 'flower', vedelia: 'flower', ruelia: 'flower', biri: 'flower', begonia: 'flower', iris: 'flower', 'bananeira-do-mato': 'flower', alamanda: 'flower', mulungu: 'flower', xaxim: 'flower', 'brinco-de-princesa': 'flower', 'gengibre-azul': 'flower', 'cana-de-macaco': 'flower', 'onze-horas': 'flower', 'pingo-de-sangue': 'flower', trapoeraba: 'flower', dormideira: 'flower', aguape: 'flower', 'salsa-da-praia': 'flower', 'cipo-de-sao-joao': 'flower', sininho: 'flower', 'justicia-rosa': 'flower', corticeira: 'flower', 'begonia-maculata': 'flower', 'lantana-lilas': 'flower', 'dama-da-noite': 'flower', viuvinha: 'flower', 'unha-de-gato': 'flower', 'salvia-azul': 'flower', 'salvia-vermelha': 'flower', lanterninha: 'flower', dipladenia: 'flower', caete: 'flower', acucena: 'flower', 'vitoria-regia': 'flower', 'pata-de-vaca': 'flower', 'cassia-rosa': 'flower', canafistula: 'flower', angico: 'flower', 'acoita-cavalo': 'flower', 'sangra-dagua': 'flower', cedro: 'flower', 'pau-formiga': 'flower', 'falso-barbatimao': 'flower', sombreiro: 'flower',
  'barba-de-velho': 'air', caraguata: 'air', 'imbe-furado': 'air', 'flor-de-maio': 'air', 'chuva-de-ouro': 'air', 'cacto-macarrao': 'air'
};
export const FAMILY_ICON = { fruit: 'cherries', flower: 'flower', air: 'flower-lotus', twin: 'heart' };
export const PALMS = ['jeriva', 'jucara', 'butia', 'buriti', 'macauba'];

// How often you meet a plant on a walk: A everywhere, B common, C uncommon, D rare.
export const FREQ = {
  sibipiruna: 'A', primavera: 'A', quaresmeira: 'A', jeriva: 'A', clusia: 'A', guaimbe: 'A', 'ipe-roxo': 'A', pitanga: 'A',
  'ipe-amarelo': 'B', 'pau-ferro': 'B', paineira: 'B', aroeira: 'B', manaca: 'B', jabuticaba: 'B', goiabeira: 'B', 'ipe-branco': 'B',
  embauba: 'C', 'pau-brasil': 'C', caliandra: 'C', dedaleiro: 'C', 'cravo-do-mato': 'C',
  jucara: 'D', guapuruvu: 'D', jatoba: 'D',
  // January 2027: how common each one is in the city is a guess
  cambara: 'A', vedelia: 'A', ruelia: 'A', biri: 'A', begonia: 'A', 'bananeira-do-mato': 'A', alamanda: 'A', trapoeraba: 'A',
  'comigo-ninguem-pode': 'B', iris: 'B', 'barba-de-velho': 'B', abacaxi: 'B', maracuja: 'B', 'onze-horas': 'B', 'imbe-furado': 'B', 'aroeira-salsa': 'B', urucum: 'B', 'lantana-lilas': 'B', 'salvia-vermelha': 'B', dipladenia: 'B', araca: 'B', 'pata-de-vaca': 'B', monguba: 'B', canafistula: 'B', 'pau-formiga': 'B',
  saboeiro: 'C', 'ora-pro-nobis-de-arvore': 'C', mandacaru: 'C', caraguata: 'C', araucaria: 'C', mulungu: 'C', cajueiro: 'C', butia: 'C', 'brinco-de-princesa': 'C', 'gengibre-azul': 'C', 'cana-de-macaco': 'C', 'pingo-de-sangue': 'C', dormideira: 'C', aguape: 'C', 'cipo-de-sao-joao': 'C', sininho: 'C', 'justicia-rosa': 'C', corticeira: 'C', 'abrico-de-macaco': 'C', 'dama-da-noite': 'C', viuvinha: 'C', 'unha-de-gato': 'C', 'salvia-azul': 'C', lanterninha: 'C', acucena: 'C', 'cassia-rosa': 'C', 'maracuja-doce': 'C', 'flor-de-maio': 'C', 'chuva-de-ouro': 'C', 'cacto-macarrao': 'C', 'ora-pro-nobis': 'C', tamboril: 'C', angico: 'C', 'sangra-dagua': 'C', 'chal-chal': 'C', cereja: 'C', uvaia: 'C', grumixama: 'C', 'falso-barbatimao': 'C', sombreiro: 'C',
  xaxim: 'D', 'salsa-da-praia': 'D', cacaueiro: 'D', 'goiaba-serrana': 'D', buriti: 'D', 'begonia-maculata': 'D', caete: 'D', 'vitoria-regia': 'D', jenipapo: 'D', macauba: 'D', 'acoita-cavalo': 'D', cambuci: 'D', cedro: 'D', mutambo: 'D'
};
export const isRare = p => FREQ[p] === 'D';
// Different trees needed for [Bloom, Ancestral]. The first tree is a Sprout.
export const LEVELS = { A: [4, 10], B: [3, 8], C: [2, 5], D: [1, 3] };

// ---------- seeds ----------
// One rule for every seed: one photo, one seed. Each player's first photo of a real tree gives 1 seed
// (common, strong or twin: see claimTree in src/forest/engine.js). One animal gift a morning, also 1 seed.
export const BACK_DAYS = 30;                 // a tree pays again after this many days...
export const BACK_A_DAY = 3;                 // ...for at most this many trees a day
export const BASKET = 60;                    // with this many seeds, animals keep their seed gifts until there is room
export const SWAP = 3;                       // this many equal seeds become 1 seed of another plant you know
export const SWAP_HONEY = 2;                 // ...or this much honey, so spare seeds are never useless
export const START_SEEDS = ['pitanga', 'ipe-amarelo', 'quaresmeira'];
// The Curupira's morning letters: day -> [plant, kind, how many]
export const LETTERS = { 2: ['jeriva', 'c', 1], 3: ['pitanga', 's', 1], 4: ['ipe-amarelo', 'c', 1], 5: ['quaresmeira', 's', 1], 6: ['jeriva', 'c', 1], 7: ['pitanga', 'c', 1] };
export const AWAY_DAYS = 7, AWAY_SEEDS = 1;  // welcome-back letter after a week without playing
export const RARE_HINT_DAY = 56;

// ---------- honey, gifts and travel points ----------
export const START_HONEY = 3;
export const PICKS = 1;                      // gifts you can take each morning
export const HURRY = 5;                      // honey that shortens an animal's wait by one night (once a day for each animal)
export const STAMP_HONEY = 1, RING_HONEY = 5, GUEST_HONEY = 5, SLEEP_HONEY = 2, WEEK_HONEY = 3;
export const POINTS = { alien: 3, again: 1, mystery: 1 };
// Decorations are only for looks. They never touch the rules: trees can be planted over them.
export const DECOR = [{ id: 'mushrooms', cost: 3 }, { id: 'lantern', cost: 6 }, { id: 'bench', cost: 9 }, { id: 'birdhouse', cost: 12 }, { id: 'picnic', cost: 15 }, { id: 'hammock', cost: 20 }];

// ---------- life and land ----------
// "Life" of the forest: opens new land. 'found' = each real tree the pair has found, for ever. 'copy' = a second animal of the same kind.
export const LIFE = { tree: 1, air: 1, giant: 4, firstOfKind: 5, found: 2, copy: 1 };
// Extra life needed for the 1st, 2nd, 3rd... new piece of 7 tiles. It slowly gets more, so a big forest stays light on the phone.
export const landStep = i => [20, 13, 15][i] ?? Math.round(0.7 * (26 + 2 * Math.floor(i / 10)));
export const LAND_HONEY = 2;                 // honey that replaces 1 missing life when you open land early
export const TERRITORY = 2;                  // two animals of the same kind need more than this many tiles between them
export const ANTS_DAYS = 3;                  // an embauba this old has ants, and only then sloths like it

// ---------- animals ----------
// Rarest first (the rarest gets the first choice of tree).
//   home   which tree it lives in: fruit | flower | giant | anc (Ancestral) | air (has an air plant) | rare | palm | ants | <plant id>
//   near   what must touch that tree (a tile has 6 neighbours): any, kinds, fruit, flower, flowerKinds, giant, strong, twin,
//          and ground: water, pond, flog (floating log), rock, log, blooms, sea
//   plus   since January 2027 the wish asks for this many more trees (`any` and `kinds`); animals that already lived in a forest keep the old wish
//   nights how long the wish must stay true before it moves in for good
//   gift   what this KIND leaves every day (one gift per kind, however many live here): { same } { honey } { any } { flower } { rare }
//   (gift.rare = the plant you have least of, never a rare plant)
export const ANIMALS = [
  { id: 'peixeboi', home: 'rare', near: { flog: 1, twin: 2 }, land: 'lake', nights: 21, gift: { any: 1 }, life: 15, territory: 8 },
  { id: 'onca', home: 'anc', near: { giant: 1, kinds: 4 }, plus: 1, nights: 21, gift: { any: 1 }, life: 15, territory: 8 },
  { id: 'boto', near: { sea: 1, twin: 1, any: 5 }, plus: 1, land: 'coast', nights: 10, gift: { honey: 2 }, life: 10, territory: 4 },
  { id: 'parda', home: 'giant', near: { rock: 1, kinds: 5 }, plus: 1, land: 'hills', nights: 10, gift: { any: 1 }, life: 10, territory: 5 },
  { id: 'anta', home: 'palm', near: { flog: 1, fruit: 3 }, land: 'lake', nights: 10, gift: { rare: 1 }, life: 10, territory: 4 },
  { id: 'bugio', home: 'giant', near: { strong: 1, any: 5 }, plus: 1, nights: 10, gift: { same: 1 }, life: 8, territory: 3 },
  { id: 'lontra', near: { flog: 1, any: 5 }, plus: 1, land: 'lake', nights: 10, gift: { honey: 1 }, life: 8, territory: 3 },
  { id: 'preguica', home: 'ants', near: { kinds: 5 }, plus: 1, land: 'oldwood', nights: 10, gift: { rare: 1 }, life: 8 },
  { id: 'coruja', home: 'giant', near: { rock: 1, any: 4 }, plus: 1, land: 'hills', nights: 5, gift: { honey: 1 }, life: 8 },
  { id: 'sagui', home: 'giant', near: { any: 6 }, plus: 1, nights: 5, gift: { same: 1 }, life: 4 },
  { id: 'capivara', near: { water: 1, any: 5 }, plus: 1, land: 'river', nights: 5, gift: { any: 1 }, life: 6 },
  { id: 'quati', near: { kinds: 6 }, plus: 1, nights: 5, gift: { any: 1 }, life: 6 },
  { id: 'tucano', home: 'fruit', near: { giant: 1, any: 5 }, plus: 1, nights: 5, gift: { any: 1 }, life: 5 },
  { id: 'teiu', near: { rock: 1, kinds: 4 }, plus: 1, land: 'hills', nights: 5, gift: { honey: 1 }, life: 5 },
  { id: 'garca', near: { water: 1, flower: 3 }, land: 'river', nights: 5, gift: { flower: 1 }, life: 5 },
  { id: 'tatu', near: { log: 1, kinds: 4 }, plus: 1, nights: 5, gift: { any: 1 }, life: 5 },
  { id: 'perereca', near: { pond: 1, any: 5 }, plus: 1, land: 'lake', nights: 0, gift: { honey: 1 }, life: 5 },
  { id: 'beija', home: 'air', near: { flowerKinds: 2 }, nights: 0, gift: { flower: 1 }, life: 5 },
  { id: 'gamba', near: { any: 6 }, nights: 3, gift: { any: 1 }, life: 4 },
  { id: 'maritaca', home: 'jeriva', near: { any: 3 }, plus: 1, nights: 0, gift: { same: 1 }, life: 4 },
  { id: 'borboleta', home: 'flower', near: { blooms: 1, any: 3 }, plus: 1, nights: 0, gift: { flower: 1 }, life: 4 },
  { id: 'bemtevi', near: { kinds: 4 }, plus: 1, nights: 0, gift: { any: 1 }, life: 4 },
  { id: 'jatai', home: 'flower', near: { flower: 2 }, nights: 0, gift: { honey: 1 }, life: 4 },
  { id: 'sabia', home: 'fruit', near: { fruit: 2 }, nights: 0, gift: { same: 1 }, life: 4 }
];
export const animalById = Object.fromEntries(ANIMALS.map(a => [a.id, a]));

// Animals hear about the forest in chapters. A chapter opens once you have found this many different trees,
// but not before day `from`, and at the latest on day `by`, so nobody gets stuck.
export const CHAPTERS = [
  { trees: 0, from: 0, by: 0, animals: ['sabia', 'jatai', 'borboleta', 'bemtevi', 'maritaca', 'gamba'] },
  { trees: 6, from: 5, by: 14, animals: ['beija', 'perereca'] },
  { trees: 20, from: 13, by: 35, animals: ['tatu', 'capivara'] },
  { trees: 45, from: 28, by: 65, animals: ['sagui', 'preguica'] },
  { trees: 78, from: 50, by: 100, animals: ['teiu', 'lontra'] },
  { trees: 118, from: 78, by: 145, animals: ['coruja', 'anta'] },
  // from here on one animal at a time, so there is no long gap without a new one
  { trees: 150, from: 104, by: 170, animals: ['tucano'] },
  { trees: 182, from: 126, by: 195, animals: ['bugio'] },
  { trees: 214, from: 148, by: 220, animals: ['garca'] },
  { trees: 246, from: 170, by: 245, animals: ['boto'] },
  { trees: 280, from: 195, by: 270, animals: ['quati'] },
  { trees: 315, from: 220, by: 295, animals: ['parda'] },
  { trees: 350, from: 245, by: 320, animals: ['peixeboi'] },
  { trees: 390, from: 270, by: 340, animals: ['onca'] }
];
// Order used by the animal book and the "wish" line (easiest first).
export const BOOK = CHAPTERS.flatMap(c => c.animals);

// Guests visit only in their real months, and come back the next year. Nothing else depends on them.
// Sources for the months: tesourinha (WikiAves), humpback whales on the north coast of Sao Paulo (May to November, most in June and July).
// The other four follow the plant they are tied to.
export const GUESTS = [
  { id: 'vagalume', months: [11, 12, 1], near: { log: 1, any: 1 } },
  { id: 'mamangava', months: [2, 3, 4], home: 'quaresmeira', near: { any: 1 } },
  { id: 'saira', months: [4, 5, 6], home: 'palm', near: { fruit: 1 } },
  { id: 'jubarte', months: [6, 7, 8], near: { sea: 1 } },
  { id: 'periquito', months: [7, 8, 9], home: 'ipe', near: { any: 2 } },
  { id: 'tesourinha', months: [9, 10, 11], near: { blooms: 1 } }
];
export const guestById = Object.fromEntries(GUESTS.map(g => [g.id, g]));

// One small wish a week. Walking wishes and forest wishes take turns, so a week without a walk still has something to do.
export const WEEK_WALK = [{ id: 'trees', goal: 2 }, { id: 'stage', goal: 1 }, { id: 'other', goal: 1 }, { id: 'visit', goal: 1 }];
export const WEEK_FOREST = [{ id: 'plant', goal: 5 }, { id: 'kinds', goal: 3 }, { id: 'gifts', goal: 4 }];
