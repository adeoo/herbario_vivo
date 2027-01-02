// The stamps of the year: what the photo shows. Pl@ntNet says it by itself (predictedOrgans), so nobody has to be asked.
// Flower and fruit months come from src/data/plants.js.
import { plantById } from './plants.js';

export const STAGES = ['le', 'fl', 'fr'];                       // leaf, flower, fruit
export const STAGE_ICON = { le: 'leaf', fl: 'flower', fr: 'cherries' };
export const ORGAN = { leaf: 'le', flower: 'fl', fruit: 'fr' };  // Pl@ntNet's word -> our stamp (bark gives no stamp)
const MONTHS = { fl: 'flower', fr: 'fruit' };
// A plant without flower or fruit months has nothing that people would notice, so that stamp does not exist for it.
export const stampsOf = p => STAGES.filter(s => s === 'le' || plantById[p].months[MONTHS[s]].length);
