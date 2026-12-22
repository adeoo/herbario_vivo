// Card drawings used by the album, the find reveal and the map.
import { icon } from './icons.js';
import { t, L, getLang } from '../i18n.js';
import { plantById } from '../data/plants.js';
import { FAMILY, FAMILY_ICON } from '../data/forest.js';
import { ZONES } from '../data/zones.js';
import { me, myName, partnerName, initial, plantInfo } from '../state.js';
import { plantImg, plantScene } from '../art/index.js';
import { silhouette } from '../art/draw.js';
import { esc } from './dom.js';

export const zoneName = id => ZONES.find(z => z.id === id)?.name || (id === 'fora' ? (getLang() === 'pt' ? 'Fora de SP' : 'Outside SP') : '');
const stars = n => `<span class="stars">${[1, 2, 3].map(k => icon('star', { cls: k <= n ? 'on' : 'off' })).join('')}</span>`;

// Colours: common = green, strong = gold, twin = purple and shiny. Always with a word too.
export const KIND_CLASS = { c: 'broto', s: 'ancestral', t: 'florida' };

export function tile(id) {
  const p = plantById[id], { kind } = plantInfo(id);
  if (!kind) return `<a class="tile none" href="#/album/${id}" data-plant="${id}"><div class="art">${silhouette()}</div><b>???</b></a>`;
  return `<a class="tile ${KIND_CLASS[kind]} ${kind === 't' ? 'holo' : ''}" href="#/album/${id}" data-plant="${id}"><span class="tag">${t('fo_kind_' + kind)}</span><div class="art">${plantImg(id)}</div><b>${esc(p.short)}</b></a>`;
}

export function bigCard(id) {
  const p = plantById[id], { kind, trees } = plantInfo(id);
  if (!kind) return `<div class="bigcard semente"><div class="hd"><h2>???</h2><span class="stage semente">?</span></div><div class="pic">${silhouette()}</div><p class="b" style="margin-top:8px">${t('card_unknown')}</p></div>`;
  const users = new Set(trees.flatMap(o => [...o.users])), cls = KIND_CLASS[kind];
  const who = `${users.has(me()) ? `<span class="av sm me">${esc(initial(myName()))}</span>` : ''}${[...users].some(u => u !== me()) ? `<span class="av sm pa">${esc(initial(partnerName() || '?'))}</span>` : ''}`;
  return `<div class="bigcard ${cls} ${kind === 't' ? 'holo' : ''}">
    <div class="hd"><h2>${esc(p.short)}</h2><span class="stage ${cls}">${t('fo_kind_' + kind)}</span></div>
    <div class="pic">${plantScene(id, 'florida')}</div>
    <div class="meta"><i>${p.name[getLang()].includes(p.short) ? '' : esc(L(p.name)) + ' · '}${esc(p.sci)}</i><span class="rolechip">${icon(FAMILY_ICON[FAMILY[id]])} ${t('fo_fam_' + FAMILY[id])}</span></div>
    <p style="font-size:14px;margin-top:8px">${esc(t(`fo_kind_${kind}_p`))}</p>
    <div class="foot">${who}<span>${esc(t('di_count', trees.length))}</span><span class="grow"></span><span class="muted">${stars(p.rarity)}</span></div></div>`;
}
