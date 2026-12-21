// First-run tutorial: 5 short slides, then the partner invite.
import { icon } from '../ui/icons.js';
import { t, getLang, setLang } from '../i18n.js';
import { S, refresh, partnerName } from '../state.js';
import { esc, errText } from '../ui/dom.js';
import { plantArt, seedArt, ANIMAL_ART } from '../art/draw.js';
import { plantImg, plantScene } from '../art/index.js';

const ART = [
  () => `<div style="width:170px;height:170px">${plantImg('ipe-amarelo')}</div><div class="big-ic">${icon('camera')}</div>`,
  () => `<div style="width:120px;height:120px">${seedArt()}</div><div class="big-ic sm">${icon('plus')}</div><div style="width:120px;height:120px">${seedArt()}</div>`,
  () => `<div class="bigcard broto holo" style="width:130px;padding:6px;border-width:4px"><div class="pic" style="margin:0">${plantScene('jabuticaba', 'broto')}</div><div class="b center" style="font-size:13px">${icon('heart')} Dupla</div></div><div class="bigcard broto" style="width:130px;padding:6px;border-width:4px"><div class="pic" style="margin:0">${plantScene('jabuticaba', 'broto')}</div><div class="b center" style="font-size:13px">${icon('compass')} Eco</div></div>`,
  () => `<div style="width:90px;height:90px">${plantImg('ipe-roxo', 'broto')}</div><b>→</b><div style="width:100px;height:100px">${plantImg('ipe-roxo')}</div><b>→</b><div style="width:110px;height:110px">${plantImg('ipe-roxo', 'ancestral')}</div>`,
  () => `<div style="width:130px;height:130px">${plantImg('jeriva')}</div><div style="width:110px;height:110px">${ANIMAL_ART.tucano()}</div>`
];

export function renderTutorial(root, onDone, { skipPartner = false } = {}) {
  let i = 0;
  const slides = t('tut_slides');
  const draw = () => {
    if (i >= slides.length) return skipPartner || S.pairState.pair ? onDone() : partnerStep(root, onDone);
    const s = slides[i];
    root.innerHTML = `<div class="slides">
      <div class="row"><span class="b grow" style="color:var(--dg);font-size:18px">${t('tut_title')}</span><button class="iconbtn" id="lang">${t('lang_btn')}</button><button class="link" id="skip">${t('skip')}</button></div>
      <div class="slide grow" style="display:flex;flex-direction:column;justify-content:center"><div class="slide-art">${ART[i]()}</div><h2>${s.t}</h2><p>${esc(s.p)}</p></div>
      <div class="dots">${slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row">${i ? `<button class="btn" id="prev" style="width:40%">${t('back')}</button>` : ''}<button class="btn y" id="next">${i === slides.length - 1 ? t('tut_start') : t('next')}</button></div>
    </div>`;
    root.querySelector('#lang').onclick = () => { setLang(getLang() === 'pt' ? 'en' : 'pt'); S.api.updateProfile({ lang: getLang() }).catch(() => {}); renderTutorial(root, onDone, { skipPartner }); };
    root.querySelector('#skip').onclick = () => { i = slides.length; draw(); };
    root.querySelector('#next').onclick = () => { i++; draw(); };
    const p = root.querySelector('#prev'); if (p) p.onclick = () => { i--; draw(); };
  };
  draw();
}

export function partnerForm({ compact = false } = {}) {
  const ps = S.pairState;
  if (ps.pair) return `<p class="b">${icon('heart')} ${esc(t('pt_paired', partnerName()))}</p>`;
  let h = '';
  for (const inv of ps.incoming || []) h += `<div class="box pink"><p class="b">${icon('envelope-simple')} ${esc(t('pt_incoming', inv.from?.name || '?'))}</p><button class="btn p sm" style="margin-top:8px" data-accept2="${esc(inv.pair.id)}">${t('pt_accept')}</button></div>`;
  if (ps.outgoing) h += `<p class="b" style="margin-top:8px">⏳ ${esc(t('pt_waiting', ps.outgoing.invite_email))}</p><button class="link" id="chg">${t('pt_cancel_invite')}</button>`;
  else h += `${compact ? '' : `<p>${t('pt_p')}</p>`}<label class="field"><span>${t('f_email')}</span><input id="pemail" type="email" inputmode="email" autocapitalize="off" autocomplete="off"></label><p class="err" id="perr" role="alert"></p><button class="btn p" id="psend">${icon('envelope-simple')} ${t('pt_send')}</button>`;
  return h;
}

export function bindPartnerForm(root, after) {
  const send = root.querySelector('#psend');
  if (send) send.onclick = async () => {
    const email = root.querySelector('#pemail').value.trim(), err = root.querySelector('#perr');
    if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = t('f_email') + '?'; return; }
    send.disabled = true;
    try { await S.api.invite(email); await refresh(['pair']); after(); } catch (e) { err.textContent = errText(e); send.disabled = false; }
  };
  const chg = root.querySelector('#chg');
  if (chg) chg.onclick = () => { S.pairState.outgoing = null; after(); };
  root.querySelectorAll('[data-accept2]').forEach(b => (b.onclick = async () => {
    b.disabled = true;
    try { await S.api.accept(b.dataset.accept2); await refresh(); after(); } catch (e) { b.disabled = false; alert(errText(e)); }
  }));
}

function partnerStep(root, onDone) {
  const draw = () => {
    root.innerHTML = `<div class="slides"><div class="slide grow" style="display:flex;flex-direction:column;justify-content:center">
      <div class="slide-art"><span class="av me" style="width:90px;height:90px;font-size:40px">${esc((S.profile?.name || '?')[0].toUpperCase())}</span><span class="big-ic sm">${icon('heart')}</span><span class="av ${S.pairState.pair ? 'pa' : 'q'}" style="width:90px;height:90px;font-size:40px">?</span></div>
      <h2>${t('pt_title')}</h2><div class="box" style="margin-top:14px;text-align:left">${partnerForm()}</div></div>
      <button class="btn ${S.pairState.pair || S.pairState.outgoing ? 'y' : ''}" id="later" style="margin-top:14px">${S.pairState.pair || S.pairState.outgoing ? t('tut_start') : t('pt_later')}</button></div>`;
    bindPartnerForm(root, () => (S.pairState.pair ? onDone() : draw()));
    root.querySelector('#later').onclick = () => onDone();
  };
  draw();
}
