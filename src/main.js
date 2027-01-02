// ============================================================
//  App start + navigation.
//  Screens live in src/screens/. Each one exports render(main, arg, sub).
//  Routes: #/map  #/album  #/album/<plantId>  #/find  #/clareira  #/week  #/settings
// ============================================================
import { icon } from './ui/icons.js';
import { CONFIG } from './config.js';
import { t, setLang, getLang } from './i18n.js';
import { S, refresh, saveCache, loadCache, initial, myName, partnerName, yourPartner } from './state.js';
import { createForestBackend } from './backend/forest.js';
import { createLocalBackend } from './backend/local.js';
import { loadArtManifest } from './art/index.js';
import { esc, toast, errText, modalOpen } from './ui/dom.js';
import { openCamera } from './ui/camera.js';
import { renderAuth } from './screens/auth.js';
import { renderNewPassword } from './screens/password.js';
import { renderTutorial } from './screens/tutorial.js';
import * as MapScreen from './screens/map.js';
import * as Album from './screens/album.js';
import * as Find from './screens/find.js';
import * as Clareira from './screens/clareira.js';
import * as Forest from './screens/forest.js';
import { startTest, bindTestBar, testBar } from './forest/testmode.js';
import { loadForest } from './forest/store.js';
import { offerWake } from './ui/wake.js';
import * as Week from './screens/week.js';
import * as Settings from './screens/settings.js';

const app = document.getElementById('app');
const ROUTES = { map: MapScreen, album: Album, find: Find, forest: Forest, clareira: Clareira, week: Week, settings: Settings };
const TABS = [['map', 'map-trifold'], ['album', 'book-open-text'], ['find', 'camera'], ['forest', 'plant'], ['week', 'chart-bar']];

const params = new URLSearchParams(location.search);
export const isDemo = () => params.has('demo') || localStorage.getItem('hv_mode') === 'demo';

export function setDemo(on) {
  if (on) localStorage.setItem('hv_mode', 'demo'); else localStorage.removeItem('hv_mode');
  location.hash = '';
  location.reload();
}

const trouble = key => { app.innerHTML = `<div class="loading-screen"><p class="b">${t(key)}</p><button class="btn y sm" style="width:auto" onclick="location.reload()">${t('retry')}</button></div>`; };

async function boot() {
  setLang(getLang());
  app.innerHTML = `<div class="loading-screen"><div class="spinner"></div><p class="b">${t('loading')}</p></div>`;
  await loadArtManifest();
  if (CONFIG.sharedForest && !CONFIG.forestTest && !isDemo() && !window.supabase) return trouble('err_offline');   // never a sign-in form that can't reach the server
  const useLocal = !CONFIG.sharedForest || location.protocol === 'file:' || isDemo() || !window.supabase;
  S.api = useLocal ? createLocalBackend() : createForestBackend();
  try { S.user = await S.api.init(); if (CONFIG.forestTest && useLocal) S.user = await startTest(); } catch (e) { console.error(e); S.user = null; }
  // Playing without an account, but nobody is playing: back to the real sign-in.
  if (!S.user && S.api.kind === 'local' && !CONFIG.forestTest && localStorage.getItem('hv_mode') === 'demo') return setDemo(false);
  if (!S.user) return renderAuth(app, onSignedIn);
  if (S.api.newPassword) return renderNewPassword(app, onSignedIn);
  await onSignedIn();
}

export async function onSignedIn() {
  S.user = S.api.user;
  try {
    await refresh(['profile', 'pair', 'finds', 'runs']);
    saveCache();
    await loadForest();
  } catch (e) {
    console.error(e);
    if (!loadCache() || !(await loadForest().then(() => true, () => false))) { app.innerHTML = `<div class="loading-screen"><p class="b">${esc(errText(e))}</p><button class="btn y sm" style="width:auto" onclick="location.reload()">${t('retry')}</button></div>`; return; }
    toast(t('offline_note'));
  }
  if (S.profile?.lang && S.profile.lang !== getLang() && !localStorage.getItem('hv_lang')) setLang(S.profile.lang);
  if (!S.profile?.tutorial_done) return renderTutorial(app, async () => { await S.api.updateProfile({ tutorial_done: true }).catch(() => {}); S.profile.tutorial_done = true; saveCache(); location.hash = '#/forest'; await route(); offerWake(); }, { skipPartner: S.api.kind === 'local' || (CONFIG.forestTest) });
  if (!location.hash) location.hash = '#/forest';
  await route();
  offerWake();
}

export function header(title, sub = '', extra = '') {
  const pn = partnerName();
  return `<header class="top"><div class="ttl"><h1>${esc(title)}</h1>${sub ? `<small>${esc(sub)}</small>` : ''}</div>${extra}
    <a href="#/week" class="avs" aria-label="${esc(myName())}${pn ? ' & ' + esc(yourPartner()) : ''}"><span class="av me">${esc(initial(myName()))}</span><span class="av ${pn ? 'pa' : 'q'}">${pn ? esc(initial(pn)) : '+'}</span></a></header>`;
}

