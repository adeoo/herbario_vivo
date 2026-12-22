// Week: weekly stats, streak, partner, settings.
import { icon } from '../ui/icons.js';
import { t, getLang, setLang } from '../i18n.js';
import { weeklyStats } from '../core/collection.js';
import { S, refresh, saveCache, partnerName, myName } from '../state.js';
import { header, route, setDemo } from '../main.js';
import { CONFIG } from '../config.js';
import { loadForest } from '../forest/store.js';
import { resetTest } from '../forest/testmode.js';
import { partnerForm, bindPartnerForm, renderTutorial } from './tutorial.js';
import { esc, confirmBox, toast, errText, info } from '../ui/dom.js';

export async function render(main) {
  await loadForest();
  const real = S.finds.filter(f => f.plant_id !== 'other');
  const ws = weeklyStats(real);
  const compost = S.finds.filter(f => f.plant_id === 'other').length;
  const max = Math.max(1, ...ws.keys.map(k => ws.per[k].total));
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  main.innerHTML = `${header(t('week_title'))}
    <div class="stats3"><div class="stat"><b>${ws.thisWeek.total}</b><span>${t('wk_new')}</span></div><div class="stat"><b>${ws.thisWeek.together}</b><span>${t('wk_together')}</span></div><div class="stat"><b>${ws.thisWeek.apart}</b><span>${t('wk_apart')}</span></div></div>
    <div class="box" style="margin-top:12px"><h3>${t('wk_chart')}</h3>
      <div class="chart" aria-label="${t('wk_chart')}">${ws.keys.map((k, i) => { const w = ws.per[k]; const h = (100 * w.total) / max; const now = i === ws.keys.length - 1;
        return `<div class="col ${now ? 'now' : ''}"><div class="stk" style="height:${Math.max(3, h)}%">${w.together ? `<div class="t" style="flex:${w.together}"></div>` : ''}${w.apart ? `<div class="a" style="flex:${w.apart}"></div>` : ''}</div><span>${now ? t('wk_this') : 'W' + k.slice(-2)}</span></div>`; }).join('')}</div>
      <div class="legend" style="padding:6px 0 0"><span><i style="background:var(--pink)"></i>${t('wk_together')}</span><span><i style="background:var(--sky)"></i>${t('wk_apart')}</span></div></div>
    <div class="box yel"><b>${esc(t('wk_streak', ws.streak))}</b><p class="muted">${t('wk_streak_p')}</p></div>
    <div class="box"><b>${esc(t('wk_compost', compost))}</b><br><b>${esc(t('wk_forest', S.forest.trees.length, S.forest.homes.length))}</b></div>

    <div class="section-t">${icon('users')} ${t('partner')}</div>
    <div class="box pink" id="pbox">${partnerBox()}</div>

    <div class="section-t">${t('wk_settings')}</div>
    <div class="box">
      <label class="field"><span>${t('set_name')}</span><div class="row"><input id="nm" value="${esc(myName())}" maxlength="30"><button class="btn sm y" id="nmsave" style="width:auto">${t('save')}</button></div></label>
      <div class="field"><span>${t('set_lang')}</span><div class="seg"><button data-lang="en" class="${getLang() === 'en' ? 'on' : ''}">English</button><button data-lang="pt" class="${getLang() === 'pt' ? 'on' : ''}">Português</button></div></div>
      <div class="stack" style="margin-top:12px">
        <button class="btn sm" id="inst">${icon('device-mobile')} ${t('set_install')}</button>
        <button class="btn sm" id="tut">${icon('graduation-cap')} ${t('set_tutorial')}</button>
        <button class="btn sm" id="about">${icon('info')} ${t('set_about')}</button>
        ${CONFIG.forestTest ? '' : `<button class="btn sm" id="out">${icon('sign-out')} ${t('set_signout')}</button>`}
      </div>
      <p class="muted center" style="margin-top:8px">${CONFIG.forestTest ? '' : esc(S.user?.email || '') + ' · '}v${window.HV?.CONFIG.version || ''}</p>
    </div>
    <div class="danger-zone">
      <h3>${t('set_danger')}</h3>
      <div class="stack">
        ${CONFIG.forestTest ? `<button class="btn sm danger" id="tereset">${icon('trash')} ${t('te_reset')}</button>` : `${S.pairState.pair ? `<button class="btn sm danger" id="leave">${icon('heart-break')} ${t('pt_leave')}</button>` : ''}
        <button class="btn sm danger" id="reset">${icon('trash')} ${t('set_reset')}</button>`}
      </div>
    </div>`;

  bindPartner(main);
  main.querySelector('#nmsave').onclick = async () => {
    const name = main.querySelector('#nm').value.trim();
    if (!name) return;
    try { await S.api.updateProfile({ name }); S.profile.name = name; saveCache(); toast(t('saved')); route(); } catch (e) { toast(errText(e)); }
  };
  main.querySelectorAll('[data-lang]').forEach(b => (b.onclick = () => { setLang(b.dataset.lang); S.api.updateProfile({ lang: b.dataset.lang }).catch(() => {}); route(); }));
  main.querySelector('#inst').onclick = () => info(`<h2>${t('set_install')}</h2><p>${ios ? t('install_ios') : t('install_android')}</p>`);
  main.querySelector('#tut').onclick = () => renderTutorial(document.getElementById('app'), () => route(), { skipPartner: true });
  main.querySelector('#about').onclick = () => info(`<h2>Herbário Vivo</h2><p>${t('about_p')}</p>`);
  if (CONFIG.forestTest) { main.querySelector('#tereset').onclick = resetTest; return; }
  main.querySelector('#reset').onclick = async () => {
    const mine = S.finds.filter(f => f.user_id === S.user?.id);
    if (!(await confirmBox(`<h2>${t('set_reset')}</h2><p>${t('set_reset_p', mine.length)}</p>`, t('set_reset_yes')))) return;
    try {
      for (const f of mine) await S.api.deleteFind(f.id);
      await refresh(['finds', 'pair']); saveCache(); toast(t('set_reset_done')); route();
    } catch (e) { toast(errText(e)); }
  };
  main.querySelector('#out').onclick = async () => {
    const demo = S.api.kind === 'local';
    await S.api.signOut();
    localStorage.removeItem('hv_cache_v1');
    if (demo) setDemo(false); else location.reload();
  };
}

function partnerBox() {
  if (S.pairState.pair) return `<p class="b">${icon('heart')} ${esc(t('pt_paired', partnerName()))}</p>${CONFIG.forestTest ? '' : `<p class="muted">${esc(S.pairState.partner?.email || '')}</p>`}`;
  return `<h3>${t('pt_title')}</h3>${partnerForm({ compact: false })}`;
}

function bindPartner(main) {
  const box = main.querySelector('#pbox');
  const again = () => { box.innerHTML = partnerBox(); bindPartner(main); };
  bindPartnerForm(box, async () => { saveCache(); if (S.pairState.pair) route(); else again(); });
  const lv = main.querySelector('#leave');
  if (lv) lv.onclick = async () => {
    if (!(await confirmBox(`<h2>${t('pt_leave')}</h2><p>${t('pt_leave_q')}</p>`, t('pt_leave')))) return;
    try { await S.api.leave(); await refresh(); saveCache(); route(); } catch (e) { toast(errText(e)); }
  };
}
