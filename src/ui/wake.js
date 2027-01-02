// Waking up a card: a plant the pair found before it had a card. Its photo sleeps in the moonlight until somebody
// wakes it, and then the real card appears. Each partner gets the moment on their own phone; the seed comes once.
import { icon } from './icons.js';
import { t, getLang } from '../i18n.js';
import { plantById } from '../data/plants.js';
import { S } from '../state.js';
import { cardsToWake, sleepingFinds, wakeCard } from '../forest/store.js';
import { plantFile, plantImg, photoCard } from '../art/index.js';
import { bigCard, duplaCard, levelName } from './card.js';
import { line } from './result.js';
import { openModal, closeModal, modalOpen, esc, wait, confetti, fmtDate } from './dom.js';

const SHAKE = 1300;                                       // how long it stirs before the card turns
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const byDay = (a, b) => new Date(a.created_at) - new Date(b.created_at);
let later = false;                                        // "Later" keeps them asleep until the game is opened again; the album can still wake them

// When the game opens: the cards that are ready, one after the other.
export async function offerWake() {
  while (modalOpen()) await wait(400);                    // the morning news goes first
  if (later || !location.hash.startsWith('#/forest')) return;
  const list = cardsToWake(); if (list.length) await wakeThem(list);
}

// Shows the cards in `list` one by one. Answers how many woke up.
export async function wakeThem(list) {
  let done = 0;
  for (const [i, p] of list.entries()) {
    const count = list.length > 1 ? `<p class="wk-count">${t('wk_count', i + 1, list.length)}</p>` : '';
    if (!(await asleep(p, count))) { later = true; break; }
    const r = wakeCard(p); if (!r) continue;               // the partner's phone was faster: nothing is lost, it comes back as their moment
    done++;
    const go = await awake(p, r, count, i < list.length - 1);
    if (go === 'plant') { location.hash = '#/forest'; break; }
    if (go !== 'next') break;
  }
  if (done) document.dispatchEvent(new CustomEvent('card-awake'));
  return done;
}

function asleep(p, count) {
  const finds = [...sleepingFinds(p), ...S.finds.filter(q => q.plant_id === p)].sort(byDay), first = finds[0];
  const thumb = finds.find(q => q.thumb && !q.thumb.startsWith('other:'))?.thumb, shot = thumb?.startsWith('plant:') ? plantFile(thumb.slice(6)) : thumb;
  for (const k of ['broto', 'florida', 'dupla']) for (const img of photoCard(p, k) || []) for (const [, url] of img.matchAll(/(?:src|full)="([^"]+)"/g)) new Image().src = url;   // so the card is there when it turns
  return new Promise(res => {
    openModal(`<div class="wake">${count}<h2>${t('wk_t')}</h2>
      <div class="wk-card"><span class="wk-photo ${shot ? '' : 'none'}">${shot ? `<img src="${esc(shot)}" alt="">` : plantImg(p)}</span><span class="wk-moon">${icon('moon')}</span><b>${esc(plantById[p].short)}</b></div>
      <p>${esc(first ? t('wk_p', fmtDate(first.day ? first.day + 'T12:00' : first.created_at, getLang())) : t('wk_p_no'))}</p>
      <div class="btns"><button class="btn y" id="wk-go">${icon('sun-horizon')} ${t('wk_go')}</button><button class="btn ghost" id="wk-later">${t('pt_later')}</button></div></div>`);
    document.getElementById('mbox').scrollTop = 0;
    const box = document.querySelector('#mbox .wake'), card = box.querySelector('.wk-card');
    const go = async () => {
      if (box.classList.contains('stirs')) return;
      box.classList.add('stirs');
      if (!calm()) await wait(SHAKE);
      res(true);
    };
    box.querySelector('#wk-go').onclick = card.onclick = go;
    box.querySelector('#wk-later').onclick = () => { closeModal(); res(false); };
  });
}

function awake(p, r, count, more) {
  const name = plantById[p].short;
  return new Promise(res => {
    openModal(`<div class="wake reveal">${count}<h2>${esc(t('wk_awake', name))}</h2>${r.dupla ? duplaCard(p) : bigCard(p)}<div class="gotlist">
      ${r.dupla ? line('heart', t('du_new')) : ''}
      ${r.level > 1 ? line('cards', t('di_level', levelName(r.level))) : ''}
      ${r.n ? line('plant', t('wk_seed')) : line('users', t('wk_partner'))}</div>
      <div class="btns">${more ? `<button class="btn y" data-go="next">${t('wk_next')}</button>` : r.n ? `<button class="btn y" data-go="plant">${icon('plant')} ${t('di_plant')}</button>` : ''}<button class="btn ${more || r.n ? 'ghost' : 'y'}" data-go="close">${t('close')}</button></div></div>`);
    document.getElementById('mbox').scrollTop = 0;
    confetti();
    document.querySelectorAll('#mbox [data-go]').forEach(b => (b.onclick = () => { closeModal(); res(b.dataset.go); }));
  });
}
