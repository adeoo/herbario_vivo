// Fallback drawn map (used when the phone cannot show the real map).
// Cartoon map of São Paulo: bairros with fog, parks, find pins and clues.
// Battery-light: no live tracking; GPS only when you tap "Where am I?".
import { icon } from '../ui/icons.js';
import { t, L } from '../i18n.js';
import { ZONES, PARKS, project, MAP_W, MAP_H, zoneFor, OUTSIDE } from '../data/zones.js';
import { plantById } from '../data/plants.js';
import { revealedZones, progress } from '../core/collection.js';
import { S, me, partnerName, myName, initial } from '../state.js';
import { header } from '../main.js';
import { esc, openModal, closeModal, toast, fmtDate } from '../ui/dom.js';
import { tile, zoneName } from '../ui/card.js';
import { getLang } from '../i18n.js';

const P = (lat, lng) => { const p = project(lat, lng); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; };
const TIETE = [[-23.50, -46.80], [-23.512, -46.74], [-23.518, -46.70], [-23.522, -46.66], [-23.515, -46.62], [-23.528, -46.57], [-23.51, -46.50], [-23.49, -46.41]];
const PINHEIROS = [[-23.518, -46.725], [-23.545, -46.708], [-23.58, -46.697], [-23.62, -46.705], [-23.66, -46.70], [-23.71, -46.695]];
const curve = pts => 'M' + pts.map(([a, b]) => P(a, b)).join(' L');

let view = null; // remembered zoom/pan
let here = null;