function banners() {
  let h = '';
  if (CONFIG.forestTest) h += testBar();
  else if (S.api.kind === 'local') h += `<div class="banner demo">${icon('flask')} ${t('demo_banner')}<button class="link" id="leave-demo" style="min-height:0;padding:0 4px">${t('set_signout')}</button></div>`;
  for (const inv of S.pairState.incoming || []) h += `<div class="banner" data-inv="${esc(inv.pair.id)}">${icon('envelope-simple')} ${esc(t('pt_incoming', inv.from?.name || '?'))}<button class="btn p sm" style="width:auto;min-height:38px" data-accept="${esc(inv.pair.id)}">${t('pt_accept')}</button></div>`;
  return h;
}

// The partner did something: show it. The forest screen redraws itself, the map is redrawn when you open it.
document.addEventListener('forest-changed', async e => {
  if (/^#\/(album|week)/.test(location.hash) && !modalOpen()) { const y = scrollY; await route(); scrollTo(0, y); }
  if (e.detail.lost.length) toast(t('fo_lost'));
});
document.addEventListener('card-awake', () => route());
document.addEventListener('forest-trouble', e => toast(t(e.detail === 'offline' ? 'offline_note' : e.detail === 'old_game' ? 'update_ready' : 'err_generic')));

let current = null;
export async function route() {
  const [name, arg, sub] = (location.hash.replace(/^#\/?/, '') || 'map').split('/');
  const scr = ROUTES[name] || MapScreen;
  if (current?.cleanup) { try { current.cleanup(); } catch { /* ignore */ } }
  document.querySelectorAll('.confetti,.toast').forEach(x => x.remove());
  document.body.classList.remove('in-game');
  document.body.classList.toggle('in-forest', name === 'forest');
  const active = name === 'settings' ? 'week' : ROUTES[name] ? name : 'map';
  app.innerHTML = `${banners()}<main id="main"></main><nav class="tabs" aria-label="tabs">${TABS.map(([k, i]) => k === 'find'
    ? `<a href="#/find" class="find ${active === k ? 'on' : ''}" aria-label="${t('tab_find')}"><span class="cam">${icon(i)}</span><span>${t('tab_find')}</span></a>`
    : `<a href="#/${k}" class="${active === k ? 'on' : ''}"><span class="i">${icon(i)}</span><span>${t('tab_' + k)}</span></a>`).join('')}</nav>`;
  const main = document.getElementById('main');
  // tapping the tab you are already on restarts that screen (e.g. a new find)
  app.querySelectorAll('.tabs a').forEach(a => a.addEventListener('click', e => { if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } }));
  // the camera button opens the camera itself; the find screen waits behind it
  app.querySelector('.tabs a.find').addEventListener('click', openCamera);
  bindBanners();
  current = { cleanup: await scr.render(main, arg, sub) };
  window.scrollTo(0, 0);
}

function bindBanners() {
  bindTestBar();
  const ld = document.getElementById('leave-demo');
  if (ld) ld.onclick = async () => { await S.api.signOut(); setDemo(false); };
  document.querySelectorAll('[data-accept]').forEach(b => (b.onclick = async () => {
    b.disabled = true;
    try { await S.api.accept(b.dataset.accept); await refresh(); saveCache(); toast(t('pt_paired', yourPartner())); route(); }
    catch (e) { toast(errText(e)); b.disabled = false; }
  }));
}

window.addEventListener('hashchange', () => { if (S.user && S.profile?.tutorial_done) route(); });
window.addEventListener('online', () => S.user && refresh().then(saveCache).catch(() => {}));
// Refresh partner data when the app comes back to the front (cheap, no polling).
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !S.user || !S.loaded) return;
  const before = S.finds.length + ':' + (S.pairState.pair?.id || '') + ':' + (S.pairState.incoming || []).length;
  try { await refresh(); saveCache(); } catch { return; }
  const after = S.finds.length + ':' + (S.pairState.pair?.id || '') + ':' + (S.pairState.incoming || []).length;
  if (before !== after && !document.querySelector('.game') && !location.hash.startsWith('#/find')) route();   // never throw away a photo that was just taken
});

// Service worker: offline app shell + "new version" prompt
if (!CONFIG.forestTest && 'serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) {
          const el = document.createElement('div');
          el.className = 'toast';
          el.innerHTML = `${t('update_ready')} <button class="link" style="color:#ffc93c;min-height:0">${t('update_btn')}</button>`;
          el.querySelector('button').onclick = () => { w.postMessage('skip'); location.reload(); };
          document.body.appendChild(el);
        }
      });
    });
  }).catch(() => {});
}

window.HV = { S, CONFIG, route }; // handy for debugging in the browser console
boot();
