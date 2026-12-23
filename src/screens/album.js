// Album: collection progress, sets, the walking deck, plants without a card, and the detail page of each card.
import { icon } from '../ui/icons.js';
import { t, L, getLang } from '../i18n.js';
import { PLANTS, SETS, plantById } from '../data/plants.js';
import { otherById } from '../data/others.js';
import { isRare } from '../data/forest.js';
import { S, me, refresh, saveCache, initial, myName, partnerName } from '../state.js';
import * as E from '../forest/engine.js';
import { loadForest, act, today } from '../forest/store.js';
import { header } from '../main.js';
import { tile, bigCard, duplaCard, zoneName } from '../ui/card.js';
import { otherName } from '../ui/result.js';
import { plantFile } from '../art/index.js';
import { esc, confirmBox, toast, errText, fmtDate } from '../ui/dom.js';

// pretend finds of the test version show the plant's picture instead of a photo
const photo = s => (s.startsWith('plant:') ? plantFile(s.slice(6)) : s);

let currentSet = 'all';

export async function render(main, id) {
  await loadForest();
  if (!main.isConnected) return;
  if (id && plantById[id]) return detail(main, id);
  const f = S.forest, own = E.owned(f), have = own.length, pct = Math.round((100 * have) / PLANTS.length);
  const list = PLANTS.filter(p => currentSet === 'all' || p.set === currentSet).sort((a, b) => E.level(f, b.id) - E.level(f, a.id));
  const setCount = s => PLANTS.filter(p => p.set === s.id && own.includes(p.id)).length + '/' + PLANTS.filter(p => p.set === s.id).length;
  main.innerHTML = `${header(t('album_title'))}
    <div class="box"><div class="row"><b class="grow">${esc(t('album_progress', have, PLANTS.length, pct))}</b></div>
      <div class="bar" style="margin-top:6px"><i style="width:${pct}%"></i></div>
      <p class="muted" style="margin-top:6px">${icon('map-pin')} ${esc(t('di_trees', f.found.length))} · ${icon('cards')} ${t('al_deck')}: ${f.deck.length}/${E.DECK}</p></div>
    <div class="chips" style="margin-top:12px"><button class="chip ${currentSet === 'all' ? 'on' : ''}" data-set="all">${t('album_all')}</button>${SETS.filter(s => PLANTS.some(p => p.set === s.id)).map(s => `<button class="chip ${currentSet === s.id ? 'on' : ''}" data-set="${s.id}">${icon(s.icon)} ${esc(L(s.name))} ${setCount(s)}</button>`).join('')}</div>
    <div class="grid3">${list.map(p => tile(p.id)).join('')}</div>
    ${others(f.sleep, 'moon', t('al_sleep'), t('al_sleep_p'))}
    ${others(f.alien, 'airplane-tilt', `${t('al_alien')} · ${t('de_points', f.points)}`, t('al_alien_p'))}`;
  main.querySelectorAll('[data-set]').forEach(b => (b.onclick = () => { currentSet = b.dataset.set; render(main); }));
}

// Native plants without a card yet, and plants from other countries: your photo, the name and where it comes from.
function others(list, ic, title, text) {
  const keys = Object.keys(list); if (!keys.length) return '';
  return `<div class="box" style="margin-top:14px"><h3>${icon(ic)} ${esc(title)}</h3><p class="muted">${esc(text)}</p><div class="otherrows">${keys.map(k => {
    const o = otherById[k], shot = S.finds.find(q => q.plant_id === 'other' && q.name?.split('|')[0] === k && q.thumb && !q.thumb.startsWith('other:'));
    return `<div class="row">${shot ? `<img src="${esc(shot.thumb)}" alt="">` : `<span class="noshot">${icon('leaf')}</span>`}<span class="grow"><b>${esc(otherName(k, S.finds.find(q => q.name?.startsWith(k + '|'))?.name.split('|')[1]))}</b>${o ? `<br><i class="muted">${esc(o.sci)}</i>` : ''}</span>${o?.from ? `<span class="muted">${esc(t('al_from', L(o.from)))}</span>` : ''}</div>`;
  }).join('')}</div></div>`;
}

