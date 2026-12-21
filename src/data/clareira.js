// ============================================================
//  CLAREIRA puzzle data: scenarios, threats, animals.
//  To ADD a scenario: copy one block below, change the board,
//  then run `npm run sim` and put the result in `difficulty`.
//  Board squares are numbered:
//     0 1 2
//     3 4 5
//     6 7 8
//  grass = invasive grass at start, rock = square nothing can grow on.
//  threats = the pool; each game shuffles it and uses `rounds` of them.
//  stars = what you need for 1/2/3 stars (forest squares + animals).
// ============================================================

export const SCENARIOS = [
  {
    id: 'corrego', icon: 'drop', difficulty: 'easy',
    name: { pt: 'Córrego', en: 'The Stream' },
    desc: { pt: 'Capim em 2 cantos.', en: 'Grass in 2 corners.' },
    grass: [0, 8], rock: [], rounds: 5,
    threats: ['capim', 'capim', 'capim', 'seca', 'calmo', 'seca'],
    stars: { 1: { forest: 5 }, 2: { forest: 6, animals: 1 }, 3: { forest: 8, animals: 3 } }
  },
  {
    id: 'pedreira', icon: 'mountains', difficulty: 'easy',
    name: { pt: 'Pedreira', en: 'Old Quarry' },
    desc: { pt: 'Uma pedra no meio e capim num canto.', en: 'A rock in the middle and grass in one corner.' },
    grass: [6], rock: [4], rounds: 5,
    threats: ['capim', 'capim', 'seca', 'seca', 'calmo', 'capim'],
    stars: { 1: { forest: 5 }, 2: { forest: 6, animals: 1 }, 3: { forest: 7, animals: 3 } }
  },
  {
    id: 'estrada', icon: 'road-horizon', difficulty: 'medium',
    name: { pt: 'Beira da estrada', en: 'Roadside' },
    desc: { pt: 'Capim numa fileira inteira.', en: 'Grass along a whole row.' },
    grass: [6, 7, 8], rock: [], rounds: 5,
    threats: ['capim', 'capim', 'capim', 'capim', 'seca', 'calmo'],
    stars: { 1: { forest: 5 }, 2: { forest: 6, animals: 1 }, 3: { forest: 8, animals: 3 } }
  },
  {
    id: 'cruz', icon: 'plus-circle', difficulty: 'medium',
    name: { pt: 'Encruzilhada', en: 'Crossroads' },
    desc: { pt: 'Capim no meio de tudo!', en: 'Grass right in the middle!' },
    grass: [4], rock: [0, 8], rounds: 5,
    threats: ['capim', 'capim', 'capim', 'capim', 'seca', 'seca'],
    stars: { 1: { forest: 4 }, 2: { forest: 5, animals: 1 }, 3: { forest: 7, animals: 3 } }
  },
  {
    id: 'pasto', icon: 'cow', difficulty: 'hard',
    name: { pt: 'Pasto velho', en: 'Old Pasture' },
    desc: { pt: 'Capim dos dois lados, muita seca. 3 estrelas pedem 4 bichos.', en: 'Grass on both sides, lots of drought. 3 stars need 4 animals.' },
    grass: [3, 5], rock: [], rounds: 5,
    threats: ['capim', 'capim', 'capim', 'seca', 'seca', 'seca'],
    stars: { 1: { forest: 5 }, 2: { forest: 6, animals: 2 }, 3: { forest: 7, animals: 4 } }
  },
  {
    id: 'fogo', icon: 'fire', difficulty: 'hard',
    name: { pt: 'Depois do fogo', en: 'After the Fire' },
    desc: { pt: 'Capim nos 4 cantos e seca forte.', en: 'Grass in all 4 corners and strong droughts.' },
    grass: [0, 2, 6, 8], rock: [], rounds: 5,
    threats: ['capim', 'capim', 'capim', 'capim', 'seca', 'seca'],
    stars: { 1: { forest: 5 }, 2: { forest: 6, animals: 1 }, 3: { forest: 8, animals: 3 } }
  }
];

export const THREATS = {
  capim: { icon: 'grains' },
  seca: { icon: 'sun' },
  calmo: { icon: 'cloud-sun' }
};

// Animals: combo rules live in src/game/engine.js (COMBOS), texts in src/lang/*.js
export const ANIMALS = ['sabia', 'beija', 'tucano', 'jatai', 'sagui'];

// Which pioneer sprouts when the toucan spreads seeds
export const TOUCAN_SPROUT = 'embauba';

export const scenarioById = Object.fromEntries(SCENARIOS.map(s => [s.id, s]));
