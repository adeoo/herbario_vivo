// Only for the test version: ready-made players, pretend walks and "next day".
// Delete this file (and its uses in main.js / week.js) when the forest goes live.
import { icon } from '../ui/icons.js';
import { t, L } from '../i18n.js';
import { S, refresh, partnerName } from '../state.js';
import { PLANTS, plantById } from '../data/plants.js';
import { PARKS, zoneFor } from '../data/zones.js';
import { plantImg } from '../art/index.js';
import { openModal, closeModal, toast, esc, confirmBox } from '../ui/dom.js';
import { route } from '../main.js';
import { loadForest } from './store.js';

const PLAYERS = ['Adel', 'Carol'];
const START = [['pitanga', 'me'], ['ipe-amarelo', 'partner'], ['quaresmeira', 'both'], ['jabuticaba', 'together']];

const pretend = (plant, who, k = Math.floor(Math.random() * PARKS.length)) => {
  const p = PARKS[k], off = () => (Math.random() - 0.5) * 0.008, lat = p.lat + off(), lng = p.lng + off();
  return S.api.pretendFind({ plant, who, lat, lng, zone: zoneFor(lat, lng), thumb: 'plant:' + plant });
};

export async function startTest() {
  const user = await S.api.startTest(PLAYERS);
  if (!(await S.api.listFinds()).length) for (const [i, [p, w]] of START.entries()) await pretend(p, w, [0, 3, 6, 4][i]);
  return user;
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

function pickWalk() {
  openModal(`<h2>${t('te_walk_t')}</h2><p>${t('te_walk_p')}</p>
    <div class="grid3 walkgrid">${PLANTS.map(p => `<button class="tile" data-w="${p.id}"><div class="art">${plantImg(p.id)}</div><b>${esc(p.short)}</b></button>`).join('')}</div>
    <div class="btns"><button class="btn" id="cl">${t('cancel')}</button></div>`, { onClose: () => {} });
  document.getElementById('cl').onclick = closeModal;
  document.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => pickWho(b.dataset.w)));
}
function pickWho(plant) {
  const opts = [['me', t('te_me'), 'c'], ['partner', t('te_partner', partnerName()), 'c'], ['both', t('te_both'), 's'], ['together', t('te_together'), 't']];
  openModal(`<h2>${esc(L(plantById[plant].name))}</h2><div class="sheetart">${plantImg(plant)}</div><p>${t('te_who')}</p>
    <div class="btns">${opts.map(([k, l, s]) => `<button class="btn whobtn" data-who="${k}"><span>${esc(l)}</span><small>${t('di_kinds')}: ${t('fo_kind_' + s)}</small></button>`).join('')}<button class="btn ghost" id="cl">${t('cancel')}</button></div>`, { onClose: () => {} });
  document.getElementById('cl').onclick = closeModal;
  document.querySelectorAll('[data-who]').forEach(b => (b.onclick = async () => {
    closeModal();
    await pretend(plant, b.dataset.who);
    await refresh(['finds']);
    const got = await loadForest();
    await route();
    if (got[0]) toast(t('te_got', got[0].n, plantById[plant].short, t('fo_kind_' + got[0].kind)));
  }));
}

export async function resetTest() {
  if (!(await confirmBox(`<h2>${t('te_reset')}</h2><p>${t('te_reset_p')}</p>`, t('te_reset_yes')))) return;
  S.api._reset(); S.forest = null;
  location.hash = ''; location.reload();
}
