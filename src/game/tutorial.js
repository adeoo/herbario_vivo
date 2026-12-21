// Scripted Clareira tutorial (texts are in lang files: tut_steps).
// w: next = show text + Next button, play = you must play card on cell,
//    bot = partner plays card on cell, threat = threat phase, free = last round is yours.
export const TUT_SETUP = {
  scen: 'corrego',
  hands: { A: ['embauba', 'ipe-amarelo', 'jeriva'], B: ['aroeira', 'cravo-do-mato', 'jabuticaba'] },
  deck: ['pitanga', 'cravo-do-mato', 'ipe-roxo', 'embauba', 'paineira', 'jeriva', 'cravo-do-mato', 'quaresmeira', 'aroeira', 'pitanga', 'ipe-amarelo', 'quaresmeira', 'jeriva', 'cravo-do-mato', 'embauba', 'jabuticaba', 'ipe-roxo'],
  threats: ['capim', 'calmo', 'seca', 'capim', 'capim']
};

export const TUT = [
  { w: 'next' }, { w: 'next' }, { w: 'next' },
  { w: 'play', card: 'embauba', cell: 4 },
  { w: 'next' },
  { w: 'bot', card: 'aroeira', cell: 1 },
  { w: 'threat' },
  { w: 'next' },
  { w: 'play', card: 'ipe-amarelo', cell: 5 },
  { w: 'bot', card: 'cravo-do-mato', cell: 5 },
  { w: 'threat' },
  { w: 'play', card: 'pitanga', cell: 2 },
  { w: 'next' },
  { w: 'bot', card: 'jabuticaba', cell: 3 },
  { w: 'threat', mustBlock: true },
  { w: 'next' },
  { w: 'play', card: 'jeriva', cell: 8 },
  { w: 'bot', card: 'jeriva', cell: 0 },
  { w: 'threat' },
  { w: 'free' }
];
