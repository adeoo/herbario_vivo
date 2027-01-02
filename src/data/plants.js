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
//  rarity = 1 everywhere, 2 common, 3 uncommon, 4 rare (the forest uses FREQ in src/data/forest.js)
//  set    = album page id (see SETS below)
// ============================================================
import CATALOG from './catalog.js';
import { MORE_PLANTS } from './plants-76.js';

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
  },
  // Added 22 Dec 2026 (no role: they are not in the Clareira puzzle). Months, checked where a source was found:
  //   guapuruvu, jatoba, pau-brasil, sibipiruna: IFSC-USP native tree trail. dedaleiro: Embrapa. jucara: Castro et al. 2007 (Cardoso Island).
  //   manaca (summer flowers, autumn fruit) and sibipiruna: Botanica das Pracas e Parques de Sao Paulo. ipe-branco (winter): UFMG.
  //   primavera, clusia, guaimbe, pau-ferro, goiabeira, caliandra: general knowledge, still to be checked by a botanist.
  {
    id: 'sibipiruna', short: 'Sibipiruna', copies: 0, rarity: 1, set: 'gigantes-da-mata',
    name: { pt: 'Sibipiruna', en: 'Sibipiruna' }, sci: 'Cenostigma pluviosum',
    hint: { pt: 'Copa larga de folhinhas bem miúdas e cachos amarelos em pé, como velas.', en: 'A wide crown of tiny leaflets, with yellow flower spikes standing up like candles.' },
    fact: { pt: 'É nativa e uma das árvores mais plantadas nas ruas de São Paulo.', en: 'A native, and one of the most planted street trees in São Paulo.' },
    months: { flower: [8, 9, 10, 11], fruit: [1, 2, 3, 6, 7, 8, 9] }
  },
  {
    id: 'primavera', short: 'Primavera', copies: 0, rarity: 1, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Primavera', en: 'Bougainvillea' }, sci: 'Bougainvillea glabra',
    hint: { pt: 'Trepadeira com espinhos, coberta de folhinhas coloridas rosa, roxas ou brancas, finas como papel.', en: 'A thorny climber covered in papery pink, purple or white leaves.' },
    fact: { pt: 'A parte colorida não é a flor! A flor de verdade é branquinha e pequena, bem no meio.', en: 'The colourful part is not the flower! The real flower is small and white, right in the middle.' },
    months: { flower: [8, 9, 10, 11, 12, 1, 2, 3], fruit: [] }
  },
  {
    id: 'clusia', short: 'Clúsia', copies: 0, rarity: 1, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Clúsia', en: 'Clusia' }, sci: 'Clusia fluminensis',
    hint: { pt: 'Arbusto de folhas grossas e arredondadas, duras como couro. Muito usado em cercas vivas.', en: 'A shrub with thick, rounded, leathery leaves. Very common in hedges.' },
    fact: { pt: 'Vem das restingas do litoral, por isso aguenta sol forte e sal.', en: 'It comes from coastal sand forests, so it handles strong sun and salt.' },
    months: { flower: [10, 11, 12, 1, 2], fruit: [2, 3, 4, 5] },
    plantnet: { names: [], alsoCounts: ['Clusia panapanari'] }   // looks almost the same; the one in gardens is fluminensis
  },
  {
    id: 'guaimbe', short: 'Guaimbê', copies: 0, rarity: 1, set: 'moradoras-do-alto',
    name: { pt: 'Guaimbê', en: 'Tree philodendron (Guaimbê)' }, sci: 'Thaumatophyllum bipinnatifidum',
    hint: { pt: 'Folhas enormes e muito recortadas, com raízes que descem como cordas.', en: 'Huge, deeply cut leaves, with roots that hang down like ropes.' },
    fact: { pt: 'Na mata ele também cresce em cima das árvores. A flor esquenta à noite para chamar besouros!', en: 'In the forest it also grows on top of trees. Its flower heats up at night to call beetles!' },
    months: { flower: [10, 11, 12, 1, 2], fruit: [2, 3, 4, 5] }
  },
  {
    id: 'pau-ferro', short: 'Pau-ferro', copies: 0, rarity: 2, set: 'gigantes-da-mata',
    name: { pt: 'Pau-ferro', en: 'Leopard tree (Pau-ferro)' }, sci: 'Libidibia ferrea',
    hint: { pt: 'Tronco liso e manchado de cinza e branco, como camuflagem.', en: 'A smooth trunk with grey and white patches, like camouflage.' },
    fact: { pt: 'A madeira é tão dura que soltava faísca no machado, daí o nome.', en: 'Its wood is so hard that axes threw sparks, which gives it its name (ironwood).' },
    months: { flower: [11, 12, 1, 2], fruit: [7, 8, 9] }
  },
  {
    id: 'manaca', short: 'Manacá', copies: 0, rarity: 2, set: 'gigantes-da-mata',
    name: { pt: 'Manacá-da-serra', en: 'Manacá-da-serra' }, sci: 'Pleroma mutabile',
    hint: { pt: 'Na mesma árvore, flores brancas, rosa e roxas ao mesmo tempo.', en: 'White, pink and purple flowers on the same tree at the same time.' },
    fact: { pt: 'A flor nasce branca e muda de cor com os dias, até ficar roxa.', en: 'Each flower opens white and changes colour day by day until it is purple.' },
    months: { flower: [11, 12, 1, 2], fruit: [2, 3, 4, 5] }
  },
  {
    id: 'goiabeira', short: 'Goiabeira', copies: 0, rarity: 2, set: 'frutas-nativas',
    name: { pt: 'Goiabeira', en: 'Guava tree' }, sci: 'Psidium guajava',
    hint: { pt: 'Tronco liso que descasca em placas e folhas com nervuras bem marcadas.', en: 'A smooth, peeling trunk and leaves with very clear veins.' },
    fact: { pt: 'Os passarinhos espalham as sementes, e ela nasce sozinha em qualquer terreno.', en: 'Birds spread its seeds, so it pops up by itself on any empty plot.' },
    months: { flower: [9, 10, 11], fruit: [12, 1, 2, 3] }
  },
  {
    id: 'ipe-branco', short: 'Ipê-branco', copies: 0, rarity: 2, set: 'ipes-de-sp',
    name: { pt: 'Ipê-branco', en: 'White ipê' }, sci: 'Tabebuia roseoalba',
    hint: { pt: 'Árvore sem folhas, toda branca. A flor dura só poucos dias!', en: 'A leafless tree, all white. The flowers last only a few days!' },
    fact: { pt: 'É o ipê mais apressado: quem pisca perde a florada.', en: 'The ipê in the biggest hurry: blink and you miss the bloom.' },
    months: { flower: [7, 8, 9, 10], fruit: [9, 10, 11] }
  },
  {
    id: 'pau-brasil', short: 'Pau-brasil', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Pau-brasil', en: 'Brazilwood' }, sci: 'Paubrasilia echinata',
    hint: { pt: 'Tronco com pequenos espinhos e flores amarelas com uma mancha vermelha.', en: 'A trunk with small thorns, and yellow flowers with one red spot.' },
    fact: { pt: 'Foi esta árvore que deu o nome ao Brasil. Hoje está ameaçada.', en: 'This is the tree that gave Brazil its name. Today it is endangered.' },
    months: { flower: [9, 10, 11, 12], fruit: [10, 11, 12, 1] }
  },
  {
    id: 'caliandra', short: 'Caliandra', copies: 0, rarity: 3, set: 'trepadeiras-e-arbustos',
    name: { pt: 'Caliandra', en: 'Powder puff (Caliandra)' }, sci: 'Calliandra tweediei',
    hint: { pt: 'Arbusto com flores que parecem pompons vermelhos.', en: 'A shrub with flowers like little red pom-poms.' },
    fact: { pt: 'O pompom é feito de dezenas de fiozinhos cheios de pólen. Beija-flores adoram.', en: 'The pom-pom is made of dozens of threads full of pollen. Hummingbirds love it.' },
    months: { flower: [9, 10, 11, 12, 1, 2, 3], fruit: [3, 4, 5, 6] }
  },
  {
    id: 'dedaleiro', short: 'Dedaleiro', copies: 0, rarity: 3, set: 'gigantes-da-mata',
    name: { pt: 'Dedaleiro', en: 'Dedaleiro' }, sci: 'Lafoensia pacari',
    hint: { pt: 'Botões grandes em forma de dedal e flores claras com fios compridos.', en: 'Big buds shaped like thimbles, and pale flowers with long threads.' },
    fact: { pt: 'A flor abre à noite e quem a visita são os morcegos.', en: 'The flower opens at night, and bats are its visitors.' },
    months: { flower: [2, 3, 4, 5, 6, 7], fruit: [4, 5, 6, 7, 8, 9, 10] }
  },
  {
    id: 'jucara', short: 'Juçara', copies: 0, rarity: 4, set: 'palmeiras',
    name: { pt: 'Palmito-juçara', en: 'Juçara palm' }, sci: 'Euterpe edulis',
    hint: { pt: 'Palmeira fina e reta, com um pedaço verde liso no alto do tronco e frutos quase pretos.', en: 'A slim, straight palm with a smooth green section at the top of the trunk and nearly black fruit.' },
    fact: { pt: 'Mais de 50 animais comem seus frutos. Está ameaçada por causa do palmito.', en: 'More than 50 animals eat its fruit. It is endangered because of palm-heart harvesting.' },
    months: { flower: [9, 10, 11, 12], fruit: [4, 5, 6, 7, 8] }
  },
  {
    id: 'guapuruvu', short: 'Guapuruvu', copies: 0, rarity: 4, set: 'gigantes-da-mata',
    name: { pt: 'Guapuruvu', en: 'Guapuruvu' }, sci: 'Schizolobium parahyba',
    hint: { pt: 'Muito alto e reto, com a copa lá no topo como um guarda-chuva.', en: 'Very tall and straight, with its crown right at the top like an umbrella.' },
    fact: { pt: 'Cresce tão rápido que pode subir 3 metros em um ano.', en: 'It grows so fast that it can gain 3 metres in a year.' },
    months: { flower: [8, 9, 10], fruit: [4, 5, 6, 7] }
  },
  {
    id: 'jatoba', short: 'Jatobá', copies: 0, rarity: 4, set: 'gigantes-da-mata',
    name: { pt: 'Jatobá', en: 'Jatobá' }, sci: 'Hymenaea courbaril',
    hint: { pt: 'Folhas em pares, como um casquinho de boi. Vagem marrom, grossa e dura.', en: 'Leaves in pairs, like a small hoof print. Thick, hard brown pods.' },
    fact: { pt: 'A resina do seu parente antigo virou âmbar, com insetos presos há milhões de anos.', en: 'Resin from its ancient relatives became amber, with insects trapped for millions of years.' },
    months: { flower: [10, 11, 12, 1, 2], fruit: [4, 5, 6, 7, 8, 9, 10, 11] }
  },
  ...MORE_PLANTS
];

