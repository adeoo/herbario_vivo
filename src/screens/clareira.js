// The Clareira: weekly co-op puzzle. Menu + game screen.
import { icon } from '../ui/icons.js';
import { t, L } from '../i18n.js';
import { plantById, roleOf, ROLES } from '../data/plants.js';
import { SCENARIOS, scenarioById, THREATS, ANIMALS } from '../data/clareira.js';
import * as E from '../game/engine.js';
import { botTurn, botWantsBlock, isExtraCard } from '../game/ai.js';
import { TUT, TUT_SETUP } from '../game/tutorial.js';
import { weekKey } from '../core/collection.js';
import { S, myName, partnerName, initial, saveCache } from '../state.js';
import { header } from '../main.js';
import { plantImg } from '../art/index.js';
import { grassArt, rockArt, ANIMAL_ART } from '../art/draw.js';
import { esc, ask, openModal, closeModal, wait } from '../ui/dom.js';

const SEEN_KEY = 'hv_animals_seen';
const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || []; } catch { return []; } };
const markSeen = a => { const s = seen(); if (!s.includes(a)) { s.push(a); localStorage.setItem(SEEN_KEY, JSON.stringify(s)); } };

export function weeklyScenario(d = new Date()) {
  const k = weekKey(d);
  let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SCENARIOS[h % SCENARIOS.length].id;
}
const best = id => Math.max(0, ...S.runs.filter(r => r.scenario === id).map(r => r.stars));
const starStr = n => `<span class="stars">${[1, 2, 3].map(k => icon('star', { cls: k <= n ? 'on' : 'off' })).join('')}</span>`;
const pname = (G, w) => (w === 'A' ? myName() : G.bot ? t('bot_name') : partnerName() || 'Player 2');

let mainEl = null;
export function render(main) {
  mainEl = main;
  menu();
  return () => { G = null; document.body.classList.remove('in-game'); };
}

function menu() {
  const wk = weeklyScenario(), ws = scenarioById[wk];
  mainEl.innerHTML = `${header(t('cl_title'), t('cl_sub'))}
    <div class="cl-menu stack">
      <button class="tile wk" data-s="${wk}"><span class="ic">${icon(ws.icon)}</span><span class="d"><small class="muted">${icon('calendar-blank')} ${t('cl_weekly')}</small><b>${esc(L(ws.name))}</b><span class="muted">${esc(L(ws.desc))}</span></span><span>${starStr(best(wk))}</span></button>
      <button class="tile" data-tut="1" style="background:var(--lpurple)"><span class="ic">${icon('graduation-cap')}</span><span class="d"><b>${t('cl_tutorial')}</b><span class="muted">${t('cl_tutorial_s')}</span></span></button>
      <div class="row"><button class="btn sm" id="book">${t('combos')}</button><button class="btn sm" id="rules">${t('rules')}</button></div>
      <div class="section-t">${t('cl_all')}</div>
      ${SCENARIOS.map(s => `<button class="tile" data-s="${s.id}"><span class="ic">${icon(s.icon)}</span><span class="d"><b>${esc(L(s.name))}</b><span class="muted">${esc(L(s.desc))}</span><br><span class="diff ${s.difficulty}">${t('diff_' + s.difficulty)}</span></span><span>${starStr(best(s.id))}</span></button>`).join('')}
    </div>`;
  mainEl.querySelectorAll('[data-s]').forEach(b => (b.onclick = () => setup(b.dataset.s)));
  mainEl.querySelector('[data-tut]').onclick = startTutorial;
  mainEl.querySelector('#book').onclick = showBook;
  mainEl.querySelector('#rules').onclick = showRules;
}

async function setup(scen) {
  const mode = await ask(`<h2>${t('cl_mode_q')}</h2><p class="muted">${t('cl_loan_note')}</p>`, [
    { t: `${t('cl_mode_together')}<br><small style="font:700 12px Nunito">${t('cl_mode_together_s')}</small>`, v: 'hot', cls: 'p' },
    { t: `${t('cl_mode_bot')}<br><small style="font:700 12px Nunito">${t('cl_mode_bot_s')}</small>`, v: 'bot', cls: 'y' },
    { t: t('cancel'), v: null }
  ]);
  if (!mode) return;
  const other = mode === 'bot' ? t('bot_name') : partnerName() || 'Player 2';
  const role = await ask(`<h2>${t('pick_role')}</h2><p>${esc(t('pick_role_p', other))}</p><p class="muted">${esc(myName())}:</p>`, [
    { t: t('role_roots'), v: 'roots', cls: 'y' }, { t: t('role_flowers'), v: 'flowers', cls: 'p' }]);
  G = { st: E.newGame(scen, { roleA: role }), bot: mode === 'bot', turn: 'A', sel: null, busy: false, extra: false, say: '', log: '', flash: [], tut: null };
  draw();
}

