// The forest: one big shared place to plant for ever.
// Rules: src/forest/engine.js. Numbers: src/data/forest.js.
// The world is made of hexagon tiles (src/art/tiles.js), moved and zoomed with one CSS transform.
import { icon } from '../ui/icons.js';
import { t, L } from '../i18n.js';
import { S } from '../state.js';
import { plantById } from '../data/plants.js';
import * as D from '../data/forest.js';
import { FAMILY, FAMILY_ICON, BOOK, animalById } from '../data/forest.js';
import * as E from '../forest/engine.js';
import { loadForest, act, newSeed, askDay, isMorning, wakeUp, skipDay, look, isShared, partnersNews } from '../forest/store.js';
import { treeImg, treeLive } from '../art/index.js';
import { ANIMALS_ART, RIPPLE, SPOT, CURUPIRA } from '../art/animals.js';
import { TW, TH, tilePos, tileAt, groundArt, cellArt, decorArt } from '../art/tiles.js';
import { esc, openModal, closeModal, modalOpen, ask, toast, confetti } from '../ui/dom.js';
import { weekBox, bindWeek } from './week.js';

const CALM = 150;                             // with more trees than this they stand still, so phones stay cool
const LAND_ICON = { meadow: 'sun', river: 'waves', hills: 'mountains', lake: 'drop', oldwood: 'tree-evergreen', coast: 'umbrella-simple' };
export const KIND_ICON = { s: 'arrow-fat-lines-up', t: 'heart', a: 'crown-simple' };
let cam = null;                               // remembered position and zoom
let sel = null;                               // selected seed { p, k } or decoration { decor }
let cleanup = null;

const plantName = p => plantById[p].short;
const animalName = a => t('fa_' + a);
const familyOf = (p, k) => ((k === 't' || k === 'a') && FAMILY[p] !== 'air' ? 'twin' : FAMILY[p]);
export const giftText = a => { const [k, n] = Object.entries(animalById[a].gift)[0]; return t('fo_g_' + k, n); };
const treeName = tr => (tr.k === 'a' ? t('fo_anc', plantName(tr.p)) : tr.big ? t('fo_giant', plantName(tr.p)) : plantName(tr.p));
const monthsText = list => { const m = t('months'); return `${m[list[0] - 1]}–${m[list.at(-1) - 1]}`; };

