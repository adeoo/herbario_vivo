// Real street map of São Paulo in our cartoon style (MapLibre + OpenStreetMap).
// On top: cloudy bairros that clear up, green hotspots, find pins and clues.
// Battery-light: the map only redraws when you move it; GPS only when you tap the locate button.
// If the phone cannot show it (old phone, no WebGL, no internet), the drawn map is used.
import { icon } from '../ui/icons.js';
import { t } from '../i18n.js';
import { ZONES, PARKS, zoneFor, OUTSIDE, distKm } from '../data/zones.js';
import { PLANTS } from '../data/plants.js';
import { revealedZones } from '../core/collection.js';
import { S, me, partnerName, myName, initial, foundPlants } from '../state.js';
import { header } from '../main.js';
import { esc, toast } from '../ui/dom.js';
import { getLang } from '../i18n.js';
import { mapStyle } from '../map/style.js';
import * as Drawn from './map-drawn.js';
import { showPin, todoBox } from './map-drawn.js';
import { treeLive, parkTree } from '../art/index.js';

const START = { center: [-46.655, -23.565], zoom: 11.3 };
const LIMITS = [[-47.2, -24.1], [-46.0, -23.1]]; // greater São Paulo
let view = null;          // remembered centre + zoom
let here = null;          // last "where am I"
let failed = false;       // real map did not work on this phone: use the drawn one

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

  main.className = '';
  main.innerHTML = `${header('Herbário Vivo', '', `<span class="pill">${icon('leaf')} ${foundPlants().length}/${PLANTS.length}</span>`)}
    <div class="mapwrap real" id="mw"><div id="gl" class="gl"></div>
      <div class="maploading" id="mload"><div class="spinner"></div></div>
      <div class="mapctl"><button class="iconbtn" id="zin" aria-label="${t('map_zoom_in')}">${icon('plus')}</button><button class="iconbtn" id="zout" aria-label="${t('map_zoom_out')}">${icon('minus')}</button><button class="iconbtn" id="loc" aria-label="${t('map_locate')}">${icon('gps-fix')}</button></div>
    </div>
    ${todoBox()}
    ${!S.pairState.pair ? `<a class="box pink" href="#/settings" style="display:block;text-decoration:none;color:inherit;margin-top:12px"><b>${icon('heart')} ${t('pt_invite_btn')}</b><p class="muted">${t('pt_solo_note')}</p></a>` : ''}`;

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
  for (const p of PARKS) add(ml, map, el(`<span class="parkt" role="img" aria-label="${esc(p.name)}">${parkTree()}</span>`, 'park', () => toast(p.name + ' · ' + t('map_park'))), p.lng, p.lat, 'bottom');

  // every real tree you found is a small painted tree, standing where it really is
  const pins = S.trees.filter(p => p.lat != null).map((p, n) => {
    // who found it is shown by colour AND a letter/heart (never colour alone)
    const who = p.users.size > 1 ? 'both' : p.users.has(me()) ? 'me' : 'pa';
    const pin = { p, crowd: [], badge: who === 'both' ? icon('heart') : esc(initial(who === 'me' ? myName() : partnerName() || '?')), who };
    pin.node = el(`<span class="mtree">${treeLive(p.plant, 'florida', n)}</span><span class="pinwho"></span>`, 'pin tree', () => (pin.crowd.length > 1 ? openCrowd(ml, map, pin.crowd) : showPin(p)));
    add(ml, map, pin.node, p.lng, p.lat, 'bottom');
    return pin;
  });
  const crowds = () => crowdTrees(map, pins);
  crowds(); map.on('zoom', crowds);
}

// Trees that would cover each other become one tree with a number. It stands where one of them really is, so nothing moves.
const CROWD = 44, CLOSE = 12;                             // pixels between two trees that can still both be tapped (CLOSE = from street level)
function crowdTrees(map, pins) {
  const zoom = Math.round(map.getZoom() * 4) / 4, scale = 512 * 2 ** zoom;   // a few steps on the way, not on every frame
  if (pins.crowdZoom === zoom) return;
  pins.crowdZoom = zoom;
  const at = ({ p }) => { const s = Math.sin(p.lat * Math.PI / 180); return [scale * p.lng / 360, -scale * Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]; };
  const heads = [], gap = zoom >= 17 ? CLOSE : CROWD;
  for (const pin of pins) {
    const [x, y] = at(pin), head = heads.find(h => Math.hypot(h.x - x, h.y - y) < gap);
    if (head) head.pin.crowd.push(pin); else { pin.crowd = [pin]; heads.push({ pin, x, y }); }
    pin.node.classList.toggle('in', !!head);
  }
  for (const { pin } of heads) {
    const n = pin.crowd.length, badge = pin.node.querySelector('.pinwho');
    pin.node.classList.toggle('many', n > 1);
    badge.className = 'pinwho ' + (n > 1 ? '' : pin.who); badge.innerHTML = n > 1 ? n : pin.badge;
    if (n > 1) pin.node.setAttribute('aria-label', t('di_trees', n)); else pin.node.removeAttribute('aria-label');
  }
}
// A tap on the number zooms in until the trees stand apart.
function openCrowd(ml, map, crowd) {
  const b = new ml.LngLatBounds(); for (const { p } of crowd) b.extend([p.lng, p.lat]);
  if (map.getZoom() >= map.getMaxZoom() - 0.1) return showPin(crowd[0].p);   // side by side even from up close
  map.fitBounds(b, { padding: 90, maxZoom: Math.min(map.getMaxZoom(), Math.max(map.getZoom() + 2, 17)), duration: 600 });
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

const cloudSvg = `<svg width="54" height="32" viewBox="0 0 54 32"><path d="M12 30 a10 10 0 0 1 -2 -19 a12 12 0 0 1 22 -5 a9 9 0 0 1 14 6 a9 9 0 0 1 -1 18 Z" fill="#fff" /></svg>`;
