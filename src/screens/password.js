// A new password: after the link from the "Forgot password?" email (whole screen), or in the settings (small window).
import { t } from '../i18n.js';
import { S } from '../state.js';
import { logoArt } from '../art/draw.js';
import { esc, errText, toast, openModal, closeModal } from '../ui/dom.js';

// The email field is there for the phone's password manager, so it saves the new password with the right account.
const form = cancel => `<h2>${t('pw_title')}</h2>
  <form id="pwf" novalidate>
    <label class="field"><span>${t('pw_for')}</span><input name="username" type="email" autocomplete="username" value="${esc(S.user?.email || '')}" readonly></label>
    <label class="field"><span>${t('pw_new')}</span><input name="password" type="password" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false" minlength="6" maxlength="72" required></label>
    <label class="pwshow"><input type="checkbox" id="pwshow"> ${t('pw_show')}</label>
    <p class="err" id="pwerr" role="alert"></p>
    <div class="btns"><button class="btn y" type="submit">${t('pw_save')}</button>${cancel ? `<button class="btn" type="button" id="pwno">${t('cancel')}</button>` : ''}</div>
  </form>`;

function bind(root, done) {
  const f = root.querySelector('#pwf'), err = root.querySelector('#pwerr'), go = f.querySelector('[type=submit]');
  root.querySelector('#pwshow').onchange = e => { f.password.type = e.target.checked ? 'text' : 'password'; };
  f.onsubmit = async e => {
    e.preventDefault();
    if (f.password.value.length < 6) { err.textContent = t('err_weak_password'); return; }
    err.textContent = ''; go.disabled = true;
    try { await S.api.setPassword(f.password.value); } catch (x) { err.textContent = errText(x); go.disabled = false; return; }
    await done(); toast(t('pw_done'));
  };
}

export function renderNewPassword(root, onDone) {
  root.innerHTML = `<div class="welcome"><div class="logo">${logoArt()}</div><h1>Herbário Vivo</h1><div class="box">${form(false)}</div></div>`;
  bind(root, onDone);
}

export function passwordSheet() {
  openModal(form(true));
  const box = document.getElementById('mbox');
  box.querySelector('#pwno').onclick = closeModal;
  bind(box, closeModal);
}