export async function render(main) {
  cleanup?.();
  sel = null;
  await loadForest();
  if (!main.isConnected) return;   // the screen was opened again while loading
  const f = S.forest;
  main.className = 'forest';
  main.innerHTML = `<h1 class="sr">${t('fo_title')}</h1>
    <div class="fworld" id="fw"><div class="fcam" id="fc"><div id="ground"></div><div id="cells"></div><div id="things"></div></div>
      <div class="fstats"><div class="lifebox" id="lifebox"></div><span class="pill" id="honey"></span><button class="pill" id="book">${icon('paw-print')} ${t('fo_book')}</button></div>
      <div class="mapctl"><button class="iconbtn" id="fin" aria-label="${t('map_zoom_in')}">${icon('plus')}</button><button class="iconbtn" id="fout" aria-label="${t('map_zoom_out')}">${icon('minus')}</button><button class="iconbtn" id="fmid" aria-label="${t('fo_center')}">${icon('house')}</button></div>
      <button class="btn y sm collect" id="collect" hidden></button></div>
    <div class="wishrow"><button class="wish" id="wish"></button><button class="btn sm" id="swap" hidden>${icon('swap')} ${t('fo_swap')}</button></div>
    <div class="tray" id="tray"></div>`;
  const q = id => main.querySelector('#' + id);
  const fw = q('fw'), fc = q('fc');

  // ---------- drawing ----------
  const drawStats = () => {
    const life = E.life(f), goal = E.landGoal(f), open = life >= goal;
    q('lifebox').className = 'lifebox' + (open ? ' ready' : '');
    q('lifebox').innerHTML = `<span>${icon(open ? 'island' : 'leaf')} ${open ? t('fo_life_open') : t('fo_life', life, goal)}</span><div class="bar"><i style="width:${Math.min(100, (100 * life) / goal)}%"></i></div>`;
    q('honey').innerHTML = `${icon('jar', { label: t('fo_honey') })} ${f.honey}`;
    const gifts = E.offers(f).length, take = Math.min(gifts, f.picks), full = !gifts && f.homes.some(h => h.gift);
    q('collect').hidden = !(gifts || full) || !!sel;
    q('collect').innerHTML = full ? `${icon('basket')} ${t('fo_full_b')}` : `${icon('gift')} ${gifts > take ? t('fo_choose', take, gifts) : t('fo_collect', gifts)}`;
  };
  let groundSig = '';
  const drawGround = () => {
    const ready = E.canOpen(f), sig = f.lands.join() + ':' + ready;
    if (sig === groundSig) return;
    groundSig = sig;
    const next = E.nextLands(f);
    q('ground').innerHTML = groundArt(f.lands, next, ready) + next.map(key => {
      const [px, py] = tilePos(...E.landCentre(key)), type = E.landType(key);
      return `<div class="landtag ${ready ? 'ready' : ''}" style="left:${px}px;top:${py}px">${icon(LAND_ICON[type], { label: t('fo_land_' + type) })}</div>`;
    }).join('');
  };
  // The water tile an animal swims in, next to its tree. The one closest to the viewer, so no tree hides it.
  const waterBy = tr => E.cellsOf(tr).flatMap(([x, y]) => E.DIRS.map(([a, b]) => [x + a, y + b])).filter(([x, y]) => E.isOpen(f, x, y) && ['flog', 'sea', 'water'].includes(E.terrain(x, y))).map(c => tilePos(...c)).sort((p, r) => r[1] - p[1])[0];
  // Trees are redrawn one by one, so pictures never blink.
  const nodes = new Map();
  const drawThings = () => {
    const want = new Map();
    const calm = f.trees.length > CALM, homeOf = new Map(f.homes.map(h => [h.t, h]));
    for (const tr of f.trees) {
      const h = homeOf.get(tr.id), at = E.cellsOf(tr).map(c => tilePos(...c)), w = tr.big ? 150 : tr.grown ? 78 : 54;
      const cx = at.reduce((a, p) => a + p[0], 0) / at.length, low = Math.max(...at.map(p => p[1])), base = low + (tr.big ? 8 : 12);
      const badge = tr.k !== 'c' ? `<span class="kind ${tr.k}">${icon(KIND_ICON[tr.k])}</span>` : '';
      const badge2 = !h ? '' : h.gift ? `<span class="giftb">${icon('gift')}</span>` : E.isHome(h) ? '' : `<span class="giftb nights">${icon('moon')}${E.nightsLeft(h)}</span>`;
      const spot = h && SPOT[h.a], wet = spot === 'water' && waterBy(tr), beat = `--d:${-((tr.id * 1.3) % 7)}s`, cls = h && `critter toyc at-${wet || spot !== 'water' ? spot : 'side'} ${E.isHome(h) ? '' : 'trying'}`;
      const animal = spot === 'top' || spot === 'trunk' ? { spot, html: `<span class="${cls}" data-t="${tr.id}" style="${beat}"><span class="cpic">${ANIMALS_ART[h.a]}</span>${badge2}</span>` } : null;
      want.set('t' + tr.id, {
        cls: `tree ${tr.big ? 'big' : ''} ${tr.grown ? '' : 'sprout'}`, id: tr.id, z: Math.round(low),
        style: `left:${cx - w / 2}px;top:${base - w * 0.88}px;width:${w}px;height:${w}px`,
        html: treeLive(E.hasAnts(f, tr) && !tr.big ? 'embauba-ants' : tr.p, tr.big ? 'ancestral' : tr.grown ? 'florida' : 'broto', tr.id, { animal, still: calm }).replace('loading="lazy"', '') + (tr.air ? `<span class="airp">${airArt}</span>` : '') + badge
      });
      if (spot && !animal) {
        const [x, y, z, s] = wet ? [wet[0], wet[1] + 4, wet[1] + 1, 50] : [cx + w * 0.34, base + 4, low + 5, tr.big ? 60 : 40];
        want.set('a' + tr.id + h.a, { cls, id: tr.id, z: Math.round(z), style: `left:${x - s / 2}px;top:${y - s}px;width:${s}px;height:${s}px;${beat}`, html: `<span class="cpic">${ANIMALS_ART[h.a]}</span>${wet ? RIPPLE : ''}${badge2}` });
      } else if (h && !animal) want.set('a' + tr.id + h.a, {
        cls: `critter ${h.gift ? 'gift' : ''} ${E.isHome(h) ? '' : 'trying'}`, id: tr.id, z: Math.round(low) + 5,
        style: `left:${cx + w * 0.12}px;top:${base - w * (tr.big ? 0.42 : 0.5)}px;width:${tr.big ? 54 : 44}px;height:${tr.big ? 54 : 44}px`,
        html: `<span class="cface">${ANIMALS_ART[h.a]}</span>${badge2}`
      });
      if (f.guest?.t === tr.id) want.set('v' + tr.id, {
        cls: 'critter guest', id: tr.id, z: Math.round(low) + 6,
        style: `left:${cx - w * 0.12 - 44}px;top:${base - w * (tr.big ? 0.42 : 0.5)}px;width:44px;height:44px`, html: `<span class="cface">${ANIMALS_ART[f.guest.id]}</span>`
      });
    }
    for (const o of f.decor) { const [px, py] = tilePos(o.x, o.y); want.set(`d${o.x},${o.y}`, { cls: 'decor', z: Math.round(py), style: `left:${px - 30}px;top:${py - 40}px;width:60px;height:60px`, html: decorArt(o.id) }); }
    for (const s of sel ? [] : E.giantSpots(f)) {
      const at = E.cellsOf({ ...s, big: true }).map(c => tilePos(...c)), mid = i => at.reduce((a, p) => a + p[i], 0) / 3;
      want.set(`g${s.x},${s.y},${s.tri}`, { cls: 'gspot', giant: `${s.x},${s.y},${s.tri}`, z: 90000, style: `left:${mid(0) - 24}px;top:${mid(1) + 14}px`, html: `<button aria-label="${esc(t('fo_giant_yes'))}">${icon('sparkle')}</button>` });
    }
    for (const [k, n] of nodes) if (!want.has(k)) { n.el.remove(); nodes.delete(k); }
    for (const [k, w] of want) {
      let n = nodes.get(k);
      const sig = w.cls + w.style + w.html;
      if (n?.sig === sig) continue;
      if (!n) { n = { el: document.createElement('div') }; nodes.set(k, n); q('things').appendChild(n.el); if (drawn) n.el.classList.add('pop'); }
      const pop = n.el.classList.contains('pop');
      n.el.className = w.cls + (pop || (drawn && n.sig) ? ' pop' : '');
      n.el.style.cssText = w.style + ';z-index:' + (w.z + 50000);
      n.el.innerHTML = w.html;
      if (w.id != null) n.el.dataset.t = w.id;
      if (w.giant) n.el.dataset.giant = w.giant;
      n.sig = sig;
    }
  };
  let drawn = false;
  const drawCells = () => {
    fw.classList.toggle('picking', !!sel && FAMILY[sel.p] !== 'air');
    const cells = sel?.decor ? f.lands.flatMap(E.landCells).filter(([x, y]) => E.canDecorate(f, x, y)).map(([x, y]) => ({ x, y, animals: 0 })) : sel ? E.hints(f, sel.p, sel.k) : [];
    q('cells').innerHTML = cells.length ? `<svg class="tiles" width="1" height="1" aria-hidden="true">${cells.map(c => cellArt(c.x, c.y, c.animals > 0)).join('')}</svg>` + cells.filter(c => c.animals > 0).map(c => { const [px, py] = tilePos(c.x, c.y); return `<span class="paw" style="left:${px}px;top:${py}px">${icon('paw-print')}</span>`; }).join('') : '';
    return cells.length;
  };
  const drawWish = () => {
    const el = q('wish'), say = (art, html) => { el.innerHTML = `<span class="wa">${art}</span><span class="grow">${html}</span>`; };
    q('swap').hidden = !sel || sel.decor || sel.k === 'a' || f.bag[E.bagKey(sel.p, sel.k)] < D.SWAP;
    if (sel?.decor) return say(icon('hand-tap'), `<b>${t('de_' + sel.decor)}</b><br>${t('de_put')}`);
    if (sel) {
      const fam = familyOf(sel.p, sel.k), any = q('cells').children.length;
      return say(icon('hand-tap'), `<b>${esc(plantName(sel.p))}</b> · ${t('fo_fam_' + fam)}${sel.k !== 'c' ? ' · ' + t('fo_kind_' + sel.k) : ''}<br>${any ? (fam === 'air' ? t('fo_pick_air') + ' ' : sel.k === 'a' ? t('fo_pick_anc') + ' ' : f.trees.length < 3 ? t('fo_pick') + ' ' : '') + t('fo_paw') : t('fo_pick_none')}`);
    }
    if (E.weekReady(f)) return say(CURUPIRA, `<b>${t('wi_ready')}</b>`);
    const open = E.openAnimals(f), lands = new Set(f.lands.map(E.landType)), left = BOOK.filter(a => open.has(a) && !f.seen.includes(a)), trying = f.homes.filter(h => left.includes(h.a)).sort((a, b) => E.nightsLeft(a) - E.nightsLeft(b))[0];
    const free = left.filter(a => !f.homes.some(h => h.a === a)), next = free.find(a => !animalById[a].land || lands.has(animalById[a].land)) || free[0];
    if (next) return say(ANIMALS_ART[next], `<b>${animalName(next)}</b> ${t('fo_wish')} ${t(`fa_${next}_w`)}`);
    if (trying) return say(ANIMALS_ART[trying.a], `<b>${animalName(trying.a)}</b> ${t('fo_wish_stay', E.nightsLeft(trying))}`);
    const n = E.nextChapter(f);
    say(icon('paw-print'), n ? `<b>${t('fo_wish_done')}</b><br>${t('fo_next_t')}: ${t('fo_next', n.trees, n.days, n.by)}` : `<b>${t('fo_wish_all')}</b>`);
  };
  const drawTray = () => {
    const order = ['fruit', 'flower', 'twin', 'air'], decor = Object.keys(f.box);
    const seeds = Object.keys(f.bag).map(k => { const [p, kind] = k.split(':'); return { p, k: kind, n: f.bag[k], fam: familyOf(p, kind) }; })
      .sort((a, b) => order.indexOf(a.fam) - order.indexOf(b.fam) || a.p.localeCompare(b.p) || a.k.localeCompare(b.k));
    const keep = q('tray').scrollLeft;
    const extra = decor.map(id => `<button class="seed deco ${sel?.decor === id ? 'on' : ''}" data-decor="${id}" aria-label="${esc(t('de_' + id))}, ${f.box[id]}"><span class="n">${f.box[id]}</span>${decorArt(id)}<b>${t('de_' + id)}</b></button>`).join('')
      + (f.points || f.decor.length || decor.length ? `<button class="seed deco shop" id="shop">${decorArt('lantern')}<b>${t('de_open')}</b></button>` : '');
    q('tray').innerHTML = (seeds.length ? seeds.map(s => `<button class="seed ${s.fam} ${sel && sel.p === s.p && sel.k === s.k ? 'on' : ''}" data-seed="${s.p}:${s.k}" aria-label="${esc(`${plantName(s.p)}, ${t('fo_fam_' + s.fam)}, ${t('fo_kind_' + s.k)}, ${s.n}`)}"><span class="fam">${icon(FAMILY_ICON[s.fam === 'twin' ? 'fruit' : s.fam])}${s.fam === 'twin' ? icon('flower') : ''}</span><span class="n">${s.n}</span>${treeImg(s.p).replace('loading="lazy"', '')}${s.k !== 'c' ? `<span class="kind ${s.k}">${icon(KIND_ICON[s.k])}</span>` : ''}<b>${esc(plantName(s.p))}</b></button>`).join('') : `<p class="muted center">${t('fo_empty')}</p>`) + extra;
    q('tray').scrollLeft = keep;
    main.querySelectorAll('[data-seed]').forEach(b => (b.onclick = () => {
      const [p, k] = b.dataset.seed.split(':');
      sel = sel && sel.p === p && sel.k === k ? null : { p, k };
      draw();
    }));
    main.querySelectorAll('[data-decor]').forEach(b => (b.onclick = () => { sel = sel?.decor === b.dataset.decor ? null : { decor: b.dataset.decor }; draw(); }));
    const shop = q('shop'); if (shop) shop.onclick = shopSheet;
  };
  const draw = () => { if (sel && !(sel.decor ? f.box[sel.decor] : f.bag[E.bagKey(sel.p, sel.k)])) sel = null; drawGround(); drawCells(); drawThings(); drawStats(); drawWish(); drawTray(); drawn = true; };

  // ---------- what happens after a change ----------
  const after = async (r, say) => {
    draw();
    if (r?.letter || r?.chapters?.length || r?.week || r?.hint) await letter(r);
    if (r?.guest) await guestSheet(r.guest);
    if (r?.first?.length) return welcome(r.first);
    if (r?.came?.length) return toast(t('fo_came', r.came.map(h => animalName(h.a)).join(', ')));
    if (r?.left?.length) return toast(t('fo_left', r.left.map(h => animalName(h.a)).join(', ')));
    if (say) toast(say);
  };
  const welcome = async list => {
    confetti();
    for (const a of list) await ask(`<h2>${t('fo_new_t')}</h2><div class="animal-big">${ANIMALS_ART[a]}</div><p class="b" style="font-size:22px">${animalName(a)}</p><p>${icon('gift')} ${t('fo_gift')}: ${giftText(a)}</p>`, [{ t: t('fo_new_ok'), v: 1, cls: 'y' }]);
  };
  const guestSheet = async a => {
    confetti();
    await ask(`<h2>${t('fo_guest_t')}</h2><div class="animal-big">${ANIMALS_ART[a]}</div><p class="b" style="font-size:22px">${animalName(a)}</p><p>${t('fo_guest_p', D.GUEST_HONEY)}</p>`, [{ t: t('fo_new_ok'), v: 1, cls: 'y' }]);
  };
  // One letter for everything the Curupira has to say this morning.
  const letter = r => {
    const l = r.letter, seeds = l?.away ? l.seeds.map(p => [p, 'c', 1]) : l ? [[l.p, l.k, l.n]] : [];
    const names = r.chapters.flatMap(c => D.CHAPTERS[c].animals), w = r.week, full = Object.values(seeds.reduce((o, [p, k, n]) => { (o[p + k] ||= [p, k, 0])[2] += n; return o; }, {}));
    return ask(`<div class="letterhead"><span>${CURUPIRA}</span><h2>${t('le_t')}</h2></div>
      ${l ? `<p>${t(l.away ? 'le_away' : 'le_' + l.day)}</p><div class="lseeds">${full.map(([p, k, n]) => `<span>${treeImg(p)}<b>${n} ${esc(plantName(p))}</b>${k !== 'c' ? `<small>${t('fo_kind_' + k)}</small>` : ''}</span>`).join('')}</div>` : ''}
      ${names.length ? `<p>${t('le_chapter', names.map(animalName).join(', '))}</p><div class="lseeds">${names.map(a => `<span class="an">${ANIMALS_ART[a]}</span>`).join('')}</div>` : ''}
      ${r.hint ? `<p>${t('le_rare')}</p>` : ''}
      ${w?.reward ? `<p>${t('le_week_done')} <b>${esc(t('wi_reward', w.reward.honey, plantName(w.reward.p)))}</b></p>` : ''}
      ${w ? `<p>${t('le_week')}: <b>${t('wi_' + f.week.id)}</b></p>` : ''}`, [{ t: t('le_ok'), v: 1, cls: 'y' }]);
  };
  const spot = tr => E.cellsOf(tr)[0];   // one tile of the tree
  const collect = homes => {
    const got = act('collect', homes.map(h => [h.a, f.trees.find(o => o.id === h.t)]).filter(g => g[1]).map(([a, tr]) => [a, ...spot(tr)]), newSeed()); if (!got) return draw();
    const n = Object.values(got.seeds).reduce((a, b) => a + b, 0);
    after(null, n || got.honey ? t('fo_got', n, got.honey) : t('fo_full'));
  };
  // More gifts than you can take: the best ones are already chosen, and you may change them.
  const giftSheet = () => {
    const all = E.offers(f); if (!all.length) return toast(t('fo_full')); if (all.length <= f.picks) return collect(all);
    const on = new Set(E.bestGifts(f));
    const show = () => {
      openModal(`<h2>${t('fo_choose_t', f.picks)}</h2><p>${t('fo_choose_p')}</p><div class="giftgrid">${all.map((h, i) => `<button class="giftpick ${on.has(h) ? 'on' : ''}" data-g="${i}" aria-pressed="${on.has(h)}"><span class="an">${ANIMALS_ART[h.a]}</span><b>${animalName(h.a)}</b><small>${giftText(h.a)}</small>${icon(on.has(h) ? 'check-circle' : 'circle')}</button>`).join('')}</div>
        <div class="btns sticky"><button class="btn y" id="take" ${on.size ? '' : 'disabled'}>${t('fo_choose_n', on.size, f.picks)}</button></div>`, { onClose: () => {} });
      const box = document.getElementById('mbox');
      box.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => { const h = all[+b.dataset.g], y = box.scrollTop; if (on.has(h)) on.delete(h); else { if (on.size >= f.picks) on.delete([...on][0]); on.add(h); } show(); box.scrollTop = y; }));
      box.querySelector('#take').onclick = () => { closeModal(); collect([...on]); };
    };
    show();
  };
  const swapSheet = async () => {
    const { p, k } = sel, to = E.swapTo(f, p);
    openModal(`<h2>${esc(t('fo_swap_t', plantName(p)))}</h2><p>${t('fo_swap_p')}</p><div class="grid3 walkgrid"><button class="tile" data-to="honey"><div class="art">${icon('jar')}</div><b>${t('fo_swap_honey', D.SWAP_HONEY)}</b></button>${to.map(o => `<button class="tile" data-to="${o}"><div class="art">${treeImg(o)}</div><b>${esc(plantName(o))}</b></button>`).join('')}</div><div class="btns"><button class="btn" id="cl">${t('cancel')}</button></div>`, { onClose: () => {} });
    document.getElementById('cl').onclick = closeModal;
    document.querySelectorAll('[data-to]').forEach(b => (b.onclick = () => { closeModal(); if (act('swap', p, k, b.dataset.to)) after(null, t('fo_swapped')); }));
  };
  const shopSheet = () => {
    openModal(`<h2>${t('de_t')}</h2><p>${t('de_p')}</p><p class="b">${icon('airplane-tilt')} ${t('de_points', f.points)}</p><div class="grid3 walkgrid">${D.DECOR.map(o => `<button class="tile" data-buy="${o.id}" ${f.points < o.cost ? 'disabled' : ''}><div class="art">${decorArt(o.id)}</div><b>${t('de_' + o.id)}</b><small>${t('de_buy', o.cost)}</small></button>`).join('')}</div><div class="btns"><button class="btn" id="cl">${t('close')}</button></div>`, { onClose: () => {} });
    document.getElementById('cl').onclick = closeModal;
    document.querySelectorAll('[data-buy]').forEach(b => (b.onclick = () => { if (!act('buyDecor', b.dataset.buy)) return; closeModal(); sel = { decor: b.dataset.buy }; after(null, t('de_bought')); }));
  };

  // ---------- taps ----------
  const tap = (cx, cy, target) => {
    const r = fw.getBoundingClientRect();
    const [x, y] = tileAt((cx - r.left - cam.x) / cam.s, (cy - r.top - cam.y) / cam.s);
    if (sel?.decor) { if (!act('putDecor', sel.decor, x, y)) return toast(t('fo_bad')); return after(); }
    if (sel) {
      // an air plant goes on a tree: tapping anywhere on the tree's picture works too
      if (FAMILY[sel.p] === 'air' && !E.treeAt(f, x, y)) { const el = target.closest?.('[data-t]'), tr = el && f.trees.find(o => o.id === +el.dataset.t); if (tr) return put(...spot(tr)); }
      return put(x, y);
    }
    const g = target.closest?.('[data-giant]');
    if (g) return giant(...g.dataset.giant.split(',').map(Number));
    const an = target.closest?.('.critter'), home = an && f.homes.find(h => h.t === +an.dataset.t);
    if (home?.gift) return E.offers(f).length > f.picks || E.seedCount(f) >= D.BASKET ? giftSheet() : collect([home]);
    if (an) return treeSheet(f.trees.find(o => o.id === +an.dataset.t));
    const el = target.closest?.('[data-t]');
    const tr = E.treeAt(f, x, y) || (el && f.trees.find(o => o.id === +el.dataset.t));
    if (tr) return treeSheet(tr);
    const land = E.landOf(x, y);
    if (E.nextLands(f).includes(land)) return landSheet(land);
    if (act('takeDecor', x, y)) return after(null, t('de_back'));
    if (E.isOpen(f, x, y)) { const ter = E.terrain(x, y); if (ter !== 'soil') toast(t('fo_' + ter)); }
  };
  const put = (x, y) => {
    const r = act('plant', sel.p, sel.k, x, y);
    if (!r) return toast(t('fo_bad'));
    after(r);
  };
  const giant = async (x, y, tri) => {
    const s = E.giantSpots(f).find(o => o.x === x && o.y === y && o.tri === tri); if (!s) return;
    const n = f.homes.filter(h => s.ids.includes(h.t)).length;
    if (!(await ask(`<h2>${t('fo_giant_t')}</h2><div class="sheetart">${treeImg(s.p, 'ancestral')}</div><p>${esc(t('fo_giant_p', plantName(s.p)))}</p>${n ? `<p>${icon('warning')} ${t('fo_giant_warn', n)}</p>` : ''}`, [{ t: t('fo_giant_yes'), v: 1, cls: 'y' }, { t: t('not_now'), v: 0 }]))) return;
    const r = act('makeGiant', x, y, tri); if (r) { confetti(); after(r); }
  };
  const treeSheet = async tr => {
    const home = f.homes.find(h => h.t === tr.id), fam = familyOf(tr.p, tr.k), nm = treeName(tr), guest = f.guest?.t === tr.id ? f.guest.id : null, ants = tr.p === 'embauba' && tr.grown ? D.ANTS_DAYS - (f.day - (tr.d ?? -99)) : null;
    const btns = [];
    if (!tr.grown && f.honey) btns.push({ t: `${icon('jar')} ${t('fo_use_honey', f.honey)}`, v: 'honey', cls: 'y' });
    if (home && !E.isHome(home) && E.canHurry(f, home)) btns.push({ t: `${icon('jar')} ${t('fo_hurry', D.HURRY)}`, v: 'hurry', cls: 'y' });
    btns.push({ t: `${icon('shovel')} ${t('fo_dig')}`, v: 'dig' }, { t: t('close'), v: null });
    const v = await ask(`<h2>${esc(nm)}</h2><div class="sheetart">${treeImg(tr.p, tr.big ? 'ancestral' : tr.grown ? 'florida' : 'broto')}</div>
      <p class="b">${icon(fam === 'twin' ? 'cherries' : FAMILY_ICON[fam])}${fam === 'twin' ? icon('flower') : ''} ${t('fo_fam_' + fam)}${tr.air ? ' + ' + esc(plantName(tr.air)) : ''}</p>
      <p>${!tr.grown ? t('fo_sprout') : home ? (E.isHome(home) ? `${icon('paw-print')} ${t('fo_lives', animalName(home.a))}. ${t('fo_gift')}: ${giftText(home.a)}` : `${icon('moon')} ${t('fo_trying', animalName(home.a), E.nightsLeft(home))}`) : t('fo_nobody')}</p>
      ${guest ? `<p>${icon('calendar-blank')} ${t('fo_visits', animalName(guest))}</p>` : ''}${ants != null && !tr.big ? `<p>${ants > 0 ? t('fo_ants_wait', ants) : t('fo_ants')}</p>` : ''}
      <p class="muted">${icon('shovel')} ${t('fo_dig_p')}${tr.air ? ' ' + t('fo_dig_air_p') : ''}</p>`, btns);
    const at = spot(tr), r = v === 'honey' ? act('useHoney', ...at) : v === 'hurry' ? act('hurry', home.a, ...at) : v === 'dig' ? act('digUp', tr.p, ...at) : null;
    if (r) after(r, { hurry: t('fo_hurried'), dig: t('fo_dug') }[v]);
  };
  const landSheet = async key => {
    const type = E.landType(key), ok = E.canOpen(f), price = E.landPrice(f), pay = !ok && f.honey >= price;
    const v = await ask(`<h2>${icon(LAND_ICON[type])} ${t('fo_land_' + type)}</h2><p>${t(`fo_land_${type}_p`)}</p><p class="muted">${ok ? t('fo_land_q') : t('fo_land_need', E.life(f), E.landGoal(f)) + (pay ? '' : ' ' + t('fo_land_or', price))}</p>`,
      ok ? [{ t: t('fo_land_open'), v: 1, cls: 'y' }, { t: t('not_now'), v: 0 }] : pay ? [{ t: `${icon('jar')} ${t('fo_land_pay', price, f.honey)}`, v: 1, cls: 'y' }, { t: t('not_now'), v: 0 }] : [{ t: t('close'), v: 0 }]);
    if (!v) return;
    const r = act('openLand', key, ok ? 0 : price); if (!r) return;
    confetti(); after(r);
    lookAt(...tilePos(...E.landCentre(key)));
  };
  const bookSheet = () => {
    const open = E.openAnimals(f), count = a => f.homes.filter(h => h.a === a && E.isHome(h)).length, n = E.nextChapter(f);
    const row = (a, cls, extra) => `<div class="abrow ${cls}"><span class="an">${ANIMALS_ART[a]}</span><div><b>${animalName(a)}</b>${extra}</div></div>`;
    openModal(`<h2>${t('fo_book_t')}</h2>${weekBox(f)}<p class="muted" style="margin-top:12px">${t('fo_book_p')}</p><div class="abook">${BOOK.filter(a => open.has(a)).map(a => row(a, f.seen.includes(a) ? '' : 'new', `${count(a) ? ` <span class="muted">${t('fo_here', count(a))}</span>` : ''}<p>${cap(t(`fa_${a}_w`))}</p><p class="g">${icon('gift')} ${giftText(a)}</p>${animalById[a].nights ? `<p class="g">${icon('moon')} ${t('fo_nights', animalById[a].nights)}</p>` : ''}`)).join('')}</div>
      ${n ? `<h3 class="section-t">${t('fo_next_t')}</h3><p class="muted">${t('fo_next', n.trees, n.days, n.by)}</p><div class="nextrow">${n.animals.map(a => `<span class="an">${ANIMALS_ART[a]}</span>`).join('')}</div>` : ''}
      <h3 class="section-t">${t('fo_guests_t')}</h3><div class="abook">${D.GUESTS.map(g => row(g.id, f.guests[g.id] ? '' : 'new', `<p>${cap(t(`fa_${g.id}_w`))}</p><p class="g">${icon('calendar-blank')} ${t('fo_guest_when', monthsText(g.months))}</p>`)).join('')}</div>
      <div class="btns"><button class="btn" id="cl">${t('close')}</button></div>`, { onClose: () => {} });
    document.getElementById('cl').onclick = closeModal;
    bindWeek(f, () => { closeModal(); after(); });
    document.getElementById('mbox').scrollTop = 0;
  };

  // ---------- camera: drag, pinch, wheel ----------
  const apply = () => { fc.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.s})`; fc.style.setProperty('--k', Math.min(2.2, 1 / cam.s)); fw.classList.toggle('far', cam.s < 0.5); };
  const bounds = (lands = f.lands) => {
    const at = lands.map(k => tilePos(...E.landCentre(k))), xs = at.map(p => p[0]), ys = at.map(p => p[1]);
    return { x0: Math.min(...xs) - TW * 1.5, x1: Math.max(...xs) + TW * 1.5, y0: Math.min(...ys) - TH * 1.7, y1: Math.max(...ys) + TH * 1.7 };
  };
  const clamp = () => {
    const W = fw.clientWidth, H = fw.clientHeight, b = bounds();
    cam.s = Math.max(0.2, Math.min(2.2, cam.s));
    cam.x = Math.min(W * 0.7 - b.x0 * cam.s, Math.max(W * 0.3 - b.x1 * cam.s, cam.x));
    cam.y = Math.min(H * 0.7 - b.y0 * cam.s, Math.max(H * 0.3 - b.y1 * cam.s, cam.y));
    apply();
  };
  const lookAt = (x, y, s = cam.s) => { cam.s = s; cam.x = fw.clientWidth / 2 - x * s; cam.y = fw.clientHeight / 2 - y * s; clamp(); };
  const zoomAt = (k, px = fw.clientWidth / 2, py = fw.clientHeight / 2) => { const s = Math.max(0.2, Math.min(2.2, cam.s * k)), r = s / cam.s; cam.x = px - (px - cam.x) * r; cam.y = py - (py - cam.y) * r; cam.s = s; clamp(); };
  // the first three pieces of land in the middle, under the top row
  const middle = () => {
    const b = bounds(f.lands.slice(0, 3)), top = 66;
    lookAt((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, Math.min(1.35, (fw.clientWidth - 76) / (b.x1 - b.x0), (fw.clientHeight - top - 20) / (b.y1 - b.y0)));
    cam.y += top / 2 - 6; cam.x -= 26; clamp();   // clear of the zoom buttons on the right
  };

  const pts = new Map(); let moved = 0, startTarget = null, dist = 0;
  fw.addEventListener('pointerdown', e => {
    if (e.target.closest('.mapctl,.collect,.fstats')) return;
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
  q('collect').onclick = giftSheet; q('swap').onclick = swapSheet;
  q('book').onclick = bookSheet;
  q('wish').onclick = () => (sel ? ((sel = null), draw()) : bookSheet());

  // ---------- days ----------
  const morning = r => { if (r) after(r, t('fo_morning', r.grew, Math.min(f.picks, E.offers(f).length))); };
  // Ask for the partner's moves first: their phone may have woken the forest already.
  const newDay = async () => {
    if (isShared() && isMorning()) await look();
    if (main.isConnected && !modalOpen()) morning(isMorning() ? wakeUp() : partnersNews());
  };
  const changed = () => { draw(); if (!modalOpen()) morning(partnersNews()); };
  document.addEventListener('forest-changed', changed);
  const skip = () => { if (!modalOpen()) morning(skipDay()); };
  const wake = async () => { if (document.visibilityState !== 'visible') return; await askDay(); newDay(); };   // the app was left open overnight
  document.addEventListener('forest-next-day', skip); document.addEventListener('visibilitychange', wake);
  cleanup = () => { document.removeEventListener('forest-next-day', skip); document.removeEventListener('forest-changed', changed); document.removeEventListener('visibilitychange', wake); cleanup = null; };

  draw();
  cam ? clamp() : ((cam = { x: 0, y: 0, s: 1 }), middle());
  newDay();
  return () => cleanup?.();
}

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const airArt = `<svg viewBox="0 0 60 60" aria-hidden="true">${[-60, -35, 35, 60].map(a => `<path d="M30 52 Q${30 + a * 0.3} 34 ${30 + a * 0.42} 26" fill="none" stroke="#2b2b2b" stroke-width="8" stroke-linecap="round"/><path d="M30 52 Q${30 + a * 0.3} 34 ${30 + a * 0.42} 26" fill="none" stroke="#a9cdb4" stroke-width="5" stroke-linecap="round"/>`).join('')}<path d="M30 52 L21 28 L30 6 L39 28Z" fill="#ff5d9e" stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
