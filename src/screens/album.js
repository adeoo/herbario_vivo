// Album: collection progress, sets, and the detail page of each card.
import { icon } from '../ui/icons.js';
import { t, L, getLang } from '../i18n.js';
import { PLANTS, SETS, plantById } from '../data/plants.js';
import { progress } from '../core/collection.js';
import { S, me, refresh, saveCache, initial, myName, partnerName } from '../state.js';
import { header } from '../main.js';
import { tile, bigCard, zoneName } from '../ui/card.js';
import { esc, confirmBox, toast, errText, fmtDate } from '../ui/dom.js';

let currentSet = 'all';

export function render(main, id) {
  if (id && plantById[id]) return detail(main, id);
  const pr = progress(S.col);
  const dupla = Object.values(S.col).filter(c => c.dupla).length;
  const rank = id => ({ card: 0, semente: 1 }[S.col[id]?.state] ?? 2);
  const list = PLANTS.filter(p => currentSet === 'all' || p.set === currentSet).sort((a, b) => rank(a.id) - rank(b.id));
  const setCount = s => PLANTS.filter(p => p.set === s.id && S.col[p.id]?.state === 'card').length + '/' + PLANTS.filter(p => p.set === s.id).length;
  main.innerHTML = `${header(t('album_title'))}
    <div class="box"><div class="row"><b class="grow">${esc(t('album_progress', pr.have, pr.total, pr.pct))}</b></div>
      <div class="bar" style="margin-top:6px"><i style="width:${pr.pct}%"></i></div>
      <p class="muted" style="margin-top:6px">${pr.seeds ? esc(t('album_seeds', pr.seeds)) + ' · ' : ''}${icon('heart')} ${esc(t('album_dupla', dupla))}</p></div>
    <div class="chips" style="margin-top:12px"><button class="chip ${currentSet === 'all' ? 'on' : ''}" data-set="all">${t('album_all')}</button>${SETS.filter(s => PLANTS.some(p => p.set === s.id)).map(s => `<button class="chip ${currentSet === s.id ? 'on' : ''}" data-set="${s.id}">${icon(s.icon)} ${esc(L(s.name))} ${setCount(s)}</button>`).join('')}</div>
    <div class="grid3">${list.map(p => tile(p.id)).join('')}</div>`;
  main.querySelectorAll('[data-set]').forEach(b => (b.onclick = () => { currentSet = b.dataset.set; render(main); }));
}

function season(p) {
  const now = new Date().getMonth() + 1;
  const ms = t('months');
  const inS = p.months.flower.includes(now) || p.months.fruit.includes(now);
  return `<div class="row"><b class="grow">${t('card_season')}</b>${inS ? `<span class="pill" style="background:#c8f0b8">${t('in_season')}</span>` : ''}</div>
    <div class="season">${ms.map((m, k) => `<span class="${p.months.flower.includes(k + 1) ? 'f' : ''} ${p.months.fruit.includes(k + 1) ? 'fr' : ''} ${now === k + 1 ? 'now' : ''}">${m}</span>`).join('')}</div>
    <p class="muted" style="margin-top:4px"><span style="background:#ffc6e0;padding:0 6px;border-radius:4px">${t('card_flower')}</span> <span style="background:#ffd08a;padding:0 6px;border-radius:4px">${t('card_fruit')}</span></p>`;
}

function detail(main, id) {
  const p = plantById[id], c = S.col[id];
  const myFinds = S.finds.filter(f => f.plant_id === id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const photos = myFinds.filter(f => f.thumb);
  const perks = c.state === 'card' ? `<div class="box"><h3>${t('card_perks')}</h3><p style="font-size:14px">${c.dupla ? t('perk_dupla') : `<span class="muted">${t('perk_dupla_no')}</span>`}</p><p style="font-size:14px;margin-top:4px">${c.eco ? t('perk_eco') : `<span class="muted">${t('perk_eco_no')}</span>`}</p></div>` : '';
  main.innerHTML = `<header class="top"><a class="iconbtn" href="#/album" aria-label="${t('back')}" style="display:flex;align-items:center;text-decoration:none;color:inherit">${icon('caret-left')}</a><div class="ttl"><h1>${esc(L(p.name))}</h1><small>${esc(p.sci)}</small></div></header>
    ${bigCard(id)}
    <div class="stack" style="margin-top:16px">
    ${c.state === 'none' ? `<div class="box yel"><h3>${icon('magnifying-glass')} ${t('card_unknown_p')}</h3><p>${esc(L(p.hint))}</p></div>` : `<div class="box green"><h3>${icon('magnifying-glass')} ${t('card_hint')}</h3><p>${esc(L(p.hint))}</p></div><div class="box yel"><h3>${icon('lightbulb')} ${t('card_fact')}</h3><p>${esc(L(p.fact))}</p></div>`}
    ${perks}
    <div class="box">${season(p)}</div>
    ${c.state !== 'none' ? `<div class="box"><h3>${icon('images')} ${t('card_photos')}</h3>${photos.length ? `<div class="photos">${photos.map(f => `<img src="${esc(f.thumb)}" alt="${esc(fmtDate(f.created_at, getLang()))}">`).join('')}</div>` : `<p class="muted">${t('card_nophotos')}</p>`}
      <div style="margin-top:8px">${myFinds.map(f => `<div class="row" style="font-size:13px;border-top:2px dashed #ddd;padding:6px 0"><span class="av sm ${f.user_id === me() ? 'me' : 'pa'}">${esc(initial(f.user_id === me() ? myName() : partnerName()))}</span><span class="grow">${esc(fmtDate(f.created_at, getLang()))} · ${esc(zoneName(f.zone) || '—')}${f.together ? ' · ' + icon('heart', { label: 'Dupla' }) : ''}${f.note ? ` · “${esc(f.note)}”` : ''}</span>${f.user_id === me() ? `<button class="link danger iconlink" data-del="${esc(f.id)}" aria-label="${t('delete_find')}">${icon('trash')}</button>` : ''}</div>`).join('')}</div></div>` : ''}
    </div>`;
  main.querySelectorAll('[data-del]').forEach(b => (b.onclick = async () => {
    if (!(await confirmBox(`<h2>${t('delete_find')}</h2><p>${t('delete_q')}</p>`, t('delete_find')))) return;
    try { await S.api.deleteFind(b.dataset.del); await refresh(['finds']); saveCache(); detail(main, id); } catch (e) { toast(errText(e)); }
  }));
}
