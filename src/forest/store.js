// Loads and saves the shared forest, and turns new finds into seeds.
import { S, foundPlants } from '../state.js';
import * as E from './engine.js';

export async function loadForest() {
  S.forest ||= E.upgrade(await S.api.getForest()) || E.newForest();
  const got = E.claimFinds(S.forest, S.finds);
  if (got.length) await saveForest();
  return got;
}
export const saveForest = () => S.api.saveForest(S.forest);

// Surprise seeds are always plants the pair has really found: walks are what brings new kinds.
export const known = () => foundPlants();

export function nextDay() {
  const r = E.newDay(S.forest, known());
  S.forest.date = E.dateKey();
  return r;
}
