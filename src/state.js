// App state: who is signed in, partner, finds, puzzle results.
// Screens read from `S` and call `refresh()` after changing data.
import { buildCollection } from './core/collection.js';

export const S = {
  api: null,          // backend (online or local)
  user: null,
  profile: null,
  pairState: { pair: null, partner: null, outgoing: null, incoming: [] },
  finds: [],
  runs: [],
  col: {},
  loaded: false
};

export const me = () => S.user?.id;
export const partner = () => S.pairState.partner;
export const myName = () => S.profile?.name || '…';
export const partnerName = () => S.pairState.partner?.name || null;
export const initial = n => (n || '?').trim().charAt(0).toUpperCase();

export async function refresh(parts = ['pair', 'finds', 'runs']) {
  const jobs = [];
  if (parts.includes('profile')) jobs.push(S.api.getProfile().then(p => (S.profile = p)));
  if (parts.includes('pair')) jobs.push(S.api.getPairState().then(p => (S.pairState = p)));
  if (parts.includes('finds')) jobs.push(S.api.listFinds().then(f => (S.finds = f)));
  if (parts.includes('runs')) jobs.push(S.api.listRuns().then(r => (S.runs = r)));
  await Promise.all(jobs);
  S.col = buildCollection(S.finds, me(), S.pairState.partner?.id || null);
  S.loaded = true;
}

// Cache the last good data so the app opens fast and works offline (read-only).
const CK = 'hv_cache_v1';
export function saveCache() {
  try { localStorage.setItem(CK, JSON.stringify({ uid: me(), profile: S.profile, pairState: S.pairState, finds: S.finds.map(f => ({ ...f, thumb: null })), runs: S.runs })); } catch { /* full */ }
}
export function loadCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CK));
    if (!c || c.uid !== me()) return false;
    Object.assign(S, { profile: c.profile, pairState: c.pairState, finds: c.finds, runs: c.runs });
    S.col = buildCollection(S.finds, me(), S.pairState.partner?.id || null);
    return true;
  } catch { return false; }
}