export const SETS = [
  { id: 'pioneiras', icon: 'sun', name: { pt: 'Pioneiras', en: 'Pioneers' } },
  { id: 'ipes-de-sp', icon: 'flower', name: { pt: 'Ipês de SP', en: 'Ipês of SP' } },
  { id: 'gigantes-da-mata', icon: 'tree', name: { pt: 'Gigantes da Mata', en: 'Forest Giants' } },
  { id: 'frutas-nativas', icon: 'cherries', name: { pt: 'Frutas nativas', en: 'Native fruits' } },
  { id: 'palmeiras', icon: 'tree-palm', name: { pt: 'Palmeiras', en: 'Palms' } },
  { id: 'trepadeiras-e-arbustos', icon: 'potted-plant', name: { pt: 'Trepadeiras e arbustos', en: 'Climbers and shrubs' } },
  { id: 'flores-e-folhagens', icon: 'flower', name: { pt: 'Flores e folhagens', en: 'Flowers and foliage' } },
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
// Which card a scientific name belongs to (also older names, and close relatives that count as the same card).
const norm = s => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const byName = new Map();
for (const p of PLANTS) for (const n of [p.sci, ...(p.plantnet?.names || []), ...(p.plantnet?.alsoCounts || [])]) if (!byName.has(norm(n))) byName.set(norm(n), p.id);
export const plantForName = name => byName.get(norm(name)) || null;
export const roleOf = id => plantById[id]?.role;
