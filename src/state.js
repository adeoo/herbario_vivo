// App state: who is signed in, partner, finds, puzzle results.
// Screens read from `S` and call `refresh()` after changing data.
import { buildCollection } from './core/collection.js';
import { CONFIG } from './config.js';
import { t } from './i18n.js';
import { realTrees, withTogether } from './forest/engine.js';
import { cardOf } from './data/others.js';

export const S = {
  api: null,          // backend (online or local)
  user: null,
  profile: null,
  pairState: { pair: null, partner: null, outgoing: null, incoming: [] },
  finds: [],
  runs: [],
  col: {},
  forest: null,       // the shared forest (src/forest/engine.js)
  trees: [],          // real trees you found, grouped from the finds
  loaded: false
};

export const me = () => S.user?.id;
export const partner = () => S.pairState.partner;
export const myName = () => S.profile?.name || '…';
export const partnerName = () => S.pairState.partner?.name || null;
// How texts call the partner. Their real name is only shown in the invite.
export const yourPartner = () => t('your_partner');
export const initial = n => (n || '?').trim().charAt(0).toUpperCase();

// The plants the pair has found, and the best kind of seed for each: c common, s strong, t twin.
export function plantInfo(id) {
  const trees = S.trees.filter(o => o.plant === id), kinds = new Set(trees.map(o => o.kind));
  return { trees, kind: ['t', 's', 'c'].find(k => kinds.has(k)) || null };
}
export const foundPlants = () => [...new Set(S.trees.map(o => o.plant))];

const CK = CONFIG.forestTest ? 'hv_foresttest_cache_v2' : 'hv_cache_v2';
export async function refresh(parts = ['pair', 'finds', 'runs']) {
  const jobs = [];
  if (parts.includes('profile')) jobs.push(S.api.getProfile().then(p => (S.profile = p)));
  if (parts.includes('pair')) jobs.push(S.api.getPairState().then(p => (S.pairState = p)));
  if (parts.includes('finds')) jobs.push(S.api.listFinds().then(f => (S.finds = f)));
  if (parts.includes('runs')) jobs.push(S.api.listRuns().then(r => (S.runs = r)));
  await Promise.all(jobs);
  S.col = buildCollection(S.finds, me(), S.pairState.partner?.id || null);
  linkFinds();
  S.loaded = true;
}

// Finds from before a plant had its card belong to the card once it is awake: its page, the map and the week show them.
export function linkFinds() {
  const f = S.forest, old = {};
  for (const q of f ? S.finds : []) {
    const key = (q.name || '').split('|')[0], p = q.plant_id === 'other' && f.done[q.id] && !f.sleep[key] && !f.alien[key] && cardOf(key);
    if (p) (old[p] ||= []).push(q);
  }
  for (const [p, finds] of Object.entries(old)) withTogether(finds).forEach((q, i) => Object.assign(finds[i], { plant_id: p, together: q.together }));
  S.trees = realTrees(S.finds);
}

// Cache the last good data so the app opens fast and works offline (read-only).
export function saveCache() {
  try { localStorage.setItem(CK, JSON.stringify({ uid: me(), profile: S.profile, pairState: S.pairState, finds: S.finds.map(f => ({ ...f, thumb: null })), runs: S.runs })); } catch { /* full */ }
}
export const dropCache = () => localStorage.removeItem(CK);
export function loadCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CK));
    if (!c || c.uid !== me()) return false;
    Object.assign(S, { profile: c.profile, pairState: c.pairState, finds: c.finds, runs: c.runs });
    S.col = buildCollection(S.finds, me(), S.pairState.partner?.id || null);
    S.trees = realTrees(S.finds);
    return true;
  } catch { return false; }
}
