// Card drawings used by the album, the find reveal and the map.
import { icon } from './icons.js';
import { t, L, getLang } from '../i18n.js';
import { plantById } from '../data/plants.js';
import { FAMILY, FAMILY_ICON, FREQ, isRare } from '../data/forest.js';
import { stampsOf, STAGE_ICON } from '../data/seasons.js';
import { ZONES } from '../data/zones.js';
import { S, me, myName, partnerName, initial, plantInfo } from '../state.js';
import * as E from '../forest/engine.js';
import { hasScene, plantImg, plantScene } from '../art/index.js';
import { silhouette } from '../art/draw.js';
import { esc } from './dom.js';

export const zoneName = id => ZONES.find(z => z.id === id)?.name || (id === 'fora' ? (getLang() === 'pt' ? 'Fora de SP' : 'Outside SP') : '');

// One card per plant. It grows with every different tree: Sprout = green, Bloom = purple, Ancestral = gold. Always with the word too.
const LEVEL_CLASS = ['', 'broto', 'florida', 'ancestral'];
export const levelName = l => t('al_level_' + l);
const levelOf = id => (S.forest ? E.level(S.forest, id) : plantInfo(id).kind ? 1 : 0);

export function tile(id) {
  const p = plantById[id], l = levelOf(id);
  if (!l) return `<a class="tile none" href="#/album/${id}" data-plant="${id}"><div class="art">${plantImg(id)}</div><b>???</b></a>`;
  const inDeck = S.forest?.deck.includes(id);
  return `<a class="tile ${LEVEL_CLASS[l]}" href="#/album/${id}" data-plant="${id}"><span class="tag">${levelName(l)}</span>${inDeck ? `<span class="tag r">${icon('cards', { label: t('al_deck') })}</span>` : ''}<div class="art">${plantImg(id)}</div><b>${esc(p.short)}</b></a>`;
}

export function bigCard(id) {
  const p = plantById[id], l = levelOf(id), f = S.forest;
  if (!l) return `<div class="bigcard semente"><div class="hd"><h2>???</h2><span class="stage semente">?</span></div><div class="pic">${silhouette()}</div><p class="b" style="margin-top:8px">${t('card_unknown')}</p></div>`;
  const users = new Set(plantInfo(id).trees.flatMap(o => [...o.users])), cls = LEVEL_CLASS[l], goal = E.levelGoal(f, id), page = f.pages[id] || { st: {}, rings: 0 };
  const who = `${users.has(me()) ? `<span class="av sm me">${esc(initial(myName()))}</span>` : ''}${[...users].some(u => u !== me()) ? `<span class="av sm pa">${esc(initial(partnerName() || '?'))}</span>` : ''}`;
  return `<div class="bigcard ${cls}">
    <div class="hd"><h2>${esc(p.short)}</h2><span class="stage ${cls}">${levelName(l)}</span></div>
    <div class="pic">${plantScene(id, cls)}${page.rings ? `<span class="pill rings">${icon('circles-three')} ${t('al_rings', page.rings)}</span>` : ''}</div>
    <div class="meta"><i>${p.name[getLang()].includes(p.short) ? '' : esc(L(p.name)) + ' · '}${esc(p.sci)}</i><span class="rolechip">${icon(FAMILY_ICON[FAMILY[id]])} ${t('fo_fam_' + FAMILY[id])}</span></div>
    <div class="stamps" aria-label="${t('al_stamps')}">${stampsOf(id).map(s => `<span class="stamp ${page.st[s] ? 'on' : ''}">${icon(STAGE_ICON[s])}${t('st_' + s)}</span>`).join('')}</div>
    ${goal ? `<div class="bar"><i style="width:${(100 * goal.n) / goal.goal}%"></i></div>` : ''}
    <div class="foot">${who}<span>${goal ? esc(t('al_next', goal.n, goal.goal, levelName(goal.next))) : t('al_top')}</span><span class="grow"></span><span class="muted">${isRare(id) ? icon('crown-simple') + ' ' : ''}${t('fq_' + FREQ[id])}</span></div></div>`;
}

// The fourth card of every plant. Its picture stays a secret until the pair has found the plant together.
// A Dupla that is not painted yet shows the picture of the card you have now, so nothing is given away.
export function duplaCard(id) {
  const p = plantById[id], open = E.hasDupla(S.forest, id), painted = open && hasScene(id, 'dupla');
  return `<div class="bigcard dupla ${open ? '' : 'shut'}">
    <div class="hd"><h2>${esc(p.short)}</h2><span class="stage dupla">${icon('heart')} ${t('du_name')}</span></div>
    <div class="pic">${open ? plantScene(id, painted ? 'dupla' : LEVEL_CLASS[E.level(S.forest, id)]) : plantImg(id)}</div>
    <p class="b" style="margin-top:8px">${t(painted ? 'du_open_p' : open ? 'du_ink_p' : 'du_shut_p')}</p></div>`;
}
