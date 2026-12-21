// Small screen helpers: escaping, modal dialogs, toasts, confetti.
import { t } from '../i18n.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const wait = ms => new Promise(r => setTimeout(r, ms));

const modal = () => document.getElementById('modal');
const mbox = () => document.getElementById('mbox');

export function openModal(html, { onClose } = {}) {
  mbox().innerHTML = html;
  modal().classList.add('on');
  modal().onclick = e => { if (e.target === modal() && onClose) { closeModal(); onClose(); } };
  const first = mbox().querySelector('button,input,textarea');
  if (first) setTimeout(() => first.focus({ preventScroll: true }), 30);
}
export function closeModal() { modal().classList.remove('on'); mbox().innerHTML = ''; }
export const modalOpen = () => modal().classList.contains('on');

// ask(html, [{t:'label', v:value, cls:'y'}]) -> Promise<value>
export function ask(html, buttons) {
  return new Promise(res => {
    openModal(html + `<div class="btns">${buttons.map((b, k) => `<button class="btn ${b.cls || ''}" data-k="${k}">${b.t}</button>`).join('')}</div>`);
    mbox().querySelectorAll('[data-k]').forEach(el => (el.onclick = () => { closeModal(); res(buttons[+el.dataset.k].v); }));
  });
}
export const info = (html, label = t('ok')) => ask(html, [{ t: label, v: true, cls: 'g' }]);
export const confirmBox = (html, yes, no = t('cancel')) => ask(html, [{ t: yes, v: true, cls: 'p' }, { t: no, v: false }]);

let toastTimer;
export function toast(msg, ms = 2600) {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), ms);
}

export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#ffc93c', '#ff8fab', '#8fd3ff', '#3fa34d', '#c79bff'];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length];
    p.style.animationDelay = Math.random() * 0.5 + 's'; p.style.animationDuration = 1.4 + Math.random() + 's';
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3000);
}

export function errText(e) {
  const code = e?.code;
  if (code && t('err_' + code) !== 'err_' + code) return t('err_' + code);
  if (!navigator.onLine) return t('err_offline');
  return t('err_generic');
}

export function fmtDate(d, lang) {
  try { return new Date(d).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return String(d).slice(0, 10); }
}
