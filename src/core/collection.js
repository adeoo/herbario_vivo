// ============================================================
//  COLLECTION: turns the list of finds into cards.
//  Pure logic (no screen, no server) so it can be tested.
//
//  Card states for a plant:
//   none     nobody found it yet (silhouette in the album)
//   semente  only one of you found it: waiting for the other
//   card     both of you found it -> it's in your deck
//  Variants (a card can have both):
//   eco      you each found it on separate walks
//            perk: the first finder's clue shows on the partner's map,
//                  and the find also reveals nearby bairros on the map
//   dupla    you found it together (same place, within 10 minutes)
//            perk: shiny holo card + a saved memory (date & place)
//  Stage (only for cards): broto -> florida (5 finds) -> ancestral (15 finds, 3 bairros)
// ============================================================
import { PLANTS, EVOLUTION } from '../data/plants.js';
import { distKm, nearbyZones, OUTSIDE } from '../data/zones.js';

export const SAME_TREE_M = 30;

// Finds only count when they are different trees/places.
export function countedFinds(list) {
  const sorted = list.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  const counted = [], seenNoGps = new Set();
  for (const f of sorted) {
    if (f.lat == null) {
      const key = f.user_id + '|' + String(f.created_at).slice(0, 10);
      if (seenNoGps.has(key)) continue;
      seenNoGps.add(key); counted.push(f); continue;
    }
    if (counted.some(c => c.lat != null && distKm(c.lat, c.lng, f.lat, f.lng) * 1000 < SAME_TREE_M)) continue;
    counted.push(f);
  }
  return counted;
}

export function stageFor(n, zones) {
  if (n >= EVOLUTION.ancestral.finds && zones >= EVOLUTION.ancestral.zones) return 'ancestral';
  if (n >= EVOLUTION.florida.finds) return 'florida';
  return 'broto';
}

export function nextGoal(card) {
  if (card.stage === 'broto') return { stage: 'florida', finds: EVOLUTION.florida.finds, have: card.count };
  if (card.stage === 'florida') return { stage: 'ancestral', finds: EVOLUTION.ancestral.finds, zones: EVOLUTION.ancestral.zones, have: card.count, haveZones: card.zones };
  return null;
}

/**
 * @param finds  all finds visible to me (mine + my partner's)
 * @param me     my user id
 * @param partner partner user id or null
 */
export function buildCollection(finds, me, partner) {
  const real = finds.filter(f => f.plant_id && f.plant_id !== 'other');
  const out = {};
  for (const p of PLANTS) {
    const list = real.filter(f => f.plant_id === p.id);
    const mine = list.filter(f => f.user_id === me);
    const theirs = partner ? list.filter(f => f.user_id === partner) : [];
    const c = { id: p.id, state: 'none', count: 0, zones: 0, stage: null, eco: false, dupla: false, memory: null, first: null, waitingFor: null, clue: null };
    if (list.length) {
      const first = list.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at))[0];
      c.first = first;
      if (mine.length && theirs.length) {
        c.state = 'card';
        const counted = countedFinds(list);
        c.count = counted.length;
        c.zones = new Set(counted.map(f => f.zone).filter(z => z && z !== OUTSIDE.id)).size;
        c.stage = stageFor(c.count, c.zones);
        const together = list.filter(f => f.together).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        c.dupla = together.length > 0;
        if (c.dupla) c.memory = { date: together[0].created_at, zone: together[0].zone };
        c.eco = mine.some(f => !f.together) && theirs.some(f => !f.together);
      } else {
        c.state = 'semente';
        c.waitingFor = mine.length ? 'partner' : 'me';
        // Eco perk: a solo find leaves a clue for the partner
        const finder = mine.length ? mine : theirs;
        const clueFind = finder.find(f => f.lat != null) || finder[0];
        c.clue = { lat: clueFind.lat, lng: clueFind.lng, zone: clueFind.zone, note: clueFind.note || '', by: clueFind.user_id, at: clueFind.created_at };
      }
    }
    out[p.id] = c;
  }
  return out;
}

export function progress(col) {
  const cards = Object.values(col);
  const have = cards.filter(c => c.state === 'card').length;
  return { have, seeds: cards.filter(c => c.state === 'semente').length, total: cards.length, pct: Math.round((100 * have) / cards.length) };
}

// Which bairros are cleared of fog: every bairro with a find,
// plus neighbours of bairros where an Eco (separate walks) find happened.
export function revealedZones(finds) {
  const z = new Set();
  for (const f of finds) {
    if (!f.zone || f.zone === OUTSIDE.id) continue;
    z.add(f.zone);
    if (!f.together) nearbyZones(f.zone, 5).forEach(n => z.add(n + ':near'));
  }
  return z;
}

// ---------- weekly stats ----------
export function weekKey(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((t - y0) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(w).padStart(2, '0')}`;
}

// Both phones save their own photo, so a plant found together is two finds in the list. Here it becomes one.
// The database marks "together" only for plants with a card. For the others the same rule is used here:
// the same plant, at the same place, within 10 minutes.
const plantKey = f => (f.plant_id === 'other' ? 'other:' + (f.name || '').split('|')[0] : f.plant_id);
export function foundPlants(finds) {
  const out = [];
  for (const f of [...finds].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))) {
    const key = plantKey(f), here = o => o.lat != null && f.lat != null && distKm(o.lat, o.lng, f.lat, f.lng) <= 0.06;
    const same = out.find(o => o.key === key && new Date(f.created_at) - new Date(o.created_at) <= 600000 &&
      (f.together && o.together ? !o.users.has(f.user_id) || here(o) : f.plant_id === 'other' && f.name !== '?' && !o.users.has(f.user_id) && here(o)));
    if (same) { same.users.add(f.user_id); same.together = true; }
    else out.push({ key, users: new Set([f.user_id]), together: !!f.together, created_at: f.created_at, lat: f.lat, lng: f.lng });
  }
  return out;
}

export function weeklyStats(all, now = new Date(), weeks = 8) {
  const finds = foundPlants(all);
  const keys = [];
  for (let k = weeks - 1; k >= 0; k--) keys.push(weekKey(new Date(now.getTime() - k * 7 * 86400000)));
  const per = Object.fromEntries(keys.map(k => [k, { total: 0, together: 0, apart: 0 }]));
  for (const f of finds) {
    const k = weekKey(new Date(f.created_at));
    if (!per[k]) continue;
    per[k].total++;
    f.together ? per[k].together++ : per[k].apart++;
  }
  // streak = consecutive weeks (ending this week or last) with at least 1 find
  let streak = 0;
  const active = new Set(finds.map(f => weekKey(new Date(f.created_at))));
  for (let k = 0; k < 520; k++) {
    const key = weekKey(new Date(now.getTime() - k * 7 * 86400000));
    if (active.has(key)) streak++;
    else if (k === 0) continue; // this week not started yet is fine
    else break;
  }
  const best = Math.max(0, ...Object.values(per).map(x => x.total));
  return { keys, per, streak, best, thisWeek: per[keys[keys.length - 1]] };
}
