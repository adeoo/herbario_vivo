// Week: how your plant hunting is going. Settings have their own screen (settings.js).
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { weeklyStats, revealedZones } from '../core/collection.js';
import { ZONES } from '../data/zones.js';
import { S } from '../state.js';
import { header } from '../main.js';
import { loadForest } from '../forest/store.js';
import { esc } from '../ui/dom.js';

export async function render(main) {
  await loadForest();
  const real = S.finds.filter(f => f.plant_id !== 'other');
  const ws = weeklyStats(real);
  const rev = revealedZones(S.finds.filter(f => f.plant_id)), explored = ZONES.filter(z => rev.has(z.id)).length;
  const max = Math.max(1, ...ws.keys.map(k => ws.per[k].total));
  main.innerHTML = `${header(t('week_title'), '', `<a class="iconbtn" id="gear" href="#/settings" aria-label="${t('wk_settings')}">${icon('gear-six')}</a>`)}
    <div class="stats3"><div class="stat"><b>${ws.thisWeek.total}</b><span>${t('wk_new')}</span></div><div class="stat"><b>${ws.thisWeek.together}</b><span>${t('wk_together')}</span></div><div class="stat"><b>${ws.thisWeek.apart}</b><span>${t('wk_apart')}</span></div></div>
    <div class="box" style="margin-top:12px"><h3>${t('wk_chart')}</h3>
      <div class="chart" aria-label="${t('wk_chart')}">${ws.keys.map((k, i) => { const w = ws.per[k]; const h = (100 * w.total) / max; const now = i === ws.keys.length - 1;
        return `<div class="col ${now ? 'now' : ''}"><div class="stk" style="height:${Math.max(3, h)}%">${w.together ? `<div class="t" style="flex:${w.together}"></div>` : ''}${w.apart ? `<div class="a" style="flex:${w.apart}"></div>` : ''}</div><span>${now ? t('wk_this') : 'W' + k.slice(-2)}</span></div>`; }).join('')}</div>
      <div class="legend" style="padding:6px 0 0"><span><i style="background:var(--pink)"></i>${t('wk_together')}</span><span><i style="background:var(--sky)"></i>${t('wk_apart')}</span></div></div>
    <div class="box yel"><b>${esc(t('wk_streak', ws.streak))}</b></div>
    <div class="box facts"><p>${icon('plant')} ${esc(t('wk_forest', S.forest.trees.length, S.forest.homes.length))}</p><p>${icon('map-trifold')} ${esc(t('map_bairros', explored, ZONES.length))}</p></div>`;
}