// ---------------- game ----------------
let G = null;
const owned = c => S.col[c]?.state === 'card';

function cardHTML(c) {
  const p = plantById[c];
  return `<div class="art">${plantImg(c, S.col[c]?.stage || 'florida')}</div><b>${esc(p.short || L(p.name))}</b><i>${t('role_' + p.role)}</i>${owned(c) ? '' : `<span class="loan" title="nursery">${icon('potted-plant')}</span>`}`;
}

function draw() {
  if (!G || !mainEl) return;
  const st = G.st, sc = scenarioById[st.scen];
  const active = G.turn, other = active === 'A' ? 'B' : 'A';
  const humanTurn = !(G.bot && active === 'B');
  const hand = humanTurn ? active : 'A';
  const watcher = hand === 'A' ? 'B' : 'A';
  const allow = G.sel !== null ? E.validCells(st, st.hands[hand][G.sel]) : [];
  const forced = G.tut?.force;
  const th = E.currentThreat(st);
  const danger = th ? E.threatTargets(st, th) : [];
  const av = w => `<span class="av ${w === 'A' ? 'me' : 'pa'}">${w === 'B' && G.bot ? icon('robot', { label: t('bot_name') }) : esc(initial(pname(G, w)))}</span>`;
  mainEl.className = 'full';
  document.body.classList.add('in-game');
  mainEl.innerHTML = `<div class="game">
    <div class="ghead"><button class="iconbtn" id="quit" aria-label="${t('to_menu')}">${icon('house')}</button><div class="ttl">${t('cl_title')}<small>${G.tut ? t('cl_tutorial') : esc(L(sc.name))}</small></div><button class="iconbtn" id="rules" aria-label="${t('rules')}">${icon('question')}</button><button class="iconbtn" id="book" aria-label="${t('combos')}">${icon('book-open-text')}</button></div>
    <div class="partner">${av(watcher)}<div class="say">${G.say || (G.bot ? t('b_say').think : esc(pname(G, watcher)))}</div></div>
    <div class="ohand">${st.hands[watcher].map(c => `<span class="mc">${ROLE_EMOJI(c)} ${esc(SN(plantById[c]))}</span>`).join('')}<span class="pw ${st.pow[watcher] ? 'on' : 'off'}">${t(st.roles[watcher])}</span></div>
    ${G.tut?.text ? `<div class="coach">${G.tut.text}${G.tut.btn ? `<div><button id="cnext">${t('next')}</button></div>` : ''}</div>` : ''}
    <div class="gstatus"><span>${t('round')} ${Math.min(st.round, st.rounds)}/${st.rounds}</span><span>${icon('tree', { label: t('forest_n') })} ${E.forestN(st)} · ${icon('grains', { label: t('grass_n') })} ${E.grassN(st)} · ${icon('paw-print', { label: t('animals_n') })} ${st.animals.length}</span><span>${t('deck')}: ${st.deck.length}</span></div>
    <div class="goalbar">${[1, 2, 3].map(n => `<span class="${E.stars(st) >= n ? 'got' : ''}"><span class="stars">${icon('star', { cls: 'on' }).repeat(n)}</span><br>${esc(t('goal', sc.stars[n].forest, sc.stars[n].animals || 0))}</span>`).join('')}</div>
    ${th ? `<div class="nextthr">${t('this_thr')}: ${icon(THREATS[th].icon)} <b>${t('th_' + th)}</b> · ${t('th_' + th + '_d')}${danger.length ? ' ' + icon('warning') + ' ' + t('danger') : ''}</div>` : ''}
    <div class="boardwrap"><div class="board" id="board">${st.b.map((x, i) => {
      let cls = 'sq ' + x.k, inner = '';
      if (x.k === 'grass') inner = grassArt();
      if (x.k === 'rock') inner = rockArt();
      if (x.k === 'plant') { inner = plantImg(x.c, S.col[x.c]?.stage || 'florida') + `<span class="nm">${esc(SN(plantById[x.c]))}</span>`; if (x.epi) inner += `<span class="epi">${plantImg(x.epi)}</span>`; }
      if (x.k === 'empty' && E.protectedCell(st, i)) inner += `<span class="shield">${icon('shield-check')}</span>`;
      if (danger.includes(i)) { inner += `<span class="warn">${icon('warning')}</span>`; cls += ' danger'; }
      if (G.sel !== null) cls += allow.includes(i) && (!forced || forced.cell === i) ? ' ok' : ' no';
      if (G.flash.includes(i)) cls += ' flash';
      return `<button class="${cls}" data-i="${i}" aria-label="${i + 1}">${inner}</button>`;
    }).join('')}</div></div>
    <div class="glog">${G.log}</div>
    <div class="mine"><div class="minebar">${av(hand)}<span class="grow">${humanTurn && !G.busy ? `${G.bot ? '' : esc(t('turn_of', pname(G, hand))) + ' · '}${G.sel === null ? t('pick') : allow.length ? t('pick_sq') : t('no_move')}` : esc(t('turn_of', pname(G, active)))}</span>${G.extra ? `<button class="iconbtn" id="skipx">${t('skip')}</button>` : ''}<span class="pw ${st.pow[hand] ? 'on' : 'off'}">${t(st.roles[hand])}</span></div>
      <div class="hand">${st.hands[hand].map((c, k) => { const dis = G.busy || !humanTurn || (G.tut && !forced && !G.tut.free) || (forced && forced.card !== c) || (G.extra && !isExtraCard(c)); return `<button class="gcard r-${roleOf(c)} ${G.sel === k ? 'sel' : ''} ${dis ? 'dis' : ''}" data-h="${k}" ${dis ? 'disabled' : ''}>${cardHTML(c)}</button>`; }).join('')}</div>
      ${G.sel !== null && !forced && !G.extra ? `<div class="acts"><button id="cx">${t('cancel')}</button><button class="pri" id="sw">${t('swap')}</button></div>` : ''}
    </div></div>`;
  G.flash = [];
  const q = s => mainEl.querySelector(s);
  q('#quit').onclick = () => { G = null; mainEl.className = ''; document.body.classList.remove('in-game'); menu(); };
  q('#rules').onclick = showRules; q('#book').onclick = showBook;
  mainEl.querySelectorAll('[data-h]').forEach(el => (el.onclick = () => { if (G.busy) return; G.sel = G.sel === +el.dataset.h ? null : +el.dataset.h; draw(); }));
  mainEl.querySelectorAll('[data-i]').forEach(el => (el.onclick = () => cellTap(+el.dataset.i)));
  if (q('#cx')) q('#cx').onclick = () => { G.sel = null; draw(); };
  if (q('#sw')) q('#sw').onclick = humanSwap;
  if (q('#skipx')) q('#skipx').onclick = () => { G.extra = false; G.sel = null; afterPlay(); };
  if (q('#cnext')) q('#cnext').onclick = tutNext;
}
const SN = p => p.short || L(p.name);
const ROLE_EMOJI = c => t('role_' + roleOf(c)).split(' ')[0];

