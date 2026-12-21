import en from './lang/en.js';
import pt from './lang/pt.js';

export const LANGS = { en, pt };
let lang = (() => { try { return localStorage.getItem('hv_lang') || 'en'; } catch { return 'en'; } })();

export const getLang = () => lang;
export function setLang(l) {
  if (!LANGS[l]) return;
  lang = l;
  try { localStorage.setItem('hv_lang', l); } catch { /* private mode */ }
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
}
// t('key') -> text; t('key', a, b) calls the text if it is a function
export function t(key, ...args) {
  const v = LANGS[lang][key] ?? LANGS.en[key];
  if (v === undefined) { console.warn('missing text', key); return key; }
  return typeof v === 'function' ? v(...args) : v;
}
// pick the right language from an {pt, en} object
export const L = obj => (obj ? obj[lang] ?? obj.en : '');