function season(p) {
  const now = +today().slice(5, 7);
  const ms = t('months');
  const inS = p.months.flower.includes(now) || p.months.fruit.includes(now);
  return `<div class="row"><b class="grow">${t('card_season')}</b>${inS ? `<span class="pill" style="background:#c8f0b8">${t('in_season')}</span>` : ''}</div>
    <div class="season">${ms.map((m, k) => `<span class="${p.months.flower.includes(k + 1) ? 'f' : ''} ${p.months.fruit.includes(k + 1) ? 'fr' : ''} ${now === k + 1 ? 'now' : ''}">${m}</span>`).join('')}</div>
    <p class="muted" style="margin-top:4px"><span style="background:#ffc6e0;padding:0 6px;border-radius:4px">${t('card_flower')}</span> ${p.months.fruit.length ? `<span style="background:#ffd08a;padding:0 6px;border-radius:4px">${t('card_fruit')}</span>` : ''}</p>
    <p class="muted" style="margin-top:6px">${t('al_stamps_p')}</p>`;
}

function detail(main, id) {
  const f = S.forest, p = plantById[id], l = E.level(f, id), found = l > 0, inDeck = f.deck.includes(id);
  const myFinds = S.finds.filter(q => q.plant_id === id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const photos = myFinds.filter(q => q.thumb);
  main.innerHTML = `<header class="top"><a class="iconbtn" href="#/album" aria-label="${t('back')}" style="display:flex;align-items:center;text-decoration:none;color:inherit">${icon('caret-left')}</a><div class="ttl"><h1>${esc(L(p.name))}</h1><small>${esc(p.sci)}</small></div></header>
    ${bigCard(id)}
    <div class="stack" style="margin-top:16px">
    ${found ? duplaCard(id) : ''}
    ${found ? `<div class="box"><h3>${icon('cards')} ${t('al_deck')} ${f.deck.length}/${E.DECK}</h3><p class="muted">${isRare(id) ? `${t('al_deck_rare')} ${t('al_rare_p')}` : t('al_deck_p') + (l > 1 ? ' ' + t('al_bloom_p') : '')}</p>${isRare(id) ? '' : `<button class="btn sm" id="deck" style="margin-top:10px">${t(inDeck ? 'al_deck_out' : 'al_deck_in')}</button>`}</div>` : ''}
    ${!found ? `<div class="box yel"><h3>${icon('magnifying-glass')} ${t('card_unknown_p')}</h3><p>${esc(L(p.hint))}</p></div>` : `<div class="box green"><h3>${icon('magnifying-glass')} ${t('card_hint')}</h3><p>${esc(L(p.hint))}</p></div><div class="box yel"><h3>${icon('lightbulb')} ${t('card_fact')}</h3><p>${esc(L(p.fact))}</p></div>`}
    <div class="box">${season(p)}</div>
    ${found ? `<div class="box"><h3>${icon('images')} ${t('card_photos')}</h3>${photos.length ? `<div class="photos">${photos.map(q => `<img src="${esc(photo(q.thumb))}" alt="${esc(fmtDate(q.created_at, getLang()))}">`).join('')}</div>` : `<p class="muted">${t('card_nophotos')}</p>`}
      <div style="margin-top:8px">${myFinds.map(q => `<div class="row" style="font-size:13px;border-top:2px dashed #ddd;padding:6px 0"><span class="av sm ${q.user_id === me() ? 'me' : 'pa'}">${esc(initial(q.user_id === me() ? myName() : partnerName()))}</span><span class="grow">${esc(fmtDate(q.day ? q.day + 'T12:00' : q.created_at, getLang()))} · ${esc(zoneName(q.zone) || '—')}${q.together ? ' · ' + icon('heart', { label: 'Dupla' }) : ''}${q.note ? ` · “${esc(q.note)}”` : ''}</span>${q.user_id === me() ? `<button class="link danger iconlink" data-del="${esc(q.id)}" aria-label="${t('delete_find')}">${icon('trash')}</button>` : ''}</div>`).join('')}</div></div>` : ''}
    </div>`;
  const deck = main.querySelector('#deck');
  if (deck) deck.onclick = () => { if (!act('deck', id, !inDeck)) return toast(t('al_deck_full')); const y = scrollY; detail(main, id); scrollTo(0, y); };
  main.querySelectorAll('[data-del]').forEach(b => (b.onclick = async () => {
    if (!(await confirmBox(`<h2>${t('delete_find')}</h2><p>${t('delete_q')}</p>`, t('delete_find')))) return;
    try { await S.api.deleteFind(b.dataset.del); await refresh(['finds']); saveCache(); detail(main, id); } catch (e) { toast(errText(e)); }
  }));
}