async function showAnimals(list) {
  for (const a of list) {
    markSeen(a);
    await ask(`<p class="b">${t('animal_new')}</p><h2>${t('an_' + a)}</h2><div class="animal">${ANIMAL_ART[a]()}</div><p>${t('an_' + a + '_c')}</p><p style="color:var(--dg)">${icon('gift')} ${t('an_' + a + '_r')}</p>`, [{ t: t('ok'), v: 1, cls: 'g' }]);
  }
}

async function cellTap(i) {
  if (!G || G.busy || G.sel === null) return;
  const who = G.bot ? 'A' : G.turn;
  const c = G.st.hands[who][G.sel];
  if (!E.valid(G.st, c, i)) return;
  if (G.tut && (G.tut.force ? G.tut.force.cell !== i : !G.tut.free)) return;
  G.busy = true; const hi = G.sel; G.sel = null;
  const r = E.play(G.st, who, hi, i);
  G.flash = [i, ...G.st.events.map(e => e.sprout)]; G.st.events = [];
  G.log = `${esc(pname(G, who))}: ${esc(SN(plantById[r.c]))}`;
  draw(); await wait(300);
  await showAnimals(r.got);
  G.busy = false;
  if (G.extra) { G.extra = false; return afterPlay(); }
  // Flowers power: offer one extra fruit tree / epiphyte
  if (!G.tut && G.st.roles[who] === 'flowers' && G.st.pow[who] && G.st.hands[who].some(x => isExtraCard(x) && E.validCells(G.st, x).length)) {
    const v = await ask(`<h2>${t('flowers')}</h2><p>${t('use_fl')}</p>`, [{ t: t('yes'), v: 1, cls: 'p' }, { t: t('not_now'), v: 0 }]);
    if (v) { G.extra = true; G.st.pow[who] = false; draw(); return; }
  }
  afterPlay();
}

