// Plants without a card. native = a sleeping page (the card may come later), alien = a traveller from another country.
// The test version lets you pick from this list. With Pl@ntNet, any plant can appear, not only these.
import { plantById, plantForName } from './plants.js';

export const OTHERS = [
  { id: 'inga', group: 'native', name: { pt: 'Ingá', en: 'Ingá' }, sci: 'Inga vera' },
  { id: 'cassia-aleluia', group: 'native', name: { pt: 'Aleluia', en: 'Aleluia' }, sci: 'Senna multijuga' },
  { id: 'jacaranda', group: 'alien', name: { pt: 'Jacarandá-mimoso', en: 'Jacaranda' }, sci: 'Jacaranda mimosifolia', from: { pt: 'Argentina e Bolívia', en: 'Argentina and Bolivia' } },
  { id: 'tipuana', group: 'alien', name: { pt: 'Tipuana', en: 'Tipu tree' }, sci: 'Tipuana tipu', from: { pt: 'Argentina e Bolívia', en: 'Argentina and Bolivia' } },
  { id: 'ficus', group: 'alien', name: { pt: 'Ficus', en: 'Weeping fig' }, sci: 'Ficus benjamina', from: { pt: 'Ásia', en: 'Asia' } },
  { id: 'alfeneiro', group: 'alien', name: { pt: 'Alfeneiro', en: 'Glossy privet' }, sci: 'Ligustrum lucidum', from: { pt: 'China', en: 'China' } },
  { id: 'reseda', group: 'alien', name: { pt: 'Resedá', en: 'Crape myrtle' }, sci: 'Lagerstroemia indica', from: { pt: 'Ásia', en: 'Asia' } },
  { id: 'mangueira', group: 'alien', name: { pt: 'Mangueira', en: 'Mango tree' }, sci: 'Mangifera indica', from: { pt: 'Índia', en: 'India' } },
  { id: 'hibisco', group: 'alien', name: { pt: 'Hibisco', en: 'Hibiscus' }, sci: 'Hibiscus rosa-sinensis', from: { pt: 'Ásia', en: 'Asia' } },
  { id: 'flamboyant', group: 'alien', name: { pt: 'Flamboyant', en: 'Flame tree' }, sci: 'Delonix regia', from: { pt: 'Madagascar', en: 'Madagascar' } }
];
export const otherById = Object.fromEntries(OTHERS.map(o => [o.id, o]));

// How a plant without a card is remembered. Common names change with the phone's language, so the same plant is
// recognised by its scientific name: our own id when it is in the list above, or else "scientific|common".
export const otherKey = (sci, common) => OTHERS.find(o => o.sci.toLowerCase() === sci.toLowerCase())?.id || (common ? `${sci}|${common}` : sci);

// A plant without a card that got its card later: the plant it is now. key = how it was remembered (see otherKey).
export const cardOf = key => (plantById[key] ? key : plantForName(otherById[key]?.sci || key));
// Pl@ntNet gives this tree the same common name as another plant that has a card. Its own name keeps them apart.
export const OWN_NAME = { 'Rhodocactus grandifolius': { pt: 'Ora-pro-nóbis-de-árvore', en: 'Rose cactus' } };
