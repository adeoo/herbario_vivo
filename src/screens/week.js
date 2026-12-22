// Week: how your plant hunting is going. Settings have their own screen (settings.js).
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { weeklyStats, revealedZones } from '../core/collection.js';
import { ZONES } from '../data/zones.js';
import { S } from '../state.js';
import { header } from '../main.js';
import { loadForest, act, newSeed, today } from '../forest/store.js';
import * as E from '../forest/engine.js';
import { plantById } from '../data/plants.js';
import { CONFIG } from '../config.js';
import { esc, toast, confetti, fmtDate } from '../ui/dom.js';
import { getLang } from '../i18n.js';

// The Curupira's small wish of the week. Shown here and at the top of the animal book.
export function weekBox(f) {
  const n = E.weekNow(f), ready = E.weekReady(f);
  return `<div class="box yel weekbox"><h3>${icon('scroll')} ${t('wi_t')}</h3><p class="b">${t('wi_' + f.week.id)}</p><div class="bar" style="margin:8px 0 4px"><i style="width:${(100 * n) / f.week.goal}%"></i></div>${f.week.paid ? `<p>${t('wi_paid')}</p>` : ready ? `<button class="btn y sm" id="wkgo" style="margin-top:8px">${icon('gift')} ${t('wi_take')}</button>` : `<p class="muted">${n}/${f.week.goal} · ${t('wi_p')}</p>`}</div>`;
}
export function bindWeek(f, then) {
  const b = document.getElementById('wkgo');
  if (b) b.onclick = () => { const r = act('takeWeek', newSeed()); then(); if (r) { confetti(); toast(t('wi_reward', r.honey, plantById[r.p].short)); } };
}

export async function render(main) {
  await loadForest();
  if (!main.isConnected) return;
  const real = S.finds.filter(f => f.plant_id !== 'other');
  const ws = weeklyStats(real);
  const rev = revealedZones(S.finds.filter(f => f.plant_id)), explored = ZONES.filter(z => rev.has(z.id)).length;
  const max = Math.max(1, ...ws.keys.map(k => ws.per[k].total));
  main.innerHTML = `${header(t('week_title'), '', `<a class="iconbtn" id="gear" href="#/settings" aria-label="${t('wk_settings')}">${icon('gear-six')}</a>`)}
    ${weekBox(S.forest)}
    <div class="stats3" style="margin-top:12px"><div class="stat"><b>${ws.thisWeek.total}</b><span>${t('wk_new')}</span></div><div class="stat"><b>${ws.thisWeek.together}</b><span>${t('wk_together')}</span></div><div class="stat"><b>${ws.thisWeek.apart}</b><span>${t('wk_apart')}</span></div></div>
    <div class="box" style="margin-top:12px"><h3>${t('wk_chart')}</h3>
      <div class="chart" aria-label="${t('wk_chart')}">${ws.keys.map((k, i) => { const w = ws.per[k]; const h = (100 * w.total) / max; const now = i === ws.keys.length - 1;
        return `<div class="col ${now ? 'now' : ''}"><div class="stk" style="height:${Math.max(3, h)}%">${w.together ? `<div class="t" style="flex:${w.together}"></div>` : ''}${w.apart ? `<div class="a" style="flex:${w.apart}"></div>` : ''}</div><span>${now ? t('wk_this') : 'W' + k.slice(-2)}</span></div>`; }).join('')}</div>
      <div class="legend" style="padding:6px 0 0"><span><i style="background:var(--pink)"></i>${t('wk_together')}</span><span><i style="background:var(--sky)"></i>${t('wk_apart')}</span></div></div>
    <div class="box yel"><b>${esc(t('wk_streak', ws.streak))}</b></div>
    <div class="box facts"><p>${icon('plant')} ${esc(t('wk_forest', S.forest.trees.length, S.forest.homes.filter(E.isHome).length))}</p><p>${icon('map-trifold')} ${esc(t('map_bairros', explored, ZONES.length))}</p></div>${CONFIG.forestTest ? `<p class="muted center" style="margin-top:10px">${esc(t('te_date', fmtDate(today() + 'T12:00', getLang())))}</p>` : ''}`;
  bindWeek(S.forest, () => render(main));
}
