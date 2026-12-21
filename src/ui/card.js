// Card drawings used by the album, the find reveal and the map.
import { icon } from './icons.js';
import { t, L, getLang } from '../i18n.js';
import { plantById, ROLE_ICON } from '../data/plants.js';
import { ZONES } from '../data/zones.js';
import { nextGoal } from '../core/collection.js';
import { EVOLUTION } from '../data/plants.js';
import { S, me, myName, partnerName, initial } from '../state.js';
import { plantImg, plantScene } from '../art/index.js';
import { silhouette } from '../art/draw.js';
import { esc, fmtDate } from './dom.js';

export const zoneName = id => ZONES.find(z => z.id === id)?.name || (id === 'fora' ? (getLang() === 'pt' ? 'Fora de SP' : 'Outside SP') : '');
const stageLabel = s => t('st_' + s);
const stars = n => `<span class="stars">${[1, 2, 3].map(k => icon('star', { cls: k <= n ? 'on' : 'off' })).join('')}</span>`;

export function tile(id) {
  const p = plantById[id], c = S.col[id];
  if (!c || c.state === 'none') return `<a class="tile none" href="#/album/${id}" data-plant="${id}"><div class="art">${silhouette()}</div><b>???</b></a>`;
  if (c.state === 'semente') return `<a class="tile semente" href="#/album/${id}" data-plant="${id}"><span class="tag" style="background:#9e9e9e">${t('st_semente')}</span><div class="art">${plantImg(id, 'broto')}</div><b>${esc(L(p.name))}</b></a>`;
  return `<a class="tile ${c.stage} ${c.dupla ? 'holo' : ''}" href="#/album/${id}" data-plant="${id}"><span class="tag">${stageLabel(c.stage)}</span>${c.dupla ? `<span class="tag r">${icon('heart', { label: 'Dupla' })}</span>` : ''}<div class="art">${plantImg(id, c.stage)}</div><b>${esc(L(p.name))}</b></a>`;
}

function footer(c) {
  const me_ = `<span class="av sm me">${esc(initial(myName()))}</span>`;
  const pn = partnerName();
  const pa = `<span class="av sm ${pn ? 'pa' : 'q'}">${pn ? esc(initial(pn)) : '?'}</span>`;
  if (c.state === 'semente') {
    const mine = c.first.user_id === me();
    return `${mine ? me_ : pa}<span class="av sm q">?</span><span>${esc(t('card_found_by', mine ? myName() : pn || '?'))}</span>`;
  }
  if (c.dupla) return `${me_}${pa}<span>${esc(t('card_found_together', `${myName()} & ${pn}`))}</span>`;
  return `${me_}${pa}<span>${t('card_found_apart')}</span>`;
}

export function bigCard(id, { stage } = {}) {
  const p = plantById[id], c = S.col[id];
  if (!c || c.state === 'none') {
    return `<div class="bigcard semente"><div class="hd"><h2>???</h2><span class="stage semente">?</span></div><div class="pic">${silhouette()}</div><p class="b" style="margin-top:8px">${t('card_unknown')}</p></div>`;
  }
  if (c.state === 'semente') {
    const waitingName = c.waitingFor === 'partner' ? (partnerName() || t('partner')) : myName();
    return `<div class="bigcard semente"><div class="hd"><h2>${esc(L(p.name))}</h2><span class="stage semente">${t('st_semente')}</span></div>
      <div class="pic">${plantScene(id, 'broto')}<span class="lock">${icon('lock')} ${esc(c.waitingFor === 'me' ? t('waiting_for_you') : t('waiting_for', waitingName))}</span></div>
      <div class="meta"><i>${esc(p.sci)}</i><span class="rolechip">${t('role_' + p.role)}</span></div>
      <div class="bar" style="margin-top:8px"><i style="width:50%"></i></div>
      <div class="foot">${footer(c)}<span class="grow"></span><span class="muted">${stars(p.rarity)}</span></div></div>`;
  }
  const st = stage || c.stage;
  const g = nextGoal(c);
  let prog = `<p class="muted" style="margin-top:6px">${t('card_full')}</p>`;
  if (g && g.stage === 'florida') prog = `<p class="muted" style="margin-top:6px">${esc(t('card_finds', c.count, g.finds, stageLabel('florida')))}</p><div class="bar"><i style="width:${Math.min(100, (100 * c.count) / g.finds)}%"></i></div>`;
  if (g && g.stage === 'ancestral') prog = `<p class="muted" style="margin-top:6px">${esc(t('card_finds_anc', c.count, g.finds, Math.min(c.zones, EVOLUTION.ancestral.zones), EVOLUTION.ancestral.zones))}</p><div class="bar pu"><i style="width:${Math.min(100, (100 * c.count) / g.finds)}%"></i></div>`;
  const mem = c.memory ? `<p style="font-size:12px;font-weight:800;color:var(--purple);margin-top:6px">${esc(t('card_memory', fmtDate(c.memory.date, getLang()), zoneName(c.memory.zone)))}</p>` : '';
  return `<div class="bigcard ${st} ${c.dupla ? 'holo' : ''}">${c.dupla ? '<span class="ribbon">DUPLA</span>' : ''}
    <div class="hd"><h2>${esc(L(p.name))}</h2><span class="stage ${st}">${stageLabel(st)}</span></div>
    <div class="pic">${plantScene(id, st)}</div>
    <div class="meta"><i>${esc(p.sci)}</i><span class="rolechip">${icon(ROLE_ICON[p.role])} ${t('role_' + p.role)}</span></div>
    <p style="font-size:13px;margin-top:6px">${esc(L(p.fact))}</p>${mem}${prog}
    <div class="foot">${footer(c)}<span class="grow"></span><span class="muted">${stars(p.rarity)}</span></div></div>`;
}
