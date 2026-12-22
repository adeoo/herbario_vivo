// Welcome + sign up / sign in.
import { icon } from '../ui/icons.js';
import { t, getLang, setLang } from '../i18n.js';
import { S } from '../state.js';
import { esc, errText } from '../ui/dom.js';
import { logoArt } from '../art/draw.js';
import { plantImg } from '../art/index.js';

export function renderAuth(root, onDone) {
  let mode = S.api.signUp ? 'signup' : 'signin';
  const draw = () => {
    root.innerHTML = `<div class="welcome">
      <div class="row" style="justify-content:flex-end"><button class="iconbtn" id="lang">${t('lang_btn')}</button></div>
      <div class="logo">${logoArt()}</div>
      <h1>Herbário Vivo</h1>
      <p class="pitch b" style="font-size:20px">${t('auth_hello')}</p>
      <p class="pitch">${t('auth_pitch')}</p>
      <div class="row" style="justify-content:center;height:90px">${['ipe-amarelo', 'jabuticaba', 'jeriva', 'pitanga'].map(p => `<div style="width:80px;height:80px">${plantImg(p)}</div>`).join('')}</div>
      ${S.api.signUp ? `<div class="seg" role="tablist"><button data-m="signup" class="${mode === 'signup' ? 'on' : ''}" role="tab">${t('auth_signup')}</button><button data-m="signin" class="${mode === 'signin' ? 'on' : ''}" role="tab">${t('auth_signin')}</button></div>` : `<p class="center b">${t('auth_same')}</p>`}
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
    root.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => { mode = b.dataset.m; draw(); }));
    root.querySelector('#demo').onclick = () => { localStorage.setItem('hv_mode', 'demo'); location.reload(); };
    const err = root.querySelector('#err');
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
          const r = await S.api.signUp(email, pw, name);
          if (r.needsConfirm) { root.querySelector('#f').innerHTML = `<p class="b center" style="font-size:18px">${icon('envelope-simple')} ${esc(t('auth_confirm', email))}</p>`; return; }
          await S.api.updateProfile({ name, lang: getLang() }).catch(() => {});
        } else await S.api.signIn(email, pw);
        await onDone();
      } catch (ex) {
        err.textContent = errText(ex);
        go.disabled = false; go.textContent = mode === 'signup' ? t('auth_go_signup') : t('auth_go_signin');
      }
    };
  };
  draw();
}
