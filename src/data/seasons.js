// The stamps of the year: what the photo shows. Pl@ntNet says it by itself (predictedOrgans), so nobody has to be asked.
// Flower and fruit months come from src/data/plants.js.
export const STAGES = ['le', 'fl', 'fr'];                       // leaf, flower, fruit
export const STAGE_ICON = { le: 'leaf', fl: 'flower', fr: 'cherries' };
export const ORGAN = { leaf: 'le', flower: 'fl', fruit: 'fr' };  // Pl@ntNet's word -> our stamp (bark gives no stamp)
const NO_FRUIT = ['primavera'];                                 // its fruit is too small for anyone to notice
export const stampsOf = p => STAGES.filter(s => s !== 'fr' || !NO_FRUIT.includes(p));
