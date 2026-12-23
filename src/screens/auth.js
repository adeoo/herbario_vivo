// Welcome + sign up / sign in.
import { icon } from '../ui/icons.js';
import { t, getLang, setLang } from '../i18n.js';
import { CONFIG } from '../config.js';
import { S } from '../state.js';
import { esc, errText } from '../ui/dom.js';
import { logoArt } from '../art/draw.js';
import { plantImg } from '../art/index.js';
import { createLocalBackend } from '../backend/local.js';

// Google's own logo: their rules ask for these exact colours on a white button (developers.google.com/identity/branding-guidelines).
const GOOGLE = '<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

export function renderAuth(root, onDone) {
  // The game on the home screen starts signed out on an iPhone, so whoever opens it there usually has an account already.
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  let mode = S.api.signUp && !S.api.signInTrouble && !installed ? 'signup' : 'signin', google = false;
  const typed = () => Object.fromEntries(new FormData(root.querySelector('#f')));
  const fill = o => { for (const [k, v] of Object.entries(o)) { const el = root.querySelector(`[name="${k}"]`); if (el) el.value = v; } };
  const draw = () => {
    root.innerHTML = `<div class="welcome">
      <div class="row" style="justify-content:flex-end"><button class="iconbtn" id="lang">${t('lang_btn')}</button></div>
      <div class="logo">${logoArt()}</div>
      <h1>Herbário Vivo</h1>
      <p class="pitch b" style="font-size:20px">${t('auth_hello')}</p>
      <p class="pitch">${t('auth_pitch')}</p>
      <div class="row" style="justify-content:center;height:90px">${['ipe-amarelo', 'jabuticaba', 'jeriva', 'pitanga'].map(p => `<div style="width:80px;height:80px">${plantImg(p)}</div>`).join('')}</div>
      ${S.api.signUp ? `<div class="seg" role="tablist"><button data-m="signup" class="${mode === 'signup' ? 'on' : ''}" role="tab">${t('auth_signup')}</button><button data-m="signin" class="${mode === 'signin' ? 'on' : ''}" role="tab">${t('auth_signin')}</button></div>` : `<p class="center b">${t(google ? 'auth_same_google' : 'auth_same')}</p>`}
      ${google ? `<button class="btn google" id="google">${GOOGLE} ${t('auth_google')}</button><p class="or">${t('auth_or')}</p>` : ''}
      <form id="f" class="box" novalidate>
        ${mode === 'signup' ? `<label class="field"><span>${t('f_name')}</span><input name="name" autocomplete="given-name" required maxlength="30"></label>` : ''}
        <label class="field"><span>${t('f_email')}</span><input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" required></label>
        <label class="field"><span>${t('f_password')}</span><input name="password" type="password" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" minlength="6" required></label>
        <p class="err" id="err" role="alert"></p>
        <button class="btn y" id="go" type="submit">${mode === 'signup' ? t('auth_go_signup') : t('auth_go_signin')}</button>
        ${mode === 'signin' ? `<button type="button" class="link" id="forgot" style="width:100%">${t('auth_forgot')}</button>` : ''}
      </form>
      <button class="link" id="demo">${t('auth_demo')}</button>
    </div>`;
    root.querySelector('#lang').onclick = () => { setLang(getLang() === 'pt' ? 'en' : 'pt'); draw(); };
    root.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => { const o = typed(); mode = b.dataset.m; draw(); fill(o); }));
    root.querySelector('#demo').onclick = async () => {
      if (!CONFIG.forestTest) {   // the test version brings its own players
        const phone = createLocalBackend(), who = ['player@this.phone', 'no-account'];
        await phone.signIn(...who).catch(() => phone.signUp(...who, t('you')));
      }
      localStorage.setItem('hv_mode', 'demo'); location.reload();
    };
    const err = root.querySelector('#err'), gb = root.querySelector('#google');
    if (S.api.signInTrouble) { err.textContent = t('err_' + S.api.signInTrouble); S.api.signInTrouble = null; err.scrollIntoView({ block: 'center' }); }
    if (gb) gb.onclick = async () => { err.textContent = ''; gb.disabled = true; try { await S.api.signInGoogle(); } catch (e) { err.textContent = errText(e); gb.disabled = false; } };
    const fg = root.querySelector('#forgot');
    if (fg) fg.onclick = async () => {
      const email = root.querySelector('[name=email]').value.trim();
      if (!email) { err.textContent = t('f_email') + '?'; return; }
      try { await S.api.resetPassword(email); err.style.color = 'var(--dg)'; err.textContent = t('auth_reset_sent'); } catch (e) { err.textContent = errText(e); }
    };
    root.querySelector('#f').onsubmit = async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const email = String(fd.get('email') || '').trim(), pw = String(fd.get('password') || ''), name = String(fd.get('name') || '').trim();
      err.style.color = ''; err.textContent = '';
      if (mode === 'signup' && !name) { err.textContent = t('f_name') + '?'; return; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = t('f_email') + '?'; return; }
      if (pw.length < 6) { err.textContent = t('err_weak_password'); return; }
      const go = root.querySelector('#go'); go.disabled = true; go.textContent = t('loading');
      try {
        if (mode === 'signup') {
          const r = await S.api.signUp(email, pw, name).catch(async e => {
            if (e.code !== 'exists') throw e;
            await S.api.signIn(email, pw).catch(x => { throw x.code === 'bad_login' ? e : x; });   // has an account already: the same email and password sign in
            return {};
          });
          if (r.needsConfirm) { root.querySelector('#f').innerHTML = `<p class="b center" style="font-size:18px">${icon('envelope-simple')} ${esc(t('auth_confirm', email))}</p>`; return; }
          if ('needsConfirm' in r) await S.api.updateProfile({ name, lang: getLang() }).catch(() => {});
        } else await S.api.signIn(email, pw);
        await onDone();
      } catch (ex) {
        if (ex.code === 'exists') { mode = 'signin'; draw(); fill({ email, password: pw }); root.querySelector('#err').textContent = errText(ex); return; }
        err.textContent = errText(ex);
        go.disabled = false; go.textContent = mode === 'signup' ? t('auth_go_signup') : t('auth_go_signin');
      }
    };
  };
  draw();
  // Only once Google is switched on. What the player has typed so far stays.
  S.api.hasGoogle?.().then(yes => {
    if (!yes || !root.querySelector('#f')) return;
    const had = typed(), at = document.activeElement?.name, said = root.querySelector('#err').textContent;
    google = true; draw();
    fill(had);
    if (said) { const e = root.querySelector('#err'); e.textContent = said; e.scrollIntoView({ block: 'center' }); } if (at) root.querySelector(`[name="${at}"]`)?.focus({ preventScroll: true });
  });
  addEventListener('pageshow', e => { const b = root.querySelector('#google'); if (e.persisted && b) b.disabled = false; });   // came back with the phone's back button
}
