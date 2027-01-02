// Loads the forest, changes it, and turns new finds into seeds.
// Every change goes through act(). Without an account the forest lives on this phone;
// with an account it is shared with the partner and kept the same on both phones (sync.js).
import { S, me, refresh, linkFinds } from '../state.js';
import { cardOf } from '../data/others.js';
import { CONFIG } from '../config.js';
import * as E from './engine.js';
import { play } from './moves.js';
import { createSync } from './sync.js';

export { newSeed } from './moves.js';
export const isShared = () => S.api?.kind === 'online';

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

let sync = null, last = [];                               // last = what the newest finds gave (for the find screen)
export async function loadForest() {
  if (!S.forest) {
    await askDay();
    if (isShared()) await openShared();
    else { S.forest = await S.api.getForest(); S.forest = S.forest ? E.upgrade(S.forest) : E.newForest(today()); await S.api.saveForest(S.forest); }
  }
  // Each phone claims its own player's finds, so the one who took the photo sees what it gave.
  const news = S.finds.filter(q => q.plant_id && !S.forest.done[q.id] && (!isShared() || q.user_id === me())).map(({ thumb, note, ...q }) => q);
  const got = news.length ? act('claim', news) || [] : [];
  if (got.length) last = got;
  // a sleeping plant that turns out to belong to a card you already have joins it without a scene
  for (const p of cardsToWake()) if (!S.forest.woken[p] && E.level(S.forest, p)) wakeCard(p);
  linkFinds();
  return got;
}
// Cards that wait for this player to wake them up.
export const cardsToWake = () => E.toWake(S.forest, me());
export const sleepingFinds = p => S.finds.filter(q => q.plant_id === 'other' && cardOf((q.name || '').split('|')[0]) === p);
export function wakeCard(p) {
  const r = act('wakeCard', p, me(), sleepingFinds(p).map(({ id, user_id, lat, lng, day, created_at }) => ({ id, user_id, lat, lng, day, created_at })));
  linkFinds();
  return r;
}
export const resultOf = id => last.find(r => r.find === id);

// One move in the forest (see moves.js). Answers what happened, or null when it is not possible.
export function act(name, ...args) {
  lively = Date.now();
  if (sync) return sync.move(name, ...args);
  const r = play(S.forest, name, args);
  if (r) S.api.saveForest(S.forest);
  return r;
}

export const isMorning = () => S.forest.date < today();   // only forward
export function wakeUp(day = today(), jump = 0) { const r = act('wake', day, jump); if (r) seen(); return r; }
export function skipDay() {
  if (!serverDay) return null;
  let jump = skip() + 1; const late = E.daysBetween(E.addDays(serverDay, jump), S.forest.date);
  if (late >= 0) jump += late + 1;
  return wakeUp(E.addDays(serverDay, jump), jump);
}
// This morning's news, when the partner's phone woke the forest first. Each phone shows it once.
const SEEN = 'hv_forest_news', newsKey = () => `${S.forest.news.day}:${S.forest.day}`;
const seen = () => localStorage.setItem(SEEN, newsKey());
export function partnersNews() {
  if (!isShared() || S.forest.news?.day !== S.forest.date || localStorage.getItem(SEEN) === newsKey()) return null;
  seen(); return S.forest.news.r;
}

// ---------- sharing ----------
const SOON = 4000, CALM = 15000, QUIET_AFTER = 120000;    // how often to look for the partner's moves while the game is on screen
let lively = Date.now(), timer = null, told = false;

async function openShared() {
  const key = 'hv_forest_shared_v1_' + me();
  const store = {
    get: () => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set: o => { try { localStorage.setItem(key, JSON.stringify(o)); } catch { /* the phone is full: the server still has everything that was sent */ } }
  };
  const s = createSync({ api: S.api, store, fresh: () => E.newForest(serverDay || E.dateKey()), onChange: changed, onTrouble: trouble });
  await s.open();
  S.forest = s.forest; sync = s;
  addEventListener('storage', e => { if (e.key === key) sync.reload(); });   // the game is open in a second tab
  addEventListener('online', look); document.addEventListener('visibilitychange', look);
  look();
}
// The newest forest from the server, or what this phone has when there is no internet.
export async function look() {
  clearTimeout(timer);
  if (!sync || document.visibilityState !== 'visible') return;
  try { await sync.tick(); told = false; } catch (e) { trouble(e); }
  clearTimeout(timer); timer = setTimeout(look, Date.now() - lively > QUIET_AFTER ? CALM : SOON);
}
function trouble(e) {
  if (e?.code !== 'offline') console.error(e);
  if (!told) { told = true; document.dispatchEvent(new CustomEvent('forest-trouble', { detail: e?.code })); }
}
async function changed({ lost, other }) {
  if (!sync) return;                                      // still opening
  lively = Date.now();
  const known = new Set(S.finds.map(q => q.id));
  if (other || Object.keys(S.forest.done).some(id => !known.has(id) && !gone.has(id))) {
    try { await refresh(['finds', 'pair']); if (other) await loadForest(); } catch { /* next time */ }
    const now = new Set(S.finds.map(q => q.id)); for (const id of Object.keys(S.forest.done)) if (!now.has(id)) gone.add(id);
  }
  document.dispatchEvent(new CustomEvent('forest-changed', { detail: { lost } }));
}
const gone = new Set();                                   // finds that were deleted: the forest remembers them, the list does not
export const restartForest = () => S.api.restartForest(sync.id);
