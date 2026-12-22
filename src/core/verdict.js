// ============================================================
//  What a photo is, after Pl@ntNet looked at it.
//  Pure logic (no network) so it can be tested.
//   card   -> one of our plants: you get (or grow) its card
//   native -> a Brazilian native that has no card yet ("not born yet")
//   alien  -> not native to Brazil: not valid
//   unsure -> Pl@ntNet is not sure: take a better photo
//   notplant -> no plant in the photo
// Tune the numbers here.
// ============================================================
import { PLANTS } from '../data/plants.js';
import { ORGAN } from '../data/seasons.js';

export const MIN_SCORE = 0.2;     // below this, the top guess is too weak to judge
export const OUR_MIN = 0.12;      // one of our plants can win from 2nd/3rd place if at least this sure...
export const OUR_RATIO = 0.3;     // ...and at least 30% as sure as the top guess

const norm = s => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
export function plantForName(name) {
  const n = norm(name);
  return PLANTS.find(p => [p.sci, ...(p.plantnet?.names || []), ...(p.plantnet?.alsoCounts || [])].some(x => norm(x) === n))?.id || null;
}

export function verdict(resp) {
  if (!resp || resp.error === 'not_plant') return { kind: 'notplant' };
  const rs = resp.results || [];
  if (!rs.length) return { kind: 'notplant' };
  const top = rs[0], stage = ORGAN[resp.organ] || null;   // what Pl@ntNet sees in the photo: leaf, flower or fruit
  for (const r of rs) {
    const id = plantForName(r.name);
    if (id && (r === top ? r.score >= OUR_MIN : r.score >= OUR_MIN && r.score >= top.score * OUR_RATIO)) return { kind: 'card', id, score: r.score, name: r.name, stage };
  }
  if (top.score < MIN_SCORE) return { kind: 'unsure', name: top.name, common: top.common, score: top.score };
  if (!resp.native) return { kind: 'check_failed' };
  if (resp.native.native) return { kind: 'native', name: top.name, common: top.common, score: top.score, inSP: !!resp.native.inSP, atlantic: !!resp.native.atlantic };
  return { kind: 'alien', name: top.name, common: top.common, score: top.score };
}
