// The forest: one big shared place to plant for ever.
// Rules: src/forest/engine.js. Numbers: src/data/forest.js.
// The world is a set of 5 x 5 lands drawn as normal page elements, moved and zoomed with one CSS transform.
import { icon } from '../ui/icons.js';
import { t, L } from '../i18n.js';
import { S } from '../state.js';
import { header } from '../main.js';
import { plantById } from '../data/plants.js';
import { FAMILY, FAMILY_ICON, LAND, BASKET, BOOK, animalById } from '../data/forest.js';
import * as E from '../forest/engine.js';
import { loadForest, saveForest, nextDay, known } from '../forest/store.js';
import { treeImg, treeLive } from '../art/index.js';
import { ANIMAL_ART, rockArt } from '../art/draw.js';
import { esc, openModal, closeModal, modalOpen, ask, toast, confetti } from '../ui/dom.js';

const CW = 60, CH = 52;                       // size of a square before zoom
const LAND_ICON = { meadow: 'sun', river: 'waves', hills: 'mountains', oldwood: 'tree-evergreen' };
export const KIND_ICON = { s: 'arrow-fat-lines-up', t: 'heart' };
let cam = null;                               // remembered position and zoom
let sel = null;                               // selected seed: { p, k }
let cleanup = null;

const plantName = p => plantById[p].short;
const animalName = a => t('fa_' + a);
const familyOf = (p, k) => (k === 't' && FAMILY[p] !== 'air' ? 'twin' : FAMILY[p]);

