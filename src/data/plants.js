// ============================================================
//  PLANTS: the cards of the game.
//  To ADD a plant: copy one block, give it a new id, and add its
//  drawing in src/art/plants.js (or a file in art/plants/<id>-<stage>.svg
//  and list it under `files`).
//  To REMOVE a plant: delete its block. Nothing else breaks.
//
//  role  = what the card does in the Clareira puzzle:
//          pioneira | grande | frutifera | palmeira | epifita
//  copies = how many copies go into the Clareira deck.
//          Keep the role totals at 6/5/4/4/3 (pioneira/grande/frutifera/epifita/palmeira)
//          or re-run `npm run sim` to re-check balance.
//  short  = short name used on the small puzzle cards
//  rarity = 1 common … 4 legendary
//  set    = album page id (see SETS below)
// ============================================================
import CATALOG from './catalog.js';

export const PLANTS = [
  {
    id: 'embauba', short: 'Embaúba', role: 'pioneira', copies: 2, rarity: 1, set: 'pioneiras',
    name: { pt: 'Embaúba', en: 'Embaúba' }, sci: 'Cecropia pachystachya',
    hint: { pt: 'Folhas enormes em forma de mão, prateadas por baixo. Tronco claro com anéis.', en: 'Huge hand-shaped leaves, silvery underneath. Pale trunk with rings.' },
    fact: { pt: 'Preguiças e tucanos adoram! É uma das primeiras árvores a crescer numa clareira.', en: 'Sloths and toucans love it! One of the first trees to grow in a clearing.' },
    months: { flower: [9, 10, 11], fruit: [12, 1, 2] }
  },
  {
    id: 'aroeira', short: 'Aroeira', role: 'pioneira', copies: 2, rarity: 1, set: 'pioneiras',
    name: { pt: 'Aroeira-pimenteira', en: 'Brazilian peppertree' }, sci: 'Schinus terebinthifolia',
    hint: { pt: 'Folhinhas em fileira e cachos de bolinhas vermelhas (a pimenta-rosa!).', en: 'Small leaflets in rows and bunches of red berries (pink pepper!).' },
    fact: { pt: 'A pimenta-rosa do supermercado vem dela.', en: 'The "pink pepper" you buy at the shop comes from this tree.' },
    months: { flower: [9, 10, 11, 12], fruit: [1, 2, 3, 4, 5, 6] }
  },
  {
    id: 'quaresmeira', short: 'Quaresmeira', role: 'pioneira', copies: 2, rarity: 1, set: 'pioneiras',
    name: { pt: 'Quaresmeira', en: 'Glory tree (Quaresmeira)' }, sci: 'Pleroma granulosum',
    hint: { pt: 'Flores roxas grandes cobrindo a copa. Folhas ásperas com 3 nervuras.', en: 'Big purple flowers covering the crown. Rough leaves with 3 veins.' },
    fact: { pt: 'Floresce na Quaresma (fevereiro a abril), daí o nome.', en: 'It blooms around Lent (Feb to Apr), which gives it its name.' },
    months: { flower: [2, 3, 4, 6, 7], fruit: [5, 6] }
  },
  {
    id: 'ipe-amarelo', short: 'Ipê-amarelo', role: 'grande', copies: 2, rarity: 2, set: 'ipes-de-sp',
    name: { pt: 'Ipê-amarelo', en: 'Yellow ipê' }, sci: 'Handroanthus albus',
    hint: { pt: 'No inverno perde as folhas e vira uma bola amarela de flores.', en: 'In winter it drops its leaves and turns into a ball of yellow flowers.' },
    fact: { pt: 'É a árvore-símbolo do Brasil.', en: 'It is Brazil’s national tree.' },
    months: { flower: [7, 8, 9], fruit: [9, 10] }
  },
  {
    id: 'ipe-roxo', short: 'Ipê-roxo', role: 'grande', copies: 2, rarity: 2, set: 'ipes-de-sp',
    name: { pt: 'Ipê-roxo', en: 'Pink ipê' }, sci: 'Handroanthus impetiginosus',
    hint: { pt: 'Árvore sem folhas toda rosa-arroxeada, no meio do inverno.', en: 'A leafless tree covered in pink-purple flowers in mid-winter.' },
    fact: { pt: 'É o primeiro ipê a florir em SP, já em junho.', en: 'The first ipê to bloom in São Paulo, already in June.' },
    months: { flower: [6, 7, 8], fruit: [8, 9] }
  },
  {
    id: 'paineira', short: 'Paineira', role: 'grande', copies: 1, rarity: 2, set: 'gigantes-da-mata',
    name: { pt: 'Paineira', en: 'Silk floss tree' }, sci: 'Ceiba speciosa',
    hint: { pt: 'Tronco verde e barrigudo com espinhos grossos. Flores rosa grandes.', en: 'Green, bulging trunk with thick thorns. Big pink flowers.' },
    fact: { pt: 'Os frutos soltam uma "paina" fofinha, que já foi usada para encher travesseiros.', en: 'Its fruit releases fluffy "kapok", once used to stuff pillows.' },
    months: { flower: [2, 3, 4, 5], fruit: [7, 8, 9] }
  },
  {
    id: 'jabuticaba', short: 'Jabuticaba', role: 'frutifera', copies: 2, rarity: 2, set: 'frutas-nativas',
    name: { pt: 'Jabuticabeira', en: 'Jabuticaba' }, sci: 'Plinia cauliflora',
    hint: { pt: 'Frutinhas pretas grudadas direto no tronco! Casca lisa que descasca.', en: 'Little black fruits stuck right on the trunk! Smooth, peeling bark.' },
    fact: { pt: 'As flores e frutos nascem no tronco, não nos galhos.', en: 'Its flowers and fruits grow on the trunk, not on the branches.' },
    months: { flower: [8, 9], fruit: [9, 10, 11] }
  },
  {
    id: 'pitanga', short: 'Pitanga', role: 'frutifera', copies: 2, rarity: 1, set: 'frutas-nativas',
    name: { pt: 'Pitangueira', en: 'Surinam cherry (Pitanga)' }, sci: 'Eugenia uniflora',
    hint: { pt: 'Folhas brilhantes que cheiram forte quando amassadas. Frutinhas vermelhas com gomos.', en: 'Shiny leaves that smell strong when crushed. Little red ribbed fruits.' },
    fact: { pt: '"Pitanga" vem do tupi e quer dizer "vermelho".', en: '"Pitanga" comes from Tupi and means "red".' },
    months: { flower: [8, 9, 10], fruit: [10, 11, 12] }
  },
  {
    id: 'jeriva', short: 'Jerivá', role: 'palmeira', copies: 3, rarity: 1, set: 'palmeiras',
    name: { pt: 'Jerivá', en: 'Queen palm (Jerivá)' }, sci: 'Syagrus romanzoffiana',
    hint: { pt: 'Palmeira de folhas compridas e penadas, com cachos de coquinhos laranja.', en: 'A palm with long feathery leaves and bunches of little orange coconuts.' },
    fact: { pt: 'Os coquinhos alimentam maritacas, tucanos e até cachorros-do-mato.', en: 'Its little coconuts feed parakeets, toucans and even wild dogs.' },
    months: { flower: [9, 10, 11, 12], fruit: [2, 3, 4, 5, 6, 7] }
  },
  {
    id: 'cravo-do-mato', short: 'Cravo-do-mato', role: 'epifita', copies: 4, rarity: 2, set: 'moradoras-do-alto',
    name: { pt: 'Cravo-do-mato', en: 'Air plant (Cravo-do-mato)' }, sci: 'Tillandsia stricta',
    hint: { pt: 'Tufinho de folhas finas morando em galhos e fios, com flor rosa.', en: 'A small tuft of thin leaves living on branches and wires, with a pink flower.' },
    fact: { pt: 'Uma bromélia que vive no ar: não precisa de terra!', en: 'A bromeliad that lives on air: it needs no soil!' },
    months: { flower: [10, 11, 12, 1], fruit: [2, 3] }
  }
];

