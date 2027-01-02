// Album: the sticker book, the trees (progress, sets, plants without a card), and the page of each plant.
import { icon } from '../ui/icons.js';
import { t, L, getLang } from '../i18n.js';
import { PLANTS, SETS, plantById } from '../data/plants.js';
import { otherById, cardOf } from '../data/others.js';
import { isRare } from '../data/forest.js';
import { S, me, refresh, saveCache, initial, myName, partnerName } from '../state.js';
import * as E from '../forest/engine.js';
import { loadForest, act, today, cardsToWake } from '../forest/store.js';
import { wakeThem } from '../ui/wake.js';
import { header } from '../main.js';
import { treeTile, bookSpot, hasSticker, sticker, plantStory, bigCard, levelName, zoneName } from '../ui/card.js';
import { liveStickers } from '../ui/sticker.js';
import { stampsOf } from '../data/seasons.js';
import { otherName } from '../ui/result.js';
import { plantFile, closeUp, fetchAhead } from '../art/index.js';
import { CLOSEUPS } from '../data/closeups.js';
import { esc, confirmBox, toast, errText, fmtDate } from '../ui/dom.js';

// pretend finds of the test version show the plant's picture instead of a photo
const photo = s => (s.startsWith('plant:') ? plantFile(s.slice(6)) : s);

let currentSet = 'all', tab = 'stickers', from = 0;   // from = where you were in the album when you opened a plant
let view = (() => { try { return localStorage.getItem('hv_album'); } catch { return null; } })();   // found or all: the album opens the way you left it

