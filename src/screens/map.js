// Real street map of São Paulo in our cartoon style (MapLibre + OpenStreetMap).
// On top: cloudy bairros that clear up, green hotspots, find pins and clues.
// Battery-light: the map only redraws when you move it; GPS only when you tap the locate button.
// If the phone cannot show it (old phone, no WebGL, no internet), the drawn map is used.
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { ZONES, PARKS, zoneFor, OUTSIDE, distKm } from '../data/zones.js';
import { plantById, ROLE_ICON } from '../data/plants.js';
import { revealedZones, progress } from '../core/collection.js';
import { S, me, partnerName, myName, initial } from '../state.js';
import { header } from '../main.js';
import { esc, toast } from '../ui/dom.js';
import { getLang } from '../i18n.js';
import { mapStyle } from '../map/style.js';
import * as Drawn from './map-drawn.js';
import { showPin, showClue } from './map-drawn.js';

const START = { center: [-46.655, -23.565], zoom: 11.3 };
const LIMITS = [[-47.2, -24.1], [-46.0, -23.1]]; // greater São Paulo
let view = null;          // remembered centre + zoom
let here = null;          // last "where am I"
let failed = false;
// the GPS note shows on the first visit only (no permanent notices on the map)
const gpsNoteSeen = () => { const seen = localStorage.getItem('hv_gps_note'); localStorage.setItem('hv_gps_note', '1'); return !!seen; };       // real map did not work on this phone: use the drawn one

let libPromise = null;
function loadLib() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  return (libPromise ||= new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/maplibre-gl.css'; document.head.appendChild(css);
    const s = document.createElement('script'); s.src = 'vendor/maplibre-gl.js';
    s.onload = () => (window.maplibregl ? res(window.maplibregl) : rej(new Error('no map')));
    s.onerror = rej; document.head.appendChild(s);
  }));
}
function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export function render(main) {
  if (failed || !hasWebGL() || new URLSearchParams(location.search).has('drawnmap')) return Drawn.render(main);

  const finds = S.finds.filter(f => f.plant_id);
  const rev = revealedZones(finds);
  const species = {};
  finds.forEach(f => { if (f.zone && f.plant_id !== 'other') (species[f.zone] ||= new Set()).add(f.plant_id); });
  const explored = ZONES.filter(z => rev.has(z.id)).length;
  const pr = progress(S.col);

  main.className = '';
  main.innerHTML = `${header('Herbário Vivo', t('app_sub'), `<span class="pill">${icon('leaf')} ${pr.have}/${pr.total}</span>`)}
    <div class="mapwrap real" id="mw"><div id="gl" class="gl"></div>
      <div class="maploading" id="mload"><div class="spinner"></div></div>
      <div class="mapctl"><button class="iconbtn" id="zin" aria-label="${t('map_zoom_in')}">${icon('plus')}</button><button class="iconbtn" id="zout" aria-label="${t('map_zoom_out')}">${icon('minus')}</button><button class="iconbtn" id="loc" aria-label="${t('map_locate')}">${icon('gps-fix')}</button></div>
      ${gpsNoteSeen() ? '' : `<div class="mapnote"><span class="pill">${icon('info')} ${t('map_gps_note')}</span></div>`}
    </div>
    <div class="legend"><span><i style="background:#8fd3ff"></i>${t('map_legend_me')}</span><span><i style="background:#ff8fab"></i>${esc(partnerName() || t('map_legend_partner'))}</span><span><i style="background:#ffc93c"></i>${t('map_legend_both')}</span><span><i style="background:#ffe9f0;border-color:#ff5d9e;border-style:dashed"></i>${t('map_legend_clue')}</span></div>
    <div class="box" style="margin-top:12px"><b>${esc(t('map_bairros', explored, ZONES.length))}</b><p class="muted">${finds.length ? t('map_fog') : t('map_nofinds')}</p></div>
    ${!S.pairState.pair ? `<a class="box pink" href="#/week" style="display:block;text-decoration:none;color:inherit;margin-top:12px"><b>${icon('heart')} ${t('pt_invite_btn')}</b><p class="muted">${t('pt_solo_note')}</p></a>` : ''}`;

  const box = main.querySelector('#gl');
  const fallback = () => { if (failed) return; failed = true; if (main.isConnected && main.querySelector('#gl')) Drawn.render(main); };

  loadLib().then(ml => {
    if (!box.isConnected) return;
    let map;
    try {
      map = new ml.Map({
        container: box, style: mapStyle(),
        center: view?.center || START.center, zoom: view?.zoom ?? START.zoom,
        minZoom: 9, maxZoom: 18, maxBounds: LIMITS,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        dragRotate: false, pitchWithRotate: false, touchPitch: false, fadeDuration: 0,
        attributionControl: { compact: true }
      });
    } catch { return fallback(); }
    map.touchZoomRotate.disableRotation();
    const timer = setTimeout(() => { if (!map.loaded() && !map.isStyleLoaded()) { map.remove(); fallback(); } }, 15000);
    map.on('load', () => { clearTimeout(timer); main.querySelector('#mload')?.remove(); });
    map.on('error', e => { if (!map.isStyleLoaded() && /style|tilejson|fetch/i.test(e?.error?.message || '')) { clearTimeout(timer); map.remove(); fallback(); } });
    const far = () => box.classList.toggle('far', map.getZoom() < 11.6);
    far(); map.on('zoomend', far);
    map.on('moveend', () => { const c = map.getCenter(); view = { center: [c.lng, c.lat], zoom: map.getZoom() }; });

    addOverlays(ml, map, finds, rev, species);
    main.querySelector('#zin').onclick = () => map.zoomIn();
    main.querySelector('#zout').onclick = () => map.zoomOut();
    main.querySelector('#loc').onclick = () => locate(ml, map);
    if (here) addHere(ml, map);

    // stop drawing when we leave the map screen (saves battery)
    const stop = new MutationObserver(() => { if (!box.isConnected) { stop.disconnect(); map.remove(); } });
    stop.observe(document.body, { childList: true, subtree: true });
    window.__hvMap = map; // used by tests
  }).catch(fallback);
}