function humanSwap() {
  if (!G || G.busy || G.sel === null) return;
  const who = G.bot ? 'A' : G.turn;
  E.swapCard(G.st, who, G.sel); G.sel = null;
  G.log = `${esc(pname(G, who))}: ${t('swap')}`;
  afterPlay();
}

async function afterPlay() {
  if (G.tut) return tutNext();
  if (G.bot) { await botPlays(); await threatPhase(); }
  else if (G.turn === 'A') { G.turn = 'B'; draw(); return; }
  else { G.turn = 'A'; await threatPhase(); }
  if (!G) return;
  if (G.st.over) return endGame();
  draw();
}

async function botPlays(script) {
  G.busy = true; G.say = t('b_say').think; draw(); await wait(800);
  let r;
  if (script) { const hi = G.st.hands.B.indexOf(script.card); r = E.play(G.st, 'B', hi, script.cell); }
  else r = botTurn(G.st, 'B');
  const say = t('b_say');
  G.say = r.swap ? say.swap : say[roleOf(r.c)].replace('{n}', SN(plantById[r.c]));
  if (!r.swap) G.flash = [r.i, ...G.st.events.map(e => e.sprout)];
  G.st.events = [];
  G.log = `${t('bot_name')}: ${r.swap ? t('swap') : esc(SN(plantById[r.c]))}`;
  draw(); await wait(450);
  await showAnimals(r.got || []);
  if (r.extra) { await wait(500); G.say = say.power; G.flash = [r.extra.i]; draw(); await wait(800); await showAnimals(r.extra.got); }
  G.busy = false; draw();
}

async function threatPhase(opt = {}) {
  if (!G) return;
  G.busy = true; draw();
  const st = G.st, th = E.currentThreat(st);
  const rp = E.rootsPlayer(st);
  const humanRoots = !(G.bot && rp === 'B');
  const hits = E.threatTargets(st, th).length;
  const canBlock = humanRoots && st.pow[rp] && th !== 'calmo' && !opt.noBlock && (opt.mustBlock || hits > 0);
  const botBlock = !humanRoots && !opt.noBlock && botWantsBlock(st);
  const btns = [];
  if (canBlock) btns.push({ t: `${t('block')}${G.bot ? '' : ' (' + esc(pname(G, rp)) + ')'}`, v: 'block', cls: 'y' });
  if (!opt.mustBlock) btns.push({ t: canBlock ? t('noblock') : t('ok'), v: 'go', cls: canBlock ? '' : 'g' });
  const ic = THREATS[th].icon;
  const choice = await ask(`<p class="b">${t('round')} ${st.round}/${st.rounds}</p><h2>${t('thr_title')}</h2><div class="threatcard"><div class="ic">${icon(ic)}</div><h2>${t('th_' + th)}</h2><p>${t('th_' + th + '_d')}</p></div>${botBlock ? `<p style="color:var(--dg)">${t('b_say').block}</p>` : ''}`, btns);
  const block = choice === 'block' || botBlock;
  const r = E.endRound(st, block);
  if (botBlock) G.say = t('b_say').block;
  G.flash = r.hit;
  G.log = `${icon(ic)} ${block ? t('res_block') : th === 'capim' ? t('res_capim', r.hit.length) : th === 'seca' ? t('res_seca', r.hit.length) : t('res_calmo')}`;
  G.busy = false; draw();
}