export function render(main) {
  const finds = S.finds.filter(f => f.plant_id);
  const rev = revealedZones(finds);
  const species = {};
  finds.forEach(f => { if (f.zone && f.plant_id !== 'other') (species[f.zone] ||= new Set()).add(f.plant_id); });
  const explored = ZONES.filter(z => rev.has(z.id)).length;
  const pr = progress(S.col);

  // group finds into pins (same plant within ~40 m)
  const pins = [];
  for (const f of finds) {
    if (f.lat == null) continue;
    const pt = project(f.lat, f.lng);
    const near = pins.find(p => p.plant === f.plant_id && Math.hypot(p.x - pt.x, p.y - pt.y) < 0.06);
    if (near) { near.users.add(f.user_id); near.list.push(f); if (f.together) near.together = true; }
    else pins.push({ ...pt, plant: f.plant_id, users: new Set([f.user_id]), list: [f], together: f.together });
  }
  // clues: seeds my partner found that I still need
  const clues = Object.values(S.col).filter(c => c.state === 'semente' && c.waitingFor === 'me' && c.clue?.lat != null);

  const zoneSvg = ZONES.map(z => {
    const { x, y } = project(z.lat, z.lng);
    const open = rev.has(z.id), near = rev.has(z.id + ':near');
    const flor = (species[z.id]?.size || 0) >= 5;
    return `<g class="zone" data-zone="${z.id}">
      <circle cx="${x}" cy="${y}" r="22" fill="${open ? (flor ? '#ffd1e6' : '#9fdc8a') : near ? '#d9ecc9' : '#e9efe4'}" stroke="#2b2b2b" stroke-width="2.5" ${open ? '' : 'stroke-dasharray="5 4"'}/>
      ${open ? '' : near ? '' : `<g opacity=".95"><circle cx="${x - 9}" cy="${y + 2}" r="9" fill="#fff"/><circle cx="${x + 2}" cy="${y - 4}" r="11" fill="#fff"/><circle cx="${x + 11}" cy="${y + 3}" r="8" fill="#fff"/><rect x="${x - 17}" y="${y + 2}" width="35" height="9" rx="4.5" fill="#fff"/></g>`}
      ${flor ? `<circle cx="${x + 18}" cy="${y - 20}" r="6" fill="#ff8fab" stroke="#2b2b2b" stroke-width="2"/>` : ''}
</g>`;
  }).join('');
  const labelSvg = ZONES.map(z => { const { x, y } = project(z.lat, z.lng); const open = rev.has(z.id);
    return `<text class="zone-label" x="${x}" y="${y + 34}" text-anchor="middle" fill="${open ? '#22512c' : '#7a7a7a'}">${esc(z.name)}</text>`; }).join('');

  const parkSvg = PARKS.map(p => {
    const { x, y } = project(p.lat, p.lng);
    return `<g class="park" data-park="${p.id}" style="cursor:pointer"><ellipse cx="${x}" cy="${y + 6}" rx="16" ry="8" fill="#6cbf5c" stroke="#2b2b2b" stroke-width="2"/>
      <circle cx="${x - 6}" cy="${y - 2}" r="7" fill="#3fa34d" stroke="#2b2b2b" stroke-width="2"/><circle cx="${x + 6}" cy="${y - 4}" r="8" fill="#4caf50" stroke="#2b2b2b" stroke-width="2"/></g>`;
  }).join('');

  const pinSvg = pins.map((p, k) => {
    const both = p.users.size > 1;
    const mine = p.users.has(me());
    const col = both ? '#ffc93c' : mine ? '#8fd3ff' : '#ff8fab';
    const letter = both ? '2' : initial(mine ? myName() : partnerName() || '?');
    return `<g class="pin" data-pin="${k}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><path d="M0 0 C-4 -8 -11 -12 -11 -20 A11 11 0 1 1 11 -20 C11 -12 4 -8 0 0Z" fill="${col}" stroke="#2b2b2b" stroke-width="2.2"/>${p.together ? '<circle cx="9" cy="-28" r="5" fill="#ff8fab" stroke="#2b2b2b" stroke-width="1.5"/>' : ''}<text x="0" y="-15" text-anchor="middle" font-size="11" font-weight="800">${letter}</text></g>`;
  }).join('');

  const clueSvg = clues.map(c => {
    const { x, y } = project(c.clue.lat, c.clue.lng);
    return `<g class="pin" data-clue="${c.id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="16" fill="#ffe9f0" stroke="#ff5d9e" stroke-width="2.5" stroke-dasharray="4 3"/><text y="6" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="17" fill="#ff5d9e">?</text></g>`;
  }).join('');

  const hereSvg = here ? (() => { const { x, y } = project(here.lat, here.lng); return `<g transform="translate(${x} ${y})"><circle r="14" fill="#8fd3ff55"/><circle r="6" fill="#3d8bff" stroke="#fff" stroke-width="2.5"/></g>`; })() : '';

  main.className = '';
  main.innerHTML = `${header('Herbário Vivo', t('app_sub'), `<span class="pill">${icon('leaf')} ${pr.have}/${pr.total}</span>`)}
    <div class="mapwrap" id="mw">
      <svg class="map" id="map" viewBox="0 0 ${MAP_W} ${MAP_H}" role="img" aria-label="${t('map_title')}">
        <defs><pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#9fd19f"/></pattern></defs>
        <rect x="-400" y="-400" width="${MAP_W + 800}" height="${MAP_H + 800}" fill="#bfe6c3"/><rect x="-400" y="-400" width="${MAP_W + 800}" height="${MAP_H + 800}" fill="url(#dots)"/>
        <path d="M${P(-23.69, -46.78)} q30 -20 60 0 q20 30 -10 50 q-40 10 -50 -50Z" fill="#8fd3ff" stroke="#2b2b2b" stroke-width="2.5"/>
        <path d="M${P(-23.68, -46.64)} q40 -10 70 10 q10 30 -30 40 q-50 0 -40 -50Z" fill="#8fd3ff" stroke="#2b2b2b" stroke-width="2.5"/>
        <path d="${curve(TIETE)}" fill="none" stroke="#2b2b2b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="${curve(TIETE)}" fill="none" stroke="#8fd3ff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${curve(PINHEIROS)}" fill="none" stroke="#2b2b2b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="${curve(PINHEIROS)}" fill="none" stroke="#8fd3ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        ${zoneSvg}${parkSvg}${labelSvg}${clueSvg}${pinSvg}${hereSvg}
      </svg>
      <div class="mapctl"><button class="iconbtn" id="zin" aria-label="${t('map_zoom_in')}">${icon('plus')}</button><button class="iconbtn" id="zout" aria-label="${t('map_zoom_out')}">${icon('minus')}</button><button class="iconbtn" id="loc" aria-label="${t('map_locate')}">${icon('gps-fix')}</button></div>
      <div class="mapnote"><span class="pill">${t('map_gps_note')}</span></div>
    </div>
    <div class="legend"><span><i style="background:#8fd3ff"></i>${t('map_legend_me')}</span><span><i style="background:#ff8fab"></i>${esc(partnerName() || t('map_legend_partner'))}</span><span><i style="background:#ffc93c"></i>${t('map_legend_both')}</span><span><i style="background:#ffe9f0;border-color:#ff5d9e;border-style:dashed"></i>${t('map_legend_clue')}</span></div>
    <div class="box" style="margin-top:12px"><b>${esc(t('map_bairros', explored, ZONES.length))}</b><p class="muted">${finds.length ? t('map_fog') : t('map_nofinds')}</p></div>
    ${!S.pairState.pair ? `<a class="box pink" href="#/week" style="display:block;text-decoration:none;color:inherit;margin-top:12px"><b>${icon('heart')} ${t('pt_invite_btn')}</b><p class="muted">${t('pt_solo_note')}</p></a>` : ''}`;

  const svgEl = main.querySelector('#map');
  setupPanZoom(svgEl, main.querySelector('#mw'));
  main.querySelector('#zin').onclick = () => zoom(svgEl, 0.7);
  main.querySelector('#zout').onclick = () => zoom(svgEl, 1.4);
  main.querySelector('#loc').onclick = () => locate(main);

  main.querySelectorAll('[data-pin]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); showPin(pins[+el.dataset.pin]); }));
  main.querySelectorAll('[data-clue]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); showClue(S.col[el.dataset.clue]); }));
  main.querySelectorAll('[data-park]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); toast(PARKS.find(p => p.id === el.dataset.park).name + ' · ' + t('map_park')); }));
  main.querySelectorAll('[data-zone]').forEach(el => el.addEventListener('click', () => {
    const z = el.dataset.zone, n = species[z]?.size || 0;
    toast(`${ZONES.find(x => x.id === z).name}: ${n} ${getLang() === 'pt' ? 'espécie(s)' : 'species'}`);
  }));
}

export function showPin(p) {
  if (p.plant === 'other') return toast(t('compost'));
  const last = p.list[p.list.length - 1];
  openModal(`<div style="max-width:150px;margin:0 auto" class="grid1">${tile(p.plant)}</div>
    <p class="b" style="margin-top:10px">${esc(fmtDate(last.created_at, getLang()))} · ${esc(zoneName(last.zone))}${p.together ? ' · ' + icon('heart', { label: 'Dupla' }) : ''}</p>
    ${last.note ? `<p>“${esc(last.note)}”</p>` : ''}
    <div class="btns"><a class="btn y" href="#/album/${p.plant}" id="go">${t('find_to_album')}</a><button class="btn" id="cl">${t('close')}</button></div>`, { onClose: () => {} });
  document.getElementById('cl').onclick = closeModal;
  document.getElementById('go').onclick = closeModal;
}

export function showClue(c) {
  const p = plantById[c.id];
  openModal(`<h2>${icon('envelope-simple')} ${esc(t('map_clue', partnerName() || t('partner')))}</h2>
    <div style="width:130px;height:130px;margin:8px auto;filter:blur(3px) grayscale(.3)">${tileArt(c.id)}</div>
    ${c.clue.note ? `<p style="font-size:18px">“${esc(c.clue.note)}”</p>` : ''}
    <p class="muted">${icon('map-pin')} ${esc(zoneName(c.clue.zone))} · ${esc(fmtDate(c.clue.at, getLang()))} · ${icon('star', { cls: 'on' }).repeat(p.rarity)}</p>
    <div class="btns"><a class="btn p" href="#/find" id="go">${t('map_clue_go')}</a><button class="btn" id="cl">${t('close')}</button></div>`, { onClose: () => {} });
  document.getElementById('cl').onclick = closeModal;
  document.getElementById('go').onclick = closeModal;
}
const tileArt = id => tile(id).match(/<div class="art">([\s\S]*?)<\/div>/)?.[1] || '';

function locate(main) {
  if (!navigator.geolocation) return toast(t('find_gps_off'));
  toast(t('map_locating'));
  navigator.geolocation.getCurrentPosition(p => {
    here = { lat: p.coords.latitude, lng: p.coords.longitude };
    if (zoneFor(here.lat, here.lng) === OUTSIDE.id) toast(t('map_outside'));
    const { x, y } = project(here.lat, here.lng);
    view = { x: x - 80, y: y - 104, w: 160, h: 208 };
    render(main);
  }, () => toast(t('find_gps_off')), { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
}

// ---------- pan & pinch zoom (changes the SVG viewBox) ----------
function apply(svg) { svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`); }
function clampView() {
  view.w = Math.max(80, Math.min(MAP_W * 1.2, view.w)); view.h = view.w * (MAP_H / MAP_W);
  view.x = Math.max(-80, Math.min(MAP_W + 80 - view.w, view.x)); view.y = Math.max(-80, Math.min(MAP_H + 80 - view.h, view.y));
}
function zoom(svg, f, cx, cy) {
  cx ??= view.x + view.w / 2; cy ??= view.y + view.h / 2;
  view.x = cx - (cx - view.x) * f; view.y = cy - (cy - view.y) * f; view.w *= f; view.h *= f;
  clampView(); apply(svg);
}
function setupPanZoom(svg, wrap) {
  if (!view) {
    // start zoomed on the centre, or on our finds
    view = { x: 60, y: 90, w: 280, h: 364 };
  }
  // keep the map's aspect ratio matching the box
  const r = wrap.getBoundingClientRect();
  if (r.width && r.height) { view.h = view.w * (r.height / r.width); }
  apply(svg);
  const pts = new Map();
  let last = null;
  const toSvg = (cx, cy) => { const b = svg.getBoundingClientRect(); return { x: view.x + ((cx - b.left) / b.width) * view.w, y: view.y + ((cy - b.top) / b.height) * view.h }; };
  svg.addEventListener('pointerdown', e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = null; });
  svg.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const b = svg.getBoundingClientRect();
    if (pts.size === 1) {
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      if (Math.abs(dx) + Math.abs(dy) > 0) { view.x -= (dx / b.width) * view.w; view.y -= (dy / b.height) * view.h; clampView(); apply(svg); }
    } else if (pts.size === 2) {
      const [a, c] = [...pts.values()];
      const d = Math.hypot(a.x - c.x, a.y - c.y);
      if (last) { const m = toSvg((a.x + c.x) / 2, (a.y + c.y) / 2); zoom(svg, last / d, m.x, m.y); }
      last = d;
    }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) last = null; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('pointerleave', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); const m = toSvg(e.clientX, e.clientY); zoom(svg, e.deltaY > 0 ? 1.15 : 0.87, m.x, m.y); }, { passive: false });
}
