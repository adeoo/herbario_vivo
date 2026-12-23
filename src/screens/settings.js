// Settings: name, language, partner, help, and the things that can't be undone at the bottom.
import { icon } from '../ui/icons.js';
import { t, getLang, setLang } from '../i18n.js';
import { S, refresh, saveCache, dropCache, yourPartner, myName } from '../state.js';
import { route, setDemo } from '../main.js';
import { CONFIG } from '../config.js';
import { resetTest } from '../forest/testmode.js';
import { passwordSheet } from './password.js';
import { partnerForm, bindPartnerForm, renderTutorial } from './tutorial.js';
import { esc, confirmBox, toast, errText, info } from '../ui/dom.js';

export function render(main) {
  const solo = CONFIG.forestTest && S.api.kind === 'local', ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  main.innerHTML = `<header class="top"><a class="iconbtn back" href="#/week" aria-label="${t('back')}">${icon('caret-left')}</a><div class="ttl"><h1>${t('wk_settings')}</h1></div></header>
    <div class="box">
      <label class="field"><span>${t('set_name')}</span><div class="row"><input id="nm" value="${esc(myName())}" maxlength="30"><button class="btn sm y" id="nmsave" style="width:auto">${t('save')}</button></div></label>
      <div class="field"><span>${t('set_lang')}</span><div class="seg"><button data-lang="en" class="${getLang() === 'en' ? 'on' : ''}">English</button><button data-lang="pt" class="${getLang() === 'pt' ? 'on' : ''}">Português</button></div></div>
      <div class="stack" style="margin-top:12px">
        <button class="btn sm" id="inst">${icon('device-mobile')} ${t('set_install')}</button>
        <button class="btn sm" id="tut">${icon('graduation-cap')} ${t('set_tutorial')}</button>
        <button class="btn sm" id="about">${icon('info')} ${t('set_about')}</button>
        ${CONFIG.forestTest || S.api.kind === 'local' ? '' : `<button class="btn sm" id="pw">${icon('lock')} ${t('set_password')}</button>`}
        ${CONFIG.forestTest && !CONFIG.sharedForest ? '' : `<button class="btn sm" id="out">${icon('sign-out')} ${t(solo ? 'auth_signin' : 'set_signout')}</button>`}
      </div>
      <p class="muted center" style="margin-top:8px">${CONFIG.forestTest ? '' : esc(S.user?.email || '') + ' · '}v${window.HV?.CONFIG.version || ''}</p>
    </div>
    <div class="section-t">${icon('users')} ${t('partner')}</div>
    <div class="box pink" id="pbox">${partnerBox()}</div>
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
  if (CONFIG.forestTest) main.querySelector('#tereset').onclick = resetTest;
  else main.querySelector('#reset').onclick = async () => {
    const mine = S.finds.filter(f => f.user_id === S.user?.id);
    if (!(await confirmBox(`<h2>${t('set_reset')}</h2><p>${t('set_reset_p', mine.length)}</p>`, t('set_reset_yes')))) return;
    try {
      for (const f of mine) await S.api.deleteFind(f.id);
      await refresh(['finds', 'pair']); saveCache(); toast(t('set_reset_done')); route();
    } catch (e) { toast(errText(e)); }
  };
  main.querySelector('#pw')?.addEventListener('click', passwordSheet);
  const out = main.querySelector('#out');
  if (out) out.onclick = async () => {
    if (solo) return setDemo(false);   // the forest without an account stays on this phone
    const demo = S.api.kind === 'local';
    await S.api.signOut();
    dropCache();
    if (demo) setDemo(false); else location.reload();
  };
}

function partnerBox() {
  if (S.pairState.pair) return `<p class="b">${icon('heart')} ${esc(t('pt_paired', yourPartner()))}</p>${CONFIG.forestTest ? '' : `<p class="muted">${esc(S.pairState.partner?.email || '')}</p>`}`;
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