export const SETS = [
  { id: 'pioneiras', icon: 'sun', name: { pt: 'Pioneiras', en: 'Pioneers' } },
  { id: 'ipes-de-sp', icon: 'flower', name: { pt: 'Ipês de SP', en: 'Ipês of SP' } },
  { id: 'gigantes-da-mata', icon: 'tree', name: { pt: 'Gigantes da Mata', en: 'Forest Giants' } },
  { id: 'frutas-nativas', icon: 'cherries', name: { pt: 'Frutas nativas', en: 'Native fruits' } },
  { id: 'palmeiras', icon: 'tree-palm', name: { pt: 'Palmeiras', en: 'Palms' } },
  { id: 'moradoras-do-alto', icon: 'flower-lotus', name: { pt: 'Moradoras do alto', en: 'Life up high' } }
];

export const ROLES = ['pioneira', 'grande', 'frutifera', 'epifita', 'palmeira'];
// Icon names from src/ui/icons.js (Phosphor)
export const ROLE_ICON = { pioneira: 'sun', grande: 'tree', frutifera: 'cherries', epifita: 'flower-lotus', palmeira: 'tree-palm' };

// Evolution thresholds (finds = different trees/places, counted for the pair)
export const EVOLUTION = {
  florida: { finds: 5 },
  ancestral: { finds: 15, zones: 3 }
};

// Names, facts, hints and seasons come from the art team's catalog when present
// (src/data/catalog.js, made by `node tools/import-art.js`). Values above are the fallback.
for (const p of PLANTS) {
  const c = CATALOG[p.id];
  if (!c) continue;
  for (const k of ['name', 'sci', 'fact', 'hint', 'where', 'plantnet', 'color']) if (c[k]) p[k] = c[k];
  if (c.months?.flower?.length) p.months = c.months;
}

export const plantById = Object.fromEntries(PLANTS.map(p => [p.id, p]));
export const roleOf = id => plantById[id]?.role;
