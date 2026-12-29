// Card drawings used by the album, the find reveal and the map.
import { icon } from './icons.js';
import { t, L, getLang } from '../i18n.js';
import { plantById } from '../data/plants.js';
import { FAMILY, FREQ, isRare } from '../data/forest.js';
import { ZONES } from '../data/zones.js';
import { S, plantInfo } from '../state.js';
import * as E from '../forest/engine.js';
import { hasScene, photoCard, plantImg, plantScene } from '../art/index.js';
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
const place = (id, cls, inner, name, word = '', page = '') => `<a class="spot ${cls}" href="#/album/${id}${page}" data-plant="${id}"${/\bnone\b/.test(cls) ? ` aria-label="${esc(name)}, ${t('card_unknown')}"` : ''}>${inner}<b>${esc(name)}</b>${word ? `<small>${word}</small>` : ''}</a>`;
const mini = (id, cls) => `<span class="sticker mini ${cls} ${isPhoto(id, cls)}">${artOf(id, cls)}</span>`;

// The sticker of a plant at the level it has now (map).
export function tile(id) {
  const l = levelOf(id), cls = LEVEL_CLASS[l];
  return l ? place(id, cls, mini(id, cls), plantById[id].short, levelName(l)) : place(id, 'none', `<span class="st-empty">${plantImg(id)}</span>`, plantById[id].short);
}

// Trees page of the album: the tree itself, or its shadow. The name is always there, so you know what to look for.
export function treeTile(id) {
  const l = levelOf(id);
  return place(id, 'tree ' + (l ? LEVEL_CLASS[l] : 'none'), plantImg(id) + (l ? inDeck(id) : ''), plantById[id].short, l ? levelName(l) : '');
}

// Sticker book. A sticker you earned stays in the book when the plant grows. Rare plants start at Bloom, so they have no Sprout.
export const KINDS = ['broto', 'florida', 'dupla', 'ancestral'];
export const kindName = kind => (kind === 'dupla' ? t('du_name') : levelName(LEVEL_CLASS.indexOf(kind)));
export const hasKind = (id, kind) => kind !== 'broto' || !isRare(id);   // does this sticker exist?
export const hasSticker = (id, kind) => hasKind(id, kind) && (kind === 'dupla' ? E.hasDupla(S.forest, id) : levelOf(id) >= LEVEL_CLASS.indexOf(kind));
// A Dupla that is not painted yet shows the picture of the card you have now, so nothing is given away.
const artKind = (id, kind) => (kind === 'dupla' && !hasScene(id, 'dupla') ? LEVEL_CLASS[levelOf(id)] : kind);
const isPhoto = (id, kind) => (photoCard(id, artKind(id, kind)) ? 'photo' : '');
// A photo card brings its own edge, and its tree comes out of the card: the light and the peeling corner go between its two layers.
function artOf(id, kind, corner = '') {
  const k = artKind(id, kind), layers = photoCard(id, k);
  return layers ? `${layers[0]}<i class="st-light"></i>${corner}${layers[1]}` : edge(plantScene(id, k)) + corner;
}
export function bookSpot(id, kind, n) {
  const name = plantById[id].short;
  // an empty place shows its number and the plant's name, so you know what to look for, but never the picture
  return hasSticker(id, kind) ? place(id, kind, mini(id, kind), name, '', '/' + kind) : place(id, 'none', `<span class="st-empty"><i>${n}</i></span>`, name, '', '/' + kind);
}

// The peeling corner is also the button that turns the sticker over.
const peel = label => `<button class="st-peel" aria-label="${t(label)}"></button>`;

const emptySpot = (id, name) => `<div class="sticker empty"><div class="st-empty">${plantImg(id)}</div>${name ? `<p class="st-name"><b>${name}</b></p>` : ''}</div>`;

// One big sticker, or its empty place. back = what is written behind it; without it the sticker does not turn over.
export function sticker(id, kind, back = '') {
  if (!hasSticker(id, kind)) return emptySpot(id, kindName(kind));
  return `<div class="sticker ${kind} ${isPhoto(id, kind)} ${back ? 'turns' : ''}"><div class="st-body">
    <div class="st-front">${artOf(id, kind, back ? peel('al_turn') : '')}<p class="st-name" style="--n:${plantById[id].short.length}"><b>${esc(plantById[id].short)}</b><span>${kindName(kind)}</span></p></div>
    ${back ? `<div class="st-back" inert>${peel('al_turn_back')}${back}</div>` : ''}</div></div>`;
}

// The plant's sticker at the level it has now, and its Dupla (a new find). A Dupla stays a secret until the pair has found the plant together.
export const bigCard = id => (levelOf(id) ? sticker(id, LEVEL_CLASS[levelOf(id)]) : emptySpot(id));
export const duplaCard = id => sticker(id, 'dupla');

// Behind the sticker: a page of a field book.
export function plantStory(id) {
  const p = plantById[id];
  return `<h2>${esc(L(p.name))}</h2><p class="st-sci">${esc(p.sci)}</p><p class="st-kind">${t('fo_fam_' + FAMILY[id])} · ${t('fq_' + FREQ[id])}</p>
    <h3>${t('card_hint')}</h3><p>${esc(L(p.hint))}</p>
    <h3>${t('card_fact')}</h3><p>${esc(L(p.fact))}</p>`;
}