async function endGame() {
  const st = G.st, s = E.stars(st), wasTut = !!G.tut, scen = st.scen;
  if (!wasTut) {
    try { await S.api.saveRun({ scenario: scen, week: weekKey(new Date()), stars: s, animals: st.animals }); S.runs.push({ scenario: scen, stars: s }); saveCache(); } catch { /* offline: result not saved */ }
  }
  const v = await ask(`<h2>${s ? t('end_win') : t('end_lose')}</h2><div class="stars">${starStr(s)}</div><p>${esc(t('end_stats', E.forestN(st), st.animals.length))}</p>
    <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:8px">${st.animals.map(a => `<div style="width:64px;height:64px;border:3px solid var(--ink);border-radius:50%;background:#fff;overflow:hidden">${ANIMAL_ART[a]()}</div>`).join('')}</div>
    ${wasTut ? `<p style="color:var(--dg)">${t('tut_done')}</p>` : ''}`,
    [{ t: wasTut ? L(scenarioById.corrego.name) : t('again'), v: 'again', cls: 'y' }, { t: t('to_menu'), v: 'menu' }]);
  G = null;
  if (v === 'menu') { mainEl.className = ''; document.body.classList.remove('in-game'); return menu(); }
  setup(scen);
}

// ---------------- tutorial ----------------
function startTutorial() {
  const s = TUT_SETUP;
  G = { st: E.newGame(s.scen, { roleA: 'roots', deck: s.deck, hands: s.hands, threats: s.threats }), bot: true, turn: 'A', sel: null, busy: false, extra: false, say: '', log: '', flash: [], tut: { i: -1 } };
  tutNext();
}

async function tutNext() {
  if (!G?.tut) return;
  const tut = G.tut;
  if (tut.free) { tut.free = false; tut.text = ''; draw(); await botPlays(); await threatPhase(); return endGame(); }
  tut.i++;
  const s = TUT[tut.i];
  if (!s) return;
  tut.text = t('tut_steps')[tut.i]; tut.btn = false; tut.force = null; G.sel = null;
  if (s.w === 'next') { tut.btn = true; draw(); return; }
  if (s.w === 'play') { tut.force = { card: s.card, cell: s.cell }; draw(); return; }
  if (s.w === 'bot') { draw(); await botPlays({ card: s.card, cell: s.cell }); tutNext(); return; }
  if (s.w === 'threat') { draw(); await wait(300); await threatPhase({ mustBlock: s.mustBlock, noBlock: !s.mustBlock }); tutNext(); return; }
  if (s.w === 'free') { tut.free = true; G.say = t('b_hint'); draw(); }
}

// ---------------- books ----------------
function showBook() {
  const s = seen();
  openModal(`<h2>${t('book')}</h2><div class="combos">${ANIMALS.map(a => `<div class="combo ${s.includes(a) ? '' : 'lock'}"><div class="an">${ANIMAL_ART[a]()}</div><b>${s.includes(a) ? t('an_' + a) : '???'}</b><br>${t('an_' + a + '_c')}<br><span style="color:${s.includes(a) ? 'var(--dg)' : '#666'}">${icon('gift')} ${t('an_' + a + '_r')}</span></div>`).join('')}</div><div class="btns"><button class="btn g" id="mc">${t('close')}</button></div>`, { onClose: () => {} });
  document.getElementById('mc').onclick = closeModal;
}
function showRules() {
  openModal(`<h2>${t('rules_t')}</h2><div class="rules">${t('rules_html')}${ROLES.map(r => `<p><b>${t('role_' + r)}</b>: ${t('r_' + r)}</p>`).join('')}<p><b>${icon('mountains', { label: t('rock_n') })}</b> ${t('rock')}</p><h3>${t('thr_title')}</h3>${Object.keys(THREATS).map(k => `<p><b>${icon(THREATS[k].icon)} ${t('th_' + k)}</b>: ${t('th_' + k + '_d')}</p>`).join('')}${t('rules_pw')}</div><div class="btns"><button class="btn g" id="mc">${t('close')}</button></div>`, { onClose: () => {} });
  document.getElementById('mc').onclick = closeModal;
}