export async function render(main, id, side) {
  await loadForest();
  if (!main.isConnected) return;
  if (id && plantById[id]) return detail(main, id, side);
  const top = `${header(t('album_title'))}<div class="seg" role="group">${['stickers', 'trees'].map(k => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}" aria-pressed="${tab === k}">${t('al_tab_' + k)}</button>`).join('')}</div>`;
  if (tab === 'stickers') book(main, top); else trees(main, top);
  main.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => { tab = b.dataset.tab; render(main); }));
  main.querySelectorAll('.spot').forEach(a => a.addEventListener('click', () => (from = scrollY)));
  if (from) { const y = from; from = 0; requestAnimationFrame(() => scrollTo(0, y)); }
}

// The sticker book in two views. Found: every sticker you earned, the plant you met last first.
// All: one place per plant, found or not, with the best sticker it has. Its other stickers are on its own page.
const LEVELS = ['ancestral', 'florida', 'broto'];
function book(main, top) {
  const f = S.forest, have = PLANTS.filter(p => E.level(f, p.id) > 0), show = view || (have.length ? 'found' : 'all');
  const met = {}; f.found.forEach((q, i) => { const at = q.last + String(i).padStart(6, '0'); if (!(met[q.p] > at)) met[q.p] = at; });   // the day, then the order of that day
  const spots = show === 'found'
    ? have.sort((a, b) => (met[b.id] || '').localeCompare(met[a.id] || '')).flatMap(p => ['dupla', ...LEVELS].filter(k => hasSticker(p.id, k)).map(k => bookSpot(p.id, k)))
    : PLANTS.map((p, i) => bookSpot(p.id, LEVELS.find(k => hasSticker(p.id, k)) || 'florida', i + 1));
  main.innerHTML = `${top}<div class="chips views" role="group">${[['found', t('al_found')], ['all', t('album_all')]].map(([k, w]) => `<button class="chip ${show === k ? 'on' : ''}" data-view="${k}" aria-pressed="${show === k}">${w}</button>`).join('')}<span>${t('al_count', have.length, PLANTS.length)}</span></div>
    ${spots.length ? `<div class="grid3 book">${spots.join('')}</div>` : `<p>${t('al_found_none')}</p>`}`;
  main.querySelectorAll('[data-view]').forEach(b => (b.onclick = () => { view = b.dataset.view; try { localStorage.setItem('hv_album', view); } catch { /* private mode */ } render(main); }));
  // the cards on the first screens are ready before you tap them
  if (show === 'found') fetchAhead([...main.querySelectorAll('.spot')].slice(0, 12).map(a => a.getAttribute('href').split('/').slice(2)), () => main.isConnected);
}

function trees(main, top) {
  const f = S.forest, own = E.owned(f), have = own.length, pct = Math.round((100 * have) / PLANTS.length);
  const list = PLANTS.filter(p => currentSet === 'all' || p.set === currentSet).sort((a, b) => E.level(f, b.id) - E.level(f, a.id));
  const setCount = s => PLANTS.filter(p => p.set === s.id && own.includes(p.id)).length + '/' + PLANTS.filter(p => p.set === s.id).length;
  main.innerHTML = `${top}
    <div class="box" style="margin-top:12px"><div class="row"><b class="grow">${esc(t('album_progress', have, PLANTS.length, pct))}</b></div>
      <div class="bar" style="margin-top:6px"><i style="width:${pct}%"></i></div>
      <p class="muted" style="margin-top:6px">${icon('map-pin')} ${esc(t('di_trees', f.found.length))} · ${icon('cards')} ${t('al_deck')}: ${f.deck.length}/${E.DECK}</p></div>
    <div class="chips" style="margin-top:12px"><button class="chip ${currentSet === 'all' ? 'on' : ''}" data-set="all">${t('album_all')}</button>${SETS.filter(s => PLANTS.some(p => p.set === s.id)).map(s => `<button class="chip ${currentSet === s.id ? 'on' : ''}" data-set="${s.id}">${icon(s.icon)} ${esc(L(s.name))} ${setCount(s)}</button>`).join('')}</div>
    <div class="grid3">${list.map(p => treeTile(p.id)).join('')}</div>
    ${others(f.sleep, 'moon', t('al_sleep'), t('al_sleep_p'))}
    ${others(f.alien, 'airplane-tilt', `${t('al_alien')} · ${t('de_points', f.points)}`, t('al_alien_p'))}`;
  main.querySelectorAll('[data-wake]').forEach(b => (b.onclick = () => wakeThem([b.dataset.wake])));
  main.querySelectorAll('[data-set]').forEach(b => (b.onclick = () => { currentSet = b.dataset.set; render(main); }));
}

// Native plants without a card yet, and plants from other countries: your photo, the name and where it comes from.
function others(list, ic, title, text) {
  const keys = Object.keys(list), ready = cardsToWake(); if (!keys.length) return '';
  return `<div class="box" style="margin-top:14px"><h3>${icon(ic)} ${esc(title)}</h3><p class="muted">${esc(text)}</p><div class="otherrows">${keys.map(k => {
    const o = otherById[k], shot = S.finds.find(q => q.plant_id === 'other' && q.name?.split('|')[0] === k && q.thumb && !q.thumb.startsWith('other:'));
    return `<div class="row">${shot ? `<img src="${esc(shot.thumb)}" alt="">` : `<span class="noshot">${icon('leaf')}</span>`}<span class="grow"><b>${esc(otherName(k, S.finds.find(q => q.name?.startsWith(k + '|'))?.name.split('|')[1]))}</b>${o ? `<br><i class="muted">${esc(o.sci)}</i>` : ''}</span>${ready.includes(cardOf(k)) ? `<button class="btn sm" data-wake="${cardOf(k)}">${t('wk_go')}</button>` : o?.from ? `<span class="muted">${esc(t('al_from', L(o.from)))}</span>` : ''}</div>`;
  }).join('')}</div></div>`;
}

// The plant's year: a small chart with a row for flowers and a row for fruit.
function year(p) {
  if (!p.months.flower.length && !p.months.fruit.length) return '';   // a fern has no flowers and no fruit
  const ms = t('months'), now = +today().slice(5, 7), inS = p.months.flower.includes(now) || p.months.fruit.includes(now);
  const row = (label, list, cls) => (list.length ? `<div class="yr ${cls}" role="img" aria-label="${esc(label)}: ${list.map(m => ms[m - 1]).join(', ')}"><b>${label}</b>${ms.map((m, k) => `<i class="${list.includes(k + 1) ? 'on' : ''}"></i>`).join('')}</div>` : '');
  return `<h2>${t('card_season')}${inS ? ` <small>${t('in_season')}</small>` : ''}</h2><div class="year"><div class="yr" aria-hidden="true"><b></b>${ms.map((m, k) => `<span class="${now === k + 1 ? 'now' : ''}">${m[0]}</span>`).join('')}</div>${row(t('card_flower'), p.months.flower, 'fl')}${row(t('card_fruit'), p.months.fruit, 'fr')}</div>`;
}

// Behind the Dupla: the walk it comes from.
function memory(finds) {
  const day = finds.filter(q => q.together).at(-1), shot = finds.find(q => q.together && q.thumb);
  return `${shot ? `<img class="print" src="${esc(photo(shot.thumb))}" alt="">` : ''}<p class="when">${day ? esc([fmtDate(day.day ? day.day + 'T12:00' : day.created_at, getLang()), zoneName(day.zone)].filter(Boolean).join(', ')) : ''}</p><p>${t('du_open_p')}</p>`;
}

// A plant you have not found yet: what to look for. Without close-ups its tip stands there in words.
const lookFor = p => (CLOSEUPS[p.id] ? `<section class="closeups">${CLOSEUPS[p.id].map(c => `<figure>${closeUp(p.id, c.at)}<figcaption>${esc(L(c))}</figcaption></figure>`).join('')}</section>` : `<section class="lead"><p>${esc(L(p.hint))}</p></section>`);

// kind = the sticker that was tapped; without it the page opens at the level the plant has now.
function detail(main, id, kind) {
  const f = S.forest, p = plantById[id], l = E.level(f, id), found = l > 0, inDeck = f.deck.includes(id), rare = isRare(id);
  const myFinds = S.finds.filter(q => q.plant_id === id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const photos = myFinds.filter(q => q.thumb), goal = E.levelGoal(f, id), page = f.pages[id] || { st: {}, rings: 0 };
  const LV = ['broto', 'florida', 'ancestral'], now = LV[l - 1], shown = [...LV.filter(k => hasSticker(id, k)), 'dupla'];   // every sticker you earned, then the Dupla or its empty place
  const top = `<header class="top"><a class="iconbtn" href="#/album" aria-label="${t('back')}">${icon('caret-left')}</a><h1 class="sr">${esc(L(p.name))}</h1></header>`;
  if (!found) {
    main.innerHTML = `${top}<div class="plantpage missing">${bigCard(id)}<h2>${esc(p.short)}</h2>${lookFor(p)}<section>${year(p)}</section></div>`;
    return;
  }
  main.innerHTML = `${top}<div class="plantpage">
    <div class="shelf">${shown.map(k => `<div>${sticker(id, k, k === 'dupla' ? memory(myFinds) : plantStory(id))}<p class="under">${k === now ? (goal ? `<span class="grow-line" aria-hidden="true"><i style="width:${(100 * goal.n) / goal.goal}%"></i></span>${esc(t('al_next', goal.n, goal.goal, levelName(goal.next)))}` : t('al_top')) : k === 'dupla' && !hasSticker(id, k) ? t('du_shut_p') : ''}</p></div>`).join('')}</div>
    <section><h2>${t('card_photos')}</h2>${photos.length ? `<div class="prints">${photos.map(q => `<img src="${esc(photo(q.thumb))}" alt="${esc(fmtDate(q.created_at, getLang()))}">`).join('')}</div>` : `<p>${t('card_nophotos')}</p>`}
      <ul class="walks">${myFinds.map(q => `<li><span class="av sm ${q.user_id === me() ? 'me' : 'pa'}">${esc(initial(q.user_id === me() ? myName() : partnerName()))}</span><span class="grow">${esc(fmtDate(q.day ? q.day + 'T12:00' : q.created_at, getLang()))}${zoneName(q.zone) ? ', ' + esc(zoneName(q.zone)) : ''}${q.together ? ' ' + icon('heart', { label: 'Dupla' }) : ''}${q.note ? `<br>“${esc(q.note)}”` : ''}</span>${q.user_id === me() ? `<button class="link danger iconlink" data-del="${esc(q.id)}" aria-label="${t('delete_find')}">${icon('trash')}</button>` : ''}</li>`).join('')}</ul></section>
    <section>${year(p)}</section>
    <section><h2>${t('al_stamps')}</h2><div class="inkstamps">${stampsOf(id).map(s => `<span class="${page.st[s] ? 'on' : ''}">${t('st_' + s)}</span>`).join('')}</div><p>${t('al_stamps_p')}${page.rings ? ` <b>${t('al_rings', page.rings)}</b>` : ''}</p></section>
    <section><h2>${t('al_deck')} <small>${f.deck.length}/${E.DECK}</small></h2><p>${rare ? `${t('al_deck_rare')} ${t('al_rare_p')}` : t('al_deck_p')}</p>${rare ? '' : `<button class="btn sm" id="deck">${t(inDeck ? 'al_deck_out' : 'al_deck_in')}</button>`}</section>
    </div>`;
  const shelf = main.querySelector('.shelf');
  liveStickers(shelf, shown.indexOf(shown.includes(kind) ? kind : now));
  const deck = main.querySelector('#deck');
  if (deck) deck.onclick = () => { if (!act('deck', id, !inDeck)) return toast(t('al_deck_full')); const y = scrollY; detail(main, id, shown[Math.round((shelf.scrollLeft / (shelf.scrollWidth - shelf.clientWidth)) * (shown.length - 1))]); scrollTo(0, y); };
  main.querySelectorAll('[data-del]').forEach(b => (b.onclick = async () => {
    if (!(await confirmBox(`<h2>${t('delete_find')}</h2><p>${t('delete_q')}</p>`, t('delete_find')))) return;
    try { await S.api.deleteFind(b.dataset.del); await refresh(['finds']); saveCache(); detail(main, id); } catch (e) { toast(errText(e)); }
  }));
}
