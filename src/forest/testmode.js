// Only for the test version: ready-made players, pretend walks and "next day".
// The live game never shows them (forestTest in src/config.js).
import { icon } from '../ui/icons.js';
import { t, L } from '../i18n.js';
import { S, refresh, yourPartner } from '../state.js';
import { PLANTS, plantById } from '../data/plants.js';
import { OTHERS, otherById } from '../data/others.js';
import { STAGE_ICON, stampsOf } from '../data/seasons.js';
import { PARKS, zoneFor } from '../data/zones.js';
import { plantImg } from '../art/index.js';
import { ask, openModal, closeModal, esc, confirmBox, toast, errText } from '../ui/dom.js';
import { resultHtml, otherName } from '../ui/result.js';
import { route } from '../main.js';
import { dateKey } from './engine.js';
import { loadForest, today, isShared, restartForest } from './store.js';

const PLAYERS = ['Adel', 'Carol'];
export async function startTest() {
  const user = await S.api.startTest(PLAYERS);
  if (new URLSearchParams(location.search).has('sleepers') && !S.api._db().finds.length) await addSleepers();
  return user;
}
// ?sleepers in the address: a new test game starts with three plants found before they had a card, to try waking them up.
// The photos in art/test are CC0 photos from iNaturalist (376749871, 306126965, 228747184).
async function addSleepers() {
  for (const [i, [id, who]] of [['mandacaru', 'me'], ['brinco-de-princesa', 'both'], ['cana-de-macaco', 'partner']].entries())
    await S.api.pretendFind({ plant: 'other', who, group: 'native', name: `${plantById[id].sci}|${L(plantById[id].name)}`, lat: PARKS[i].lat, lng: PARKS[i].lng, zone: zoneFor(PARKS[i].lat, PARKS[i].lng), thumb: `art/test/${id}.webp`, day: dateKey(new Date(Date.now() - (9 - 3 * i) * 86400000)) });
}

export const testBar = () => `<div class="testbar"><b>${icon('flask')} ${t('te_bar')}</b><button id="te-walk">${icon('footprints')} ${t('te_walk')}</button><button id="te-day">${icon('sun-horizon')} ${t('te_day')}</button></div>`;

export function bindTestBar() {
  const w = document.getElementById('te-walk'), d = document.getElementById('te-day');
  if (w) w.onclick = pickWalk;
  if (d) d.onclick = async () => {
    if (!location.hash.startsWith('#/forest')) { location.hash = '#/forest'; await new Promise(r => setTimeout(r, 300)); }
    document.dispatchEvent(new CustomEvent('forest-next-day'));
  };
}

// Plants without a card, to try travellers, sleeping pages and mystery pages.
export const otherList = attr => `<h3 class="section-t">${t('te_other')}</h3><div class="otherlist">${OTHERS.map(o => `<button class="chip" ${attr}="${o.id}">${esc(L(o.name))}</button>`).join('')}<button class="chip" ${attr}="?">${icon('question')} ${t('te_mystery')}</button></div>`;
export const otherFind = id => (id === '?' ? { group: 'mystery', name: '?' } : { group: otherById[id].group, name: id });
// Stands in for Pl@ntNet, which sees by itself what the photo shows.
export const stagePick = plant => `<p class="b" style="margin-top:12px">${t('te_stage')}</p><p class="muted">${t('te_stage_p')}</p><div class="seg three" id="stage">${stampsOf(plant).map((s, i) => `<button type="button" data-stage="${s}" class="${i ? '' : 'on'}">${icon(STAGE_ICON[s])} ${t('st_' + s)}</button>`).join('')}</div>`;
export function bindStage(root, set) { root.querySelectorAll('[data-stage]').forEach(b => (b.onclick = () => { root.querySelectorAll('[data-stage]').forEach(o => o.classList.toggle('on', o === b)); set(b.dataset.stage); })); }

function pickWalk() {
  openModal(`<h2>${t('te_walk_t')}</h2><p>${t('te_walk_p')}</p>
    <div class="grid3 walkgrid">${PLANTS.map(p => `<button class="tile" data-w="${p.id}"><div class="art">${plantImg(p.id)}</div><b>${esc(p.short)}</b></button>`).join('')}</div>${otherList('data-o')}
    <div class="btns"><button class="btn" id="cl">${t('cancel')}</button></div>`, { onClose: () => {} });
  document.getElementById('cl').onclick = closeModal;
  document.getElementById('mbox').scrollTop = 0;
  document.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => pickWho(b.dataset.w)));
  document.querySelectorAll('[data-o]').forEach(b => (b.onclick = () => found({ plant: 'other', who: 'me', ...otherFind(b.dataset.o) })));
}
function pickWho(plant) {
  let stage = 'le';
  // in a shared forest the partner's finds come from the partner's own phone
  const opts = [['me', t('te_me'), 'c'], ['partner', t('te_partner', yourPartner()), 'c'], ['both', t('te_both'), 's'], ['together', t('te_together'), 't']].slice(0, isShared() ? 1 : 4);
  openModal(`<h2>${esc(L(plantById[plant].name))}</h2>${stagePick(plant)}<p class="b" style="margin-top:14px">${t('te_who')}</p>
    <div class="btns" style="margin-top:6px">${opts.map(([k, l, s]) => `<button class="btn whobtn" data-who="${k}"><span>${esc(l)}</span><small>${t('di_kinds')}: ${t('fo_kind_' + s)}</small></button>`).join('')}<button class="btn ghost" id="cl">${t('cancel')}</button></div>`, { onClose: () => {} });
  document.getElementById('cl').onclick = closeModal;
  bindStage(document.getElementById('mbox'), s => (stage = s));
  document.querySelectorAll('[data-who]').forEach(b => (b.onclick = () => found({ plant, who: b.dataset.who, stage })));
}
async function found(o) {
  closeModal();
  const park = PARKS[Math.floor(Math.random() * PARKS.length)], off = () => (Math.random() - 0.5) * 0.008, lat = park.lat + off(), lng = park.lng + off();
  await S.api.pretendFind({ ...o, lat, lng, zone: zoneFor(lat, lng), thumb: o.plant === 'other' ? 'other:' + o.name : 'plant:' + o.plant, day: today() });
  await refresh(['finds']);
  const got = await loadForest();
  await route();
  // "both" makes two finds: show the better one
  if (got.length) await ask(`<div class="reveal">${resultHtml(o.who === 'both' || o.who === 'together' ? { ...got[0], ...got.at(-1), level: got.at(-1).level || got[0].level, stamp: got[0].stamp, ...(o.who === 'together' ? { n: got[0].n, why: got[0].why, kind: 't' } : {}) } : got[0])}</div>`, [{ t: t('ok'), v: 1, cls: 'y' }]);
}

export async function resetTest() {
  if (!(await confirmBox(`<h2>${t('te_reset')}</h2><p>${t(isShared() ? 'te_reset_two' : 'te_reset_p')}</p>`, t('te_reset_yes')))) return;
  if (isShared()) { try { await restartForest(); } catch (e) { return toast(errText(e)); } } else S.api._reset();
  S.forest = null;
  location.hash = ''; location.reload();
}