export async function render(main) {
  cleanup?.();
  sel = null;
  await loadForest();
  const f = S.forest;
  main.className = 'forest';
  main.innerHTML = `${header(t('fo_title'), t('fo_day', f.day))}
    <div class="fstats"><div class="lifebox" id="lifebox"></div><span class="pill" id="honey"></span><button class="pill" id="book">${icon('paw-print')} ${t('fo_book')}</button></div>
    <div class="fworld" id="fw"><div class="fcam" id="fc"><div id="ground"></div><div id="cells"></div><div id="things"></div></div>
      <div class="mapctl"><button class="iconbtn" id="fin" aria-label="${t('map_zoom_in')}">${icon('plus')}</button><button class="iconbtn" id="fout" aria-label="${t('map_zoom_out')}">${icon('minus')}</button><button class="iconbtn" id="fmid" aria-label="${t('fo_center')}">${icon('house')}</button></div>
      <button class="btn y sm collect" id="collect" hidden></button></div>
    <button class="wish" id="wish"></button>
    <div class="tray" id="tray"></div>`;
  const q = id => main.querySelector('#' + id);
  const fw = q('fw'), fc = q('fc');

  // ---------- drawing ----------
  const drawStats = () => {
    const life = E.life(f), goal = E.landGoal(f), open = life >= goal;
    q('lifebox').className = 'lifebox' + (open ? ' ready' : '');
    q('lifebox').innerHTML = `<span>${icon(open ? 'island' : 'leaf')} ${open ? t('fo_life_open') : t('fo_life', life, goal)}</span><div class="bar"><i style="width:${Math.min(100, (100 * life) / goal)}%"></i></div>`;
    q('honey').innerHTML = `${icon('jar', { label: t('fo_honey') })} ${f.honey}`;
    main.querySelector('.top small').textContent = t('fo_day', f.day);
    const gifts = f.homes.filter(h => h.gift).length;
    q('collect').hidden = !gifts || !!sel;
    q('collect').innerHTML = `${icon('gift')} ${t('fo_collect', gifts)}`;
  };
  const box = (x, y, w, h) => `left:${x * CW}px;top:${y * CH}px;width:${w * CW}px;height:${h * CH}px`;
  const drawGround = () => {
    const ready = E.canOpen(f);
    let h = '';
    for (const key of f.lands) {
      const [lx, ly] = key.split(',').map(Number), type = E.landType(key);
      h += `<div class="land ${type}" style="${box(lx * LAND, ly * LAND, LAND, LAND)}"></div>`;
    }
    for (const key of f.lands) {
      const [lx, ly] = key.split(',').map(Number), type = E.landType(key);
      if (type === 'river') h += river(lx, ly);
      if (type === 'hills') for (let x = lx * LAND; x < (lx + 1) * LAND; x++) for (let y = ly * LAND; y < (ly + 1) * LAND; y++) if (E.terrain(x, y) === 'rock') h += `<div class="rock" style="${box(x, y, 1, 1)}">${rockArt()}</div>`;
    }
    for (const key of E.nextLands(f)) {
      const [lx, ly] = key.split(',').map(Number), type = E.landType(key);
      h += `<div class="land cloudy ${ready ? 'ready' : ''}" data-land="${key}" style="${box(lx * LAND, ly * LAND, LAND, LAND)}">${cloudArt}<span class="pill">${icon(ready ? 'island' : LAND_ICON[type])} ${t('fo_land_' + type)}</span></div>`;
    }
    q('ground').innerHTML = h;
  };
  // Trees are redrawn one by one, so pictures never blink.
  const nodes = new Map();
  const drawThings = () => {
    const want = new Map();
    const homeOf = new Map(f.homes.map(h => [h.t, h]));
    for (const tr of f.trees) {
      const s = E.size(tr), h = homeOf.get(tr.id);
      const w = tr.big ? 168 : tr.grown ? 88 : 62;
      const cx = (tr.x + s / 2) * CW, base = (tr.y + s) * CH - (tr.big ? 20 : 12);
      const badge = tr.k !== 'c' ? `<span class="kind ${tr.k}">${icon(KIND_ICON[tr.k])}</span>` : '';
      want.set('t' + tr.id, {
        cls: `tree ${tr.big ? 'big' : ''} ${tr.grown ? '' : 'sprout'}`, id: tr.id, z: (tr.y + s) * 10,
        style: `left:${cx - w / 2}px;top:${base - w * 0.88}px;width:${w}px;height:${w}px`,
        html: treeLive(tr.p, tr.big ? 'ancestral' : tr.grown ? 'florida' : 'broto', tr.id).replace('loading="lazy"', '') + (tr.air ? `<span class="airp">${airArt}</span>` : '') + badge
      });
      if (h) want.set('a' + tr.id + h.a, {
        cls: `critter ${h.gift ? 'gift' : ''}`, id: tr.id, z: (tr.y + s) * 10 + 5,
        style: `left:${cx + w * 0.12}px;top:${base - w * (tr.big ? 0.42 : 0.5)}px;width:${tr.big ? 54 : 44}px;height:${tr.big ? 54 : 44}px`,
        html: `<span class="cface">${ANIMAL_ART[h.a]()}</span>${h.gift ? `<span class="giftb">${icon('gift')}</span>` : ''}`
      });
    }
    for (const s of sel ? [] : E.giantSpots(f)) want.set(`g${s.x},${s.y}`, { cls: 'gspot', giant: `${s.x},${s.y}`, z: 9000, style: `left:${(s.x + 1) * CW - 24}px;top:${(s.y + 1) * CH - 40}px`, html: `<button aria-label="${esc(t('fo_giant_yes'))}">${icon('sparkle')}</button>` });
    for (const [k, n] of nodes) if (!want.has(k)) { n.el.remove(); nodes.delete(k); }
    for (const [k, w] of want) {
      let n = nodes.get(k);
      const sig = w.cls + w.style + w.html;
      if (n?.sig === sig) continue;
      if (!n) { n = { el: document.createElement('div') }; nodes.set(k, n); q('things').appendChild(n.el); if (drawn) n.el.classList.add('pop'); }
      const pop = n.el.classList.contains('pop');
      n.el.className = w.cls + (pop || (drawn && n.sig) ? ' pop' : '');
      n.el.style.cssText = w.style + ';z-index:' + (w.z + 5000);
      n.el.innerHTML = w.html;
      if (w.id != null) n.el.dataset.t = w.id;
      if (w.giant) n.el.dataset.giant = w.giant;
      n.sig = sig;
    }
  };
  let drawn = false;
  const drawCells = () => {
    fw.classList.toggle('picking', !!sel && FAMILY[sel.p] !== 'air');
    const cells = sel ? E.hints(f, sel.p, sel.k) : [];
    q('cells').innerHTML = cells.map(c => `<div class="cell ${c.animals > 0 ? 'good' : ''}" style="${box(c.x, c.y, 1, 1)}">${c.animals > 0 ? icon('paw-print') : ''}</div>`).join('');
    return cells.length;
  };
  const drawWish = () => {
    const el = q('wish');
    if (sel) {
      const fam = familyOf(sel.p, sel.k), any = q('cells').children.length;
      el.innerHTML = `<span class="wa">${icon('hand-tap')}</span><span><b>${esc(plantName(sel.p))}</b> · ${t('fo_fam_' + fam)}${sel.k !== 'c' ? ' · ' + t('fo_kind_' + sel.k) : ''}<br>${any ? t(fam === 'air' ? 'fo_pick_air' : 'fo_pick') + ' ' + t('fo_paw') : t('fo_pick_none')}</span>`;
      return;
    }
    const lands = new Set(f.lands.map(E.landType));
    const next = BOOK.find(a => !f.seen.includes(a) && (!animalById[a].land || lands.has(animalById[a].land))) || BOOK.find(a => !f.seen.includes(a));
    el.innerHTML = next ? `<span class="wa">${ANIMAL_ART[next]()}</span><span><b>${animalName(next)}</b> ${t('fo_wish')} ${t(`fa_${next}_w`)}</span>` : `<span class="wa">${icon('paw-print')}</span><b>${t('fo_wish_done')}</b>`;
  };
  const drawTray = () => {
    const order = ['fruit', 'flower', 'twin', 'air'];
    const seeds = Object.keys(f.bag).map(k => { const [p, kind] = k.split(':'); return { p, k: kind, n: f.bag[k], fam: familyOf(p, kind) }; })
      .sort((a, b) => order.indexOf(a.fam) - order.indexOf(b.fam) || a.p.localeCompare(b.p) || a.k.localeCompare(b.k));
    const keep = q('tray').scrollLeft;
    q('tray').innerHTML = seeds.length ? seeds.map(s => `<button class="seed ${s.fam} ${sel && sel.p === s.p && sel.k === s.k ? 'on' : ''}" data-seed="${s.p}:${s.k}" aria-label="${esc(`${plantName(s.p)}, ${t('fo_fam_' + s.fam)}, ${t('fo_kind_' + s.k)}, ${s.n}`)}"><span class="fam">${icon(FAMILY_ICON[s.fam === 'twin' ? 'fruit' : s.fam])}${s.fam === 'twin' ? icon('flower') : ''}</span><span class="n">${s.n}</span>${treeImg(s.p).replace('loading="lazy"', '')}${s.k !== 'c' ? `<span class="kind ${s.k}">${icon(KIND_ICON[s.k])}</span>` : ''}<b>${esc(plantName(s.p))}</b></button>`).join('') : `<p class="muted center">${t('fo_empty')}</p>`;
    q('tray').scrollLeft = keep;
    main.querySelectorAll('[data-seed]').forEach(b => (b.onclick = () => {
      const [p, k] = b.dataset.seed.split(':');
      sel = sel && sel.p === p && sel.k === k ? null : { p, k };
      draw();
    }));
  };
  const draw = () => { drawGround(); drawCells(); drawThings(); drawStats(); drawWish(); drawTray(); drawn = true; };

  // ---------- what happens after a change ----------
  const after = async (r, say) => {
    if (sel && !f.bag[E.bagKey(sel.p, sel.k)]) sel = null;
    saveForest();
    draw();
    if (r?.first?.length) return welcome(r.first);
    if (r?.came?.length) return toast(t('fo_came', r.came.map(h => animalName(h.a)).join(', ')));
    if (r?.left?.length) return toast(t('fo_left', r.left.map(h => animalName(h.a)).join(', ')));
    if (say) toast(say);
  };
  const welcome = async list => {
    confetti();
    for (const a of list) await ask(`<h2>${t('fo_new_t')}</h2><div class="animal-big">${ANIMAL_ART[a]()}</div><p class="b" style="font-size:22px">${animalName(a)}</p><p>${icon('gift')} ${t('fo_gift')}: ${t(`fa_${a}_g`)}</p>`, [{ t: t('fo_new_ok'), v: 1, cls: 'y' }]);
  };
  const collect = homes => {
    const got = E.collect(f, known(), homes), n = Object.values(got.seeds).reduce((a, b) => a + b, 0);
    after(null, n || got.honey ? t('fo_got', n, got.honey) : t('fo_full'));
  };

  // ---------- taps ----------
  const tap = (cx, cy, target) => {
    const r = fw.getBoundingClientRect();
    const x = Math.floor((cx - r.left - cam.x) / cam.s / CW), y = Math.floor((cy - r.top - cam.y) / cam.s / CH);
    if (sel) {
      // an air plant goes on a tree: tapping anywhere on the tree's picture works too
      if (FAMILY[sel.p] === 'air' && !E.treeAt(f, x, y)) { const el = target.closest?.('[data-t]'), tr = el && f.trees.find(o => o.id === +el.dataset.t); if (tr) return put(tr.x, tr.y); }
      return put(x, y);
    }
    const g = target.closest?.('[data-giant]');
    if (g) return giant(...g.dataset.giant.split(',').map(Number));
    const an = target.closest?.('.critter'), home = an && f.homes.find(h => h.t === +an.dataset.t);
    if (home?.gift) return collect([home]);
    if (home) return treeSheet(f.trees.find(o => o.id === home.t));
    const el = target.closest?.('[data-t]');
    const tr = E.treeAt(f, x, y) || (el && f.trees.find(o => o.id === +el.dataset.t));
    if (tr) return treeSheet(tr);
    const land = E.landOf(x, y);
    if (E.nextLands(f).includes(land)) return landSheet(land);
    if (E.isOpen(f, x, y)) { const ter = E.terrain(x, y); if (ter !== 'soil') toast(t('fo_' + ter)); }
  };
  const put = (x, y) => {
    const r = E.plant(f, sel.p, sel.k, x, y);
    if (!r) return toast(t('fo_bad'));
    after(r);
  };
  const giant = async (x, y) => {
    const s = E.giantSpots(f).find(o => o.x === x && o.y === y); if (!s) return;
    const n = f.homes.filter(h => s.ids.includes(h.t)).length;
    if (!(await ask(`<h2>${t('fo_giant_t')}</h2><div class="sheetart">${treeImg(s.p, 'ancestral')}</div><p>${esc(t('fo_giant_p', plantName(s.p)))}</p>${n ? `<p>${icon('warning')} ${t('fo_giant_warn', n)}</p>` : ''}`, [{ t: t('fo_giant_yes'), v: 1, cls: 'y' }, { t: t('not_now'), v: 0 }]))) return;
    const r = E.makeGiant(f, x, y); if (r) { confetti(); after(r); }
  };
  const treeSheet = async tr => {
    const home = f.homes.find(h => h.t === tr.id), fam = familyOf(tr.p, tr.k), nm = tr.big ? t('fo_giant', plantName(tr.p)) : plantName(tr.p);
    const btns = [];
    if (!tr.grown && f.honey) btns.push({ t: `${icon('jar')} ${t('fo_use_honey', f.honey)}`, v: 'honey', cls: 'y' });
    btns.push({ t: `${icon('shovel')} ${t('fo_dig')}`, v: 'dig' }, { t: t('close'), v: null });
    const v = await ask(`<h2>${esc(nm)}</h2><div class="sheetart">${treeImg(tr.p, tr.big ? 'ancestral' : tr.grown ? 'florida' : 'broto')}</div>
      <p class="b">${icon(fam === 'twin' ? 'cherries' : FAMILY_ICON[fam])}${fam === 'twin' ? icon('flower') : ''} ${t('fo_fam_' + fam)}${tr.air ? ' + ' + esc(plantName(tr.air)) : ''}</p>
      <p>${!tr.grown ? t('fo_sprout') : home ? `${icon('paw-print')} ${t('fo_lives', animalName(home.a))}. ${t('fo_gift')}: ${t(`fa_${home.a}_g`)}` : t('fo_nobody')}</p>
      <p class="muted">${icon('shovel')} ${t('fo_dig_p')}${tr.air ? ' ' + t('fo_dig_air_p') : ''}</p>`, btns);
    if (v === 'honey') after(E.useHoney(f, tr.id));
    if (v === 'dig') after(E.digUp(f, tr.id), t('fo_dug'));
  };
  const landSheet = async key => {
    const type = E.landType(key), ok = E.canOpen(f);
    const v = await ask(`<h2>${icon(LAND_ICON[type])} ${t('fo_land_' + type)}</h2><p>${t(`fo_land_${type}_p`)}</p><p class="muted">${ok ? t('fo_land_q') : t('fo_land_need', E.life(f), E.landGoal(f))}</p>`,
      ok ? [{ t: t('fo_land_open'), v: 1, cls: 'y' }, { t: t('not_now'), v: 0 }] : [{ t: t('close'), v: 0 }]);
    if (!v) return;
    const r = E.openLand(f, key); if (!r) return;
    confetti(); after(r);
    const [lx, ly] = key.split(',').map(Number); lookAt((lx + 0.5) * LAND, (ly + 0.5) * LAND);
  };
  const bookSheet = () => {
    const count = a => f.homes.filter(h => h.a === a).length;
    openModal(`<h2>${t('fo_book_t')}</h2><p class="muted">${t('fo_book_p')}</p><div class="abook">${BOOK.map(a => `<div class="abrow ${f.seen.includes(a) ? '' : 'new'}"><span class="an">${ANIMAL_ART[a]()}</span><div><b>${animalName(a)}</b>${count(a) ? ` <span class="muted">${t('fo_here', count(a))}</span>` : ''}<p>${cap(t(`fa_${a}_w`))}</p><p class="g">${icon('gift')} ${t(`fa_${a}_g`)}</p></div></div>`).join('')}</div><div class="btns"><button class="btn" id="cl">${t('close')}</button></div>`, { onClose: () => {} });
    document.getElementById('cl').onclick = closeModal;
    document.getElementById('mbox').scrollTop = 0;
  };

  // ---------- camera: drag, pinch, wheel ----------
  const apply = () => { fc.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.s})`; fc.style.setProperty('--k', Math.min(2.2, 1 / cam.s)); };
  const bounds = () => {
    const ks = f.lands.map(k => k.split(',').map(Number)), xs = ks.map(k => k[0]), ys = ks.map(k => k[1]);
    return { x0: Math.min(...xs) * LAND * CW, x1: (Math.max(...xs) + 1) * LAND * CW, y0: Math.min(...ys) * LAND * CH, y1: (Math.max(...ys) + 1) * LAND * CH };
  };
  const clamp = () => {
    const W = fw.clientWidth, H = fw.clientHeight, b = bounds();
    cam.s = Math.max(0.3, Math.min(2.2, cam.s));
    cam.x = Math.min(W * 0.7 - b.x0 * cam.s, Math.max(W * 0.3 - b.x1 * cam.s, cam.x));
    cam.y = Math.min(H * 0.7 - b.y0 * cam.s, Math.max(H * 0.3 - b.y1 * cam.s, cam.y));
    apply();
  };
  const lookAt = (x, y, s = cam.s) => { cam.s = s; cam.x = fw.clientWidth / 2 - x * CW * s; cam.y = fw.clientHeight / 2 - y * CH * s; clamp(); };
  const zoomAt = (k, px = fw.clientWidth / 2, py = fw.clientHeight / 2) => { const s = Math.max(0.3, Math.min(2.2, cam.s * k)), r = s / cam.s; cam.x = px - (px - cam.x) * r; cam.y = py - (py - cam.y) * r; cam.s = s; clamp(); };
  // the first land in the middle, clear of the zoom buttons on the right
  const middle = () => {
    lookAt(LAND / 2, LAND / 2 - 0.3, Math.min(1.3, (fw.clientWidth - 76) / (LAND * CW), fw.clientHeight / (LAND * CH * 1.12)));
    cam.x -= Math.max(0, 30 - (fw.clientWidth - 76 - LAND * CW * cam.s) / 2); clamp();
  };

  const pts = new Map(); let moved = 0, startTarget = null, dist = 0;
  fw.addEventListener('pointerdown', e => {
    if (e.target.closest('.mapctl,.collect')) return;
    if (!pts.size) { moved = 0; startTarget = e.target; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { fw.setPointerCapture(e.pointerId); } catch { /* old browser */ }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; dist = Math.hypot(a.x - b.x, a.y - b.y); moved = 99; }
  });
  fw.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = fw.getBoundingClientRect();
      cam.x += dx / 2; cam.y += dy / 2;
      if (dist) zoomAt(d / dist, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      dist = d;
    } else if (moved > 8) { cam.x += dx; cam.y += dy; clamp(); }
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (e.type === 'pointerup' && !pts.size && moved <= 8 && !modalOpen()) tap(e.clientX, e.clientY, startTarget); };
  fw.addEventListener('pointerup', up); fw.addEventListener('pointercancel', up);
  fw.addEventListener('wheel', e => { e.preventDefault(); const r = fw.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.12 : 0.89, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  q('fin').onclick = () => zoomAt(1.3); q('fout').onclick = () => zoomAt(0.77); q('fmid').onclick = middle;
  q('collect').onclick = () => collect(f.homes);
  q('book').onclick = bookSheet;
  q('wish').onclick = () => (sel ? ((sel = null), draw()) : bookSheet());

  // ---------- days ----------
  const morning = () => { const r = nextDay(); after(r, t('fo_morning', r.grew, f.homes.filter(h => h.gift).length)); };
  document.addEventListener('forest-next-day', morning);
  cleanup = () => { document.removeEventListener('forest-next-day', morning); cleanup = null; };

  draw();
  cam ? clamp() : ((cam = { x: 0, y: 0, s: 1 }), middle());
  if (f.date !== E.dateKey()) morning();
  return () => cleanup?.();
}

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// The river is one smooth line through its squares, so it joins up from land to land.
function river(lx, ly) {
  const pts = [];
  for (let y = ly * LAND - 1; y <= (ly + 1) * LAND; y++) pts.push([(E.riverX(y) - lx * LAND + 0.5) * CW, (y - ly * LAND + 0.5) * CH]);
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], m = (a[1] + b[1]) / 2; d += ` C${a[0]},${m} ${b[0]},${m} ${b}`; }
  const w = LAND * CW, h = LAND * CH;
  return `<svg class="river" style="left:${lx * LAND * CW}px;top:${ly * LAND * CH}px" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}" fill="none" stroke="#2b2b2b" stroke-width="50"/><path d="${d}" fill="none" stroke="#8fd3ff" stroke-width="45"/><path d="${d}" fill="none" stroke="#c9ebff" stroke-width="4" stroke-dasharray="16 26" stroke-linecap="round"/></svg>`;
}
const cloudArt = `<svg class="cl" viewBox="0 0 300 200" aria-hidden="true"><path d="M60 170 a44 44 0 0 1 -6 -86 a56 56 0 0 1 100 -34 a50 50 0 0 1 84 34 a43 43 0 0 1 2 86 Z" fill="#fff" stroke="#2b2b2b" stroke-width="4"/></svg>`;
const airArt = `<svg viewBox="0 0 60 60" aria-hidden="true">${[-60, -35, 35, 60].map(a => `<path d="M30 52 Q${30 + a * 0.3} 34 ${30 + a * 0.42} 26" fill="none" stroke="#2b2b2b" stroke-width="8" stroke-linecap="round"/><path d="M30 52 Q${30 + a * 0.3} 34 ${30 + a * 0.42} 26" fill="none" stroke="#a9cdb4" stroke-width="5" stroke-linecap="round"/>`).join('')}<path d="M30 52 L21 28 L30 6 L39 28Z" fill="#ff5d9e" stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
