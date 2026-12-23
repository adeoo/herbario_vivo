// Card drawings used by the album, the find reveal and the map.
import { icon } from './icons.js';
import { t, L, getLang } from '../i18n.js';
import { plantById } from '../data/plants.js';
import { FAMILY, FREQ } from '../data/forest.js';
import { ZONES } from '../data/zones.js';
import { S, plantInfo } from '../state.js';
import * as E from '../forest/engine.js';
import { hasScene, plantImg, plantScene } from '../art/index.js';
import { esc } from './dom.js';

export const zoneName = id => ZONES.find(z => z.id === id)?.name || (id === 'fora' ? (getLang() === 'pt' ? 'Fora de SP' : 'Outside SP') : '');

// One card per plant. It grows with every different tree: Always with the word too.
const LEVEL_CLASS = ['', 'broto', 'florida', 'ancestral'];
export const levelName = l => t('al_level_' + l);
const levelOf = id => (S.forest ? E.level(S.forest, id) : plantInfo(id).kind ? 1 : 0);

// The picture with the edge of its level around it. The edge tells the level from far away:
// Sprout = plain paper, Bloom = petal edge, Ancestral = gold with growth rings, Dupla = pearl foil.
const edge = pic => `<span class="st-shade"></span><span class="st-edge"><span class="st-pic">${pic}<i class="st-light"></i></span></span>`;

const inDeck = id => (S.forest?.deck.includes(id) ? `<span class="indeck">${icon('cards', { label: t('al_deck') })}</span>` : '');
const place = (id, cls, inner, name, word = '', page = '') => `<a class="spot ${cls}" href="#/album/${id}${page}" data-plant="${id}"${name ? '' : ` aria-label="${t('card_unknown')}"`}>${inner}${name ? `<b>${esc(name)}</b>` : ''}${word ? `<small>${word}</small>` : ''}</a>`;
const mini = (id, cls, art = cls) => `<span class="sticker mini ${cls}">${edge(plantScene(id, art))}</span>`;

// The sticker of a plant at the level it has now (map).
export function tile(id) {
  const l = levelOf(id), cls = LEVEL_CLASS[l];
  return l ? place(id, cls, mini(id, cls), plantById[id].short, levelName(l)) : place(id, 'none', `<span class="st-empty">${plantImg(id)}</span>`, '???');
}

// Trees page of the album: the tree itself, or its shadow.
export function treeTile(id) {
  const l = levelOf(id);
  return place(id, 'tree ' + (l ? LEVEL_CLASS[l] : 'none'), plantImg(id) + (l ? inDeck(id) : ''), l ? plantById[id].short : '???', l ? levelName(l) : '');
}

// Sticker book. Every plant has three numbered places: its own sticker (a Sprout that grows into a Bloom), its Dupla and its Ancestral.
export const BOOK_PAGES = ['grow', 'dupla', 'ancestral'];
export function hasSticker(id, kind) { const l = levelOf(id); return kind === 'dupla' ? E.hasDupla(S.forest, id) : l >= (kind === 'ancestral' ? 3 : 1); }
export function bookSpot(id, kind, n) {
  const l = levelOf(id), name = l ? plantById[id].short : '', page = kind === 'dupla' ? '/dupla' : '';
  // an empty place shows only its number, so it gives nothing away
  if (!hasSticker(id, kind)) return place(id, 'none', `<span class="st-empty"><i>${n}</i></span>`, name, '', page);
  const cls = kind === 'grow' ? LEVEL_CLASS[Math.min(l, 2)] : kind, art = kind === 'dupla' && !hasScene(id, 'dupla') ? LEVEL_CLASS[l] : cls;
  return place(id, cls, mini(id, cls, art), name, kind === 'grow' ? levelName(Math.min(l, 2)) : '', page);
}

// The peeling corner is also the button that turns the sticker over.
const peel = label => `<button class="st-peel" aria-label="${t(label)}"></button>`;

// One sticker. back = what is written behind it; without it the sticker does not turn over.
function sticker(id, cls, word, pic, back) {
  return `<div class="sticker ${cls} ${back ? 'turns' : ''}"><div class="st-body">
    <div class="st-front">${edge(pic)}${back ? peel('al_turn') : ''}<p class="st-name"><b>${esc(plantById[id].short)}</b><span>${word}</span></p></div>
    ${back ? `<div class="st-back" inert>${peel('al_turn_back')}${back}</div>` : ''}</div></div>`;
}

const emptySpot = (id, name) => `<div class="sticker empty"><div class="st-empty">${plantImg(id)}</div>${name ? `<p class="st-name"><b>${name}</b></p>` : ''}</div>`;

// The plant's own sticker, at the level it has now.
export function bigCard(id, { back = false } = {}) {
  const l = levelOf(id), cls = LEVEL_CLASS[l];
  return l ? sticker(id, cls, levelName(l), plantScene(id, cls), back && plantStory(id)) : emptySpot(id);
}

// The Dupla sticker of every plant. Its picture stays a secret until the pair has found the plant together.
// A Dupla that is not painted yet shows the picture of the card you have now, so nothing is given away.
export function duplaCard(id, { back = '' } = {}) {
  if (!E.hasDupla(S.forest, id)) return emptySpot(id, t('du_name'));
  return sticker(id, 'dupla', t('du_name'), plantScene(id, hasScene(id, 'dupla') ? 'dupla' : LEVEL_CLASS[E.level(S.forest, id)]), back);
}

// Behind the sticker: a page of a field book.
function plantStory(id) {
  const p = plantById[id];
  return `<h2>${esc(L(p.name))}</h2><p class="st-sci">${esc(p.sci)}</p><p class="st-kind">${t('fo_fam_' + FAMILY[id])} · ${t('fq_' + FREQ[id])}</p>
    <h3>${t('card_hint')}</h3><p>${esc(L(p.hint))}</p>
    <h3>${t('card_fact')}</h3><p>${esc(L(p.fact))}</p>`;
}
