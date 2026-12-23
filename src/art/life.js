// What the animals in the forest do: come out of the leaves, walk around the trunk, fly from flower to flower, swim, and answer a tap.
// Only pictures move here, no rule of the game. Where each animal lives and its trick: SPOT in animals.js.
//
// Each animal is one .nook laid over a tree: the animal, then the tree's own leaves again in front of it.
// c.x, c.y = its feet, in % of the tree. A few animals act at a time, and only those on screen, so phones stay cool.
import { ANIMALS_ART, EYES, RIPPLE, SPOT } from './animals.js';
import { icon } from '../ui/icons.js';

const BUSY = 5, AWAKE = 14, OUT = 'cubic-bezier(.2, 1.5, .4, 1)', SOFT = 'ease-in-out';
const rnd = (a, b) => a + Math.random() * (b - a), pick = list => list[Math.floor(Math.random() * list.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const lids = a => { const [colour, ...eyes] = EYES[a] || []; return eyes.map(([x, y, r]) => `<span class="lid" style="left:${x - r}%;top:${y - r}%;width:${2 * r}%;height:${2 * r}%;background:${colour}"></span>`).join(''); };

export function wildlife(world, things, treeEl) {
  const all = new Map();
  let busy = 0, stopped = false;

  // ---------- small moves ----------
  // One animation, awaited. Ends early (and quietly) when the animal is taken away.
  const play = (el, frames, ms, easing = SOFT, more = {}) => el.animate(frames, { duration: ms, easing, ...more }).finished.catch(() => {});
  const body = (c, frames, ms, easing, more) => play(c.pic, frames.map(f => ({ transform: f })), ms, easing, more);
  const face = (c, right) => { c.right = right; c.face.style.transform = right ? '' : 'scaleX(-1)'; };
  const put = (c, x, y) => { c.x = x; c.y = y; c.el.style.setProperty('--x', x); c.el.style.setProperty('--y', y); };
  const box = c => c.host.offsetWidth || 78;
  // Walk or fly to a place, in a bow of `arc` % of the tree.
  const go = async (c, x, y, ms, { arc = 0, turn = true, easing = SOFT } = {}) => {
    const w = box(c) / 100, dx = (x - c.x) * w, dy = (y - c.y) * w, frames = [];
    if (turn && Math.abs(dx) > 2) face(c, dx > 0);
    for (let i = 0; i <= 10; i++) { const p = i / 10; frames.push({ transform: `translate(${dx * p}px, ${dy * p - 4 * arc * w * p * (1 - p)}px)` }); }
    await play(c.move, frames, ms, easing);
    put(c, x, y);
  };
  const hop = async (c, high = 28, ms = 420) => {
    await body(c, ['none', 'scale(1.12, .84)'], 110);
    await body(c, ['scale(1.12, .84)', `translateY(-${high}%) scale(.93, 1.1)`, 'scale(1.14, .82)', 'none'], ms);
  };
  // Leaves, drops, notes and hearts that fly off.
  const bits = (c, n, cls = '', html = '') => {
    if (!c.host.isConnected) return;
    const w = box(c) / 100, at = c.wet ? [30, 52] : [c.x * w, (c.y - (cls.includes('sign') ? 30 : 0)) * w];
    for (let i = 0; i < n; i++) {
      const b = document.createElement('b'), dx = rnd(-22, 22), up = rnd(8, 24);
      b.className = 'bit ' + cls; b.innerHTML = html; b.style.left = at[0] + rnd(-8, 8) + 'px'; b.style.top = at[1] + 'px';
      c.host.appendChild(b);
      const frames = html ? [{ transform: 'scale(.3)', opacity: 0 }, { transform: `translate(${dx / 3}px, -12px)`, opacity: 1, offset: 0.3 }, { transform: `translate(${dx / 2}px, -30px) rotate(${dx}deg)`, opacity: 0 }]
        : [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.6}px, -${up}px) rotate(120deg)`, opacity: 1, offset: 0.35 }, { transform: `translate(${dx}px, ${up}px) rotate(300deg)`, opacity: 0 }];
      play(b, frames, rnd(700, 1200), 'ease-out', { delay: html ? i * 260 : 0, fill: 'backwards' }).then(() => b.remove());
    }
  };
  // The crown shakes when something moves in it.
  const rustle = (c, strong = 1) => {
    const crown = c.host.querySelector('.crown');
    crown?.animate([0, -2, 2, -1.2, 0.8, 0].map(r => ({ transform: `rotate(${r * strong}deg)` })), { duration: 480, composite: 'add' });
    bits(c, 3);
  };

  // ---------- in the leaves ----------
  const DUCKED = 'translateY(46%) scale(.6)';
  const sits = c => (c.shy ? 'translateY(24%)' : 'none');   // a shy one only peeks over the leaves
  const settle = c => { c.pic.style.transform = c.pic.style.animation = ''; if (c.shy && c.mode === 'leaves') { c.pic.style.animation = 'none'; c.pic.style.transform = sits(c); } };
  const duck = async c => { await body(c, [sits(c), 'translateY(-6%) scale(.96, 1.06)', DUCKED], 300); c.move.style.opacity = 0; rustle(c, 0.6); };
  const popOut = async c => {
    rustle(c); await wait(260); c.move.style.opacity = '';
    await body(c, [DUCKED, sits(c)], 430, OUT); settle(c);
  };
  // Goes to another nook, sometimes in the tree next door. The rustling leaves tell where it will come out.
  const hide = async c => {
    await duck(c); await wait(rnd(350, c.shy ? 2200 : 1100));
    const near = c.near.filter(n => treeEl(n.tree)?.querySelector('.toy')), away = !c.gift && !c.shy && c.at === c.tree && near.length && Math.random() < 0.4 ? pick(near) : null;
    const list = away ? away.nooks : c.nooks, others = list.filter(n => c.at !== (away?.tree ?? c.tree) || n[0] !== c.x || n[1] !== c.y);
    seat(c, away ? away.tree : c.tree, 'leaves', pick(others.length ? others : list));
    face(c, Math.random() < 0.5);
    await popOut(c);
  };
  const look = async c => { for (let i = Math.floor(rnd(1, 3)); i >= 0; i--) { face(c, !c.right); await body(c, [sits(c), `${sits(c) === 'none' ? '' : sits(c)} translateY(-5%)`, sits(c)], 200); await wait(rnd(250, 700)); } };
  // Bends down and picks at a fruit or a flower.
  const nibble = async c => { for (let i = 0; i < 2; i++) { await body(c, ['none', 'rotate(24deg) translateY(4%)', 'none'], 300); if (!c.wet) bits(c, 1); } };

  // Puts an animal in a tree. mode: leaves, ground, air, trunk.
  const seat = (c, tree, mode, [x, y], behind = false) => {
    const el = treeEl(tree); if (!el) return false;
    const toy = el.querySelector('.toy') || el, crown = toy.querySelector('.crown'), inCrown = mode === 'leaves' && crown;
    c.host = toy; c.at = tree; c.mode = mode;
    (inCrown || toy).appendChild(c.el);
    c.el.className = `nook ${{ leaves: 'in-leaves', ground: 'on-ground' }[mode] || ''} ${behind ? 'behind' : ''}`;
    const leaves = (crown || toy).querySelector('img');
    if (mode === 'leaves' && leaves) c.front.src = leaves.src;
    put(c, x, y); settle(c);
    return true;
  };

  // ---------- what each kind does by itself ----------
  const IDLE = {
    leaves: c => { const r = Math.random(); return c.gift ? pick([hop, look, nibble])(c) : c.shy ? (r < 0.6 ? hide(c) : look(c)) : r < 0.45 ? hide(c) : r < 0.65 ? hop(c).then(() => bits(c, 2)) : r < 0.85 ? look(c) : nibble(c); },
    trunk: async c => {
      if (c.mode === 'leaves') return Math.random() < 0.5 || c.gift ? look(c) : climbDown(c);
      if (Math.random() < 0.5 || c.gift) return body(c, ['none', 'rotate(-7deg) translateY(-6%)', 'rotate(5deg) translateY(-2%)', 'none'], c.slow ? 2600 : 900);
      return climbUp(c);
    },
    ground: async c => {
      if (Math.random() < 0.35 || c.gift && Math.random() < 0.5) return Math.random() < 0.5 ? nibble(c) : (face(c, !c.right), body(c, ['none', 'translateY(-4%)', 'none'], 240));
      const behind = c.el.classList.contains('behind'), left = c.x < 50;
      // around the trunk: out of sight on one side, back on the other
      if (!c.gift && Math.random() < 0.5) {
        await walk(c, left ? 4 : 96, behind ? 86 : 92);
        c.el.classList.toggle('behind', !behind);
        await walk(c, left ? rnd(60, 82) : rnd(18, 40), behind ? 94 : 82);
        if (!behind) await body(c, ['none', 'translateY(-5%) rotate(-5deg)', 'none'], 700);
        return;
      }
      return walk(c, left ? rnd(58, 84) : rnd(16, 42), behind ? 82 : rnd(91, 96));
    },
    air: async c => {
      const r = Math.random(), slow = c.a === 'borboleta' ? 1.5 : 1;
      if (r < 0.35 && !c.gift) {   // a round trip behind the tree
        const right = c.x > 50; await go(c, right ? 104 : -4, rnd(30, 50), 750 * slow, { arc: 8 });
        c.el.classList.add('behind'); await go(c, right ? -4 : 104, rnd(22, 45), 1300 * slow, { arc: 10 });
        c.el.classList.remove('behind');
      }
      const [x, y] = pick(c.nooks); await go(c, x + rnd(-8, 8), y + rnd(10, 24), rnd(800, 1300) * slow, { arc: rnd(6, 16) });   // to a flower
      c.pic.style.animationPlayState = c.a === 'beija' ? '' : 'paused';
      await wait(rnd(350, 1100)); c.pic.style.animationPlayState = '';
    },
    water: async c => {
      if (Math.random() < 0.5) return body(c, ['none', 'translateY(8%) rotate(4deg)', 'translateY(-6%) rotate(-3deg)', 'none'], 1800);
      await dive(c); await wait(c.gift ? 200 : rnd(500, 1400)); face(c, Math.random() < 0.5); bits(c, 4, 'wet'); await body(c, ['translateY(105%)', 'none'], 520, OUT);
    }
  };
  const dive = async c => { await body(c, ['none', 'translateY(-14%) rotate(-10deg)', 'translateY(105%) rotate(18deg)'], 620, SOFT, { fill: 'forwards' }); bits(c, 4, 'wet'); c.pic.getAnimations().forEach(a => a instanceof CSSAnimation || a.cancel()); };
  const walk = async (c, x, y) => {
    const far = Math.abs(x - c.x), hops = SPOT[c.a][3] === 'hop', ms = Math.max(400, far * (hops ? 16 : 34)), steps = Math.max(2, Math.round(ms / 320));
    if (hops) { for (let i = 1, x0 = c.x, y0 = c.y; i <= 3; i++) { await go(c, x0 + ((x - x0) * i) / 3, y0 + ((y - y0) * i) / 3, 330, { arc: 14 }); await body(c, ['scale(1.14, .8)', 'none'], 160); } return; }
    c.pic.animate(['none', 'rotate(-4deg) translateY(-4%)', 'none', 'rotate(4deg) translateY(-4%)', 'none'].map(t => ({ transform: t })), { duration: ms / Math.ceil(steps / 2), iterations: Math.ceil(steps / 2) });
    await go(c, x, y, ms, { easing: 'linear' });
  };
  const TRUNK = [54, 83];
  const climbUp = async c => {
    const ms = c.slow ? 1500 : 420;
    await go(c, c.x, c.y - 12, ms, { turn: false }); await play(c.move, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-25%) scale(.7)' }], ms * 0.6);
    c.move.style.opacity = 0; await wait(500); seat(c, c.tree, 'leaves', pick(c.nooks)); await popOut(c);
  };
  const climbDown = async c => { await duck(c); await wait(500); seat(c, c.tree, 'trunk', TRUNK); c.move.style.opacity = ''; await play(c.move, [{ transform: 'translateY(-40%) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], c.slow ? 1300 : 480); };

  // ---------- answers to a tap ----------
  const sign = (c, name, cls = '') => bits(c, 2, 'sign ' + cls, icon(name));
  const TRICKS = {
    sing: async c => { sign(c, 'music-note'); for (let i = 0; i < 3; i++) await body(c, ['none', 'rotate(-16deg) scale(1.04, 1.08)', 'none'], 300); },
    dance: async c => { sign(c, 'music-note'); for (let i = 0; i < 4; i++) { face(c, !c.right); await body(c, ['none', 'translateY(-12%) rotate(8deg)', 'none'], 210); } },
    nod: async c => { for (let i = 0; i < 3; i++) await body(c, ['none', 'rotate(18deg)', 'rotate(-10deg)', 'none'], 330); },
    look: async c => { for (let i = 0; i < 4; i++) { face(c, !c.right); await body(c, ['none', 'scale(1.06, 1.1)', 'none'], 190); } },
    love: async c => { sign(c, 'heart', 'heart'); await body(c, ['none', 'scale(1.1, .88)', 'rotate(-6deg) scale(.97, 1.06)', 'rotate(6deg) scale(.97, 1.06)', 'none'], c.slow ? 1700 : 1000); },
    swing: async c => { rustle(c); await play(c.pic, ['none', 'rotate(-120deg)', 'rotate(-60deg)', 'rotate(-360deg)'].map(f => ({ transform: f, transformOrigin: '22% 18%' })), 1400); },
    faint: async c => { await body(c, ['none', 'translateY(-14%)', 'translateY(-34%) rotate(180deg)'], 420, SOFT, { fill: 'forwards' }); await wait(1300); c.pic.getAnimations().forEach(a => a instanceof CSSAnimation || a.cancel()); await body(c, ['translateY(-34%) rotate(180deg)', 'none'], 300, OUT); await hop(c); },
    roll: async c => { await play(c.pic, [{ transform: 'none', transformOrigin: '50% 72%' }, { transform: 'rotate(720deg) scale(.86)', transformOrigin: '50% 72%' }, { transform: 'rotate(720deg)', transformOrigin: '50% 72%' }], 1100); if (c.wet) bits(c, 5, 'wet'); },
    jump: async c => { await hop(c, 75, 620); bits(c, 3); await hop(c, 22, 320); },
    loop: async c => { const x0 = c.x, y0 = c.y; for (const [x, y] of [[16, -10], [0, -26], [-16, -10], [0, 0]]) await go(c, x0 + x, y0 + y, 210, { easing: 'linear' }); },
    leap: async c => { await dive(c); bits(c, 7, 'wet'); await body(c, ['translateY(105%) rotate(-40deg)', 'translateY(-70%) rotate(-12deg)', 'translateY(-60%) rotate(20deg)', 'translateY(105%) rotate(60deg)'], 1000); bits(c, 7, 'wet'); await body(c, ['translateY(105%)', 'none'], 450, OUT); }
  };
  const act = async (c, what) => {
    c.busy = true; busy++;
    try { await what(c); } finally { c.busy = false; busy--; c.next = Date.now() + (c.place === 'air' || c.el.classList.contains('behind') ? rnd(0, 500) : rnd(900, c.slow ? 6000 : 3600)); if (c.el.isConnected) settle(c); }
  };
  // A tap while it is hiding or walking waits for its turn.
  const poke = el => { const c = [...all.values()].find(o => o.el.contains(el)); if (!c || calm()) return; if (c.busy) c.poked = true; else act(c, TRICKS[SPOT[c.a][2]]); };

  const onScreen = c => { const r = c.move.getBoundingClientRect(), w = world.getBoundingClientRect(); return r.right > w.left && r.left < w.right && r.bottom > w.top && r.top < w.bottom; };
  // Only animals you can see do things. Breathing and fluttering never stop, so at most AWAKE of them do that.
  let turn = 0;
  const wake = () => { const far = world.classList.contains('far'); let n = 0; for (const c of all.values()) { c.seen = !far && c.el.isConnected && onScreen(c); c.critter.classList.toggle('awake', c.seen && n++ < AWAKE); } };
  const blink = c => c.pic.querySelectorAll('.lid').forEach(l => play(l, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(1)' }], 150));
  const tick = () => {
    if (document.hidden || calm()) return;
    if (turn++ % 3 === 0) wake();
    for (const c of all.values()) if (c.seen && Math.random() < 0.06) blink(c);
    const now = Date.now(), ready = [...all.values()].filter(c => !c.busy && c.el.isConnected);
    for (const c of ready) if (c.poked) { c.poked = false; act(c, TRICKS[SPOT[c.a][2]]); }
    for (const c of ready.filter(o => !o.busy && now > o.next).sort((a, b) => a.next - b.next)) { if (busy >= BUSY) break; if (c.seen) act(c, IDLE[c.place]); else c.next = now + 800; }
  };
  const timer = setInterval(tick, 250);

  // ---------- who is here ----------
  const make = o => {
    const [place, size] = SPOT[o.a], how = { borboleta: 'flap', jatai: 'buzz', mamangava: 'buzz', beija: 'buzz', vagalume: 'buzz glow' }[o.a] || '';
    const c = { ...o, el: document.createElement('div'), slow: o.a === 'preguica', next: Date.now() + rnd(300, 2500), place: place === 'water' && !o.wet ? 'ground' : place };
    c.el.style.cssText = `--k:${size};--d:-${rnd(0, 7).toFixed(1)}s`;
    c.el.innerHTML = `<span class="critter" data-t="${o.tree}" data-a="${o.a}"><span class="cmove"><span class="cface"><span class="cpic ${how}">${ANIMALS_ART[o.a]}${lids(o.a)}</span></span><span class="cbadge"></span></span></span><img class="front" alt="" draggable="false">`;
    [c.critter, c.move, c.face, c.pic, c.front] = ['.critter', '.cmove', '.cface', '.cpic', '.front'].map(q => c.el.querySelector(q));
    return c;
  };
  const home = c => {
    c.move.style.opacity = '';
    if (c.place === 'water') {
      const s = 50 * SPOT[c.a][1], [x, y] = c.wet;
      c.host = c.el; c.el.className = 'pool'; c.front.remove();
      c.el.style.left = x - s / 2 + 'px'; c.el.style.top = y + 4 - s + 'px'; c.el.style.width = c.el.style.height = s + 'px'; c.el.style.zIndex = Math.round(y + 1) + 50000;
      if (!c.el.querySelector('.ripple')) c.el.insertAdjacentHTML('beforeend', RIPPLE);
      return things.appendChild(c.el);
    }
    const n = c.nooks, spot = { leaves: n[c.guest ? 1 % n.length : 0], trunk: TRUNK, ground: [c.guest ? 24 : 78, 93], air: [c.guest ? 24 : 74, 38] }[c.place];
    seat(c, c.tree, c.place, spot); face(c, !c.guest || c.place === 'trunk');
  };
  const sync = (list, later) => {
    const want = new Set(list.map(o => o.key));
    for (const [k, c] of all) if (!want.has(k)) { c.el.remove(); all.delete(k); }
    for (const o of list) {
      let c = all.get(o.key); const fresh = !c;
      if (fresh) all.set(o.key, (c = make(o)));
      const moved = String(c.wet) !== String(o.wet) || c.shy !== o.shy;
      Object.assign(c, o);
      const badge = c.el.querySelector('.cbadge'); if (c.shown !== o.badge) badge.innerHTML = c.shown = o.badge;
      c.critter.classList.toggle('trying', !!o.shy);
      if (fresh || moved || !c.el.isConnected) home(c);   // its tree was drawn again
      if (fresh && later && c.place === 'leaves' && !calm()) act(c, popOut);
    }
  };
  return { sync, poke, stop: () => { if (stopped) return; stopped = true; clearInterval(timer); all.clear(); } };
}