function el(html, cls, onTap) {
  const d = document.createElement('div');
  d.className = 'mk ' + cls; d.innerHTML = html;
  if (onTap) d.addEventListener('click', e => { e.stopPropagation(); onTap(); });
  return d;
}
const add = (ml, map, node, lng, lat, anchor = 'center') => new ml.Marker({ element: node, anchor }).setLngLat([lng, lat]).addTo(map);

function addOverlays(ml, map, finds, rev, species) {
  // bairros: a cloud until you find a plant there, then a little green badge
  for (const z of ZONES) {
    const open = rev.has(z.id), near = rev.has(z.id + ':near');
    const flor = (species[z.id]?.size || 0) >= 5;
    const n = species[z.id]?.size || 0;
    const html = open
      ? `<span class="zbadge open">${icon(flor ? 'flower' : 'leaf')} ${esc(z.name)}</span>`
      : `<span class="cloud ${near ? 'near' : ''}">${cloudSvg}</span><span class="zbadge">${esc(z.name)}</span>`;
    add(ml, map, el(html, 'zone' + (open ? ' open' : ''), () => toast(`${z.name}: ${n} ${getLang() === 'pt' ? 'espécie(s)' : 'species'}`)), z.lng, z.lat);
  }
  // green hotspots
  for (const p of PARKS) add(ml, map, el(treeSvg, 'park', () => toast(p.name + ' · ' + t('map_park'))), p.lng, p.lat, 'bottom');

  // find pins (same plant within ~40 m share a pin)
  const pins = [];
  for (const f of finds) {
    if (f.lat == null) continue;
    const near = pins.find(p => p.plant === f.plant_id && distKm(p.lat, p.lng, f.lat, f.lng) < 0.04);
    if (near) { near.users.add(f.user_id); near.list.push(f); if (f.together) near.together = true; }
    else pins.push({ lat: f.lat, lng: f.lng, plant: f.plant_id, users: new Set([f.user_id]), list: [f], together: f.together });
  }
  pins.forEach(p => {
    // who found it is shown by colour AND a letter/heart (never colour alone)
    const who = p.users.size > 1 ? 'both' : p.users.has(me()) ? 'me' : 'pa';
    const badge = who === 'both' ? icon('heart') : esc(initial(who === 'me' ? myName() : partnerName() || '?'));
    const role = p.plant === 'other' ? 'leaf' : ROLE_ICON[plantById[p.plant]?.role] || 'plant';
    const html = `<span class="pinb ${who}">${icon(role)}</span><span class="pinwho ${who}">${badge}</span>`;
    add(ml, map, el(html, 'pin', () => showPin(p)), p.lng, p.lat, 'bottom');
  });

  // clues: seeds my partner found that I still need
  Object.values(S.col).filter(c => c.state === 'semente' && c.waitingFor === 'me' && c.clue?.lat != null).forEach(c => {
    add(ml, map, el(`<span class="clue">${icon('question', { label: t('map_legend_clue') })}</span>`, 'clue-mk', () => showClue(c)), c.clue.lng, c.clue.lat);
  });
}

function addHere(ml, map) {
  if (map.__here) map.__here.remove();
  map.__here = add(ml, map, el('<span class="here"></span>', 'here-mk'), here.lng, here.lat);
}

function locate(ml, map) {
  if (!navigator.geolocation) return toast(t('find_gps_off'));
  toast(t('map_locating'));
  navigator.geolocation.getCurrentPosition(p => {
    here = { lat: p.coords.latitude, lng: p.coords.longitude };
    if (zoneFor(here.lat, here.lng) === OUTSIDE.id) toast(t('map_outside'));
    addHere(ml, map);
    map.easeTo({ center: [here.lng, here.lat], zoom: Math.max(map.getZoom(), 15), duration: 800 });
  }, () => toast(t('find_gps_off')), { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
}

const cloudSvg = `<svg width="54" height="32" viewBox="0 0 54 32"><path d="M12 30 a10 10 0 0 1 -2 -19 a12 12 0 0 1 22 -5 a9 9 0 0 1 14 6 a9 9 0 0 1 -1 18 Z" fill="#fff" stroke="#2b2b2b" stroke-width="2.2"/></svg>`;
const treeSvg = `<svg width="34" height="30" viewBox="-17 -26 34 30"><ellipse cx="0" cy="0" rx="15" ry="4" fill="#00000022"/><rect x="-2" y="-8" width="4" height="8" rx="2" fill="#a0703f" stroke="#2b2b2b" stroke-width="1.5"/><circle cx="-6" cy="-12" r="7" fill="#3fa34d" stroke="#2b2b2b" stroke-width="2"/><circle cx="6" cy="-13" r="8" fill="#4caf50" stroke="#2b2b2b" stroke-width="2"/><circle cx="0" cy="-19" r="7" fill="#5cbf5c" stroke="#2b2b2b" stroke-width="2"/></svg>`;
