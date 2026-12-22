// Loads and saves the shared forest, and turns new finds into seeds.
import { S } from '../state.js';
import { CONFIG } from '../config.js';
import * as E from './engine.js';

// The day comes from the web server, so changing the phone's clock gives nothing. Without internet the day stays the same.
let serverDay = null;
export async function askDay() {
  if (location.protocol === 'file:') return (serverDay = E.dateKey());
  try {
    const r = await fetch('index.html', { method: 'HEAD', cache: 'no-store' }), d = r.headers.get('date');
    if (d) serverDay = E.dateKey(new Date(d));
  } catch { /* offline: no new morning until the internet is back */ }
  return serverDay;
}
// `skip` = days jumped with "Next day" in the test version, so the seasons follow too.
const skip = () => (CONFIG.forestTest && S.forest?.skip) || 0;
export const today = () => (serverDay ? E.addDays(serverDay, skip()) : S.forest?.date || E.dateKey());

let last = [];                                            // what the newest finds gave (for the find screen)
export async function loadForest() {
  if (!S.forest) { S.forest = await S.api.getForest(); await askDay(); S.forest ||= E.newForest(today()); await saveForest(); }
  const got = E.claimFinds(S.forest, S.finds);
  if (got.length) { last = got; await saveForest(); }
  return got;
}
export const resultOf = id => last.find(r => r.find === id);
export const saveForest = () => S.api.saveForest(S.forest);

export const isMorning = () => S.forest.date < today();   // only forward
export function wakeUp() { return E.newDay(S.forest, today()); }
export function skipDay() { S.forest.skip = (S.forest.skip || 0) + 1; if (!isMorning()) S.forest.skip += E.daysBetween(today(), S.forest.date) + 1; return wakeUp(); }
