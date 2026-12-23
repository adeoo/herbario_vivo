// Makes the plant stickers feel like objects: they lean and catch the light, and turn over when tapped.
// The light follows a finger or mouse, the swipe between stickers, and the phone itself where the phone
// shares its movement without asking (Android). With "reduce motion" on, nothing leans and turning is instant.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = v => Math.max(-1, Math.min(1, v));
const lean = (el, x, y) => { el.style.setProperty('--mx', clamp(x).toFixed(3)); el.style.setProperty('--my', clamp(y).toFixed(3)); };

function turn(el) {
  const on = el.classList.toggle('turned');
  el.querySelector('.st-front').inert = on; el.querySelector('.st-back').inert = !on;
  el.querySelector(on ? '.st-back .st-peel' : '.st-front .st-peel').focus({ preventScroll: true });
}

// root = the row of stickers. start = which one is in the middle when the page opens.
export function liveStickers(root, start = 0) {
  const all = [...root.querySelectorAll('.sticker')];
  const off = el => { const r = root.getBoundingClientRect(), s = el.getBoundingClientRect(); return (s.left + s.width / 2 - r.left - r.width / 2) / s.width; };   // 0 = in the middle, 1 = one sticker to the right
  const front = () => all.reduce((a, b) => (Math.abs(off(b)) < Math.abs(off(a)) ? b : a));
  const toFront = (el, behavior = still() ? 'auto' : 'smooth') => { const s = el.parentElement; root.scrollTo({ left: s.offsetLeft - (root.clientWidth - s.offsetWidth) / 2, behavior }); };
  if (start) toFront(all[start], 'instant');
  let current = front();
  all.forEach(el => (el.onclick = () => {
    if (Math.abs(off(el)) > 0.4) return toFront(el);   // the one peeking in from the side comes to the middle first
    if (el.querySelector('.st-back')) turn(el);
  }));
  const swiped = () => { current = front(); if (!still()) all.forEach(el => lean(el, off(el), 0)); };
  root.addEventListener('scroll', () => requestAnimationFrame(swiped), { passive: true });
  if (!still()) {
    all.forEach(el => {
      el.onpointermove = e => { const r = el.getBoundingClientRect(); lean(el, ((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1); };
      el.onpointerleave = el.onpointercancel = () => lean(el, off(el), 0);
    });
    // one sweep of light when the page opens
    const t0 = performance.now(), sweep = now => { const k = Math.min(1, (now - t0) / 1100), v = Math.sin(k * Math.PI * 2) * (1 - k); all.forEach(el => lean(el, off(el) + v, v * 0.4)); if (k < 1 && root.isConnected) requestAnimationFrame(sweep); };
    requestAnimationFrame(sweep);
    if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) {
      let zero;
      const move = e => { if (!root.isConnected) return removeEventListener('deviceorientation', move); if (e.gamma == null) return; zero ??= [e.gamma, e.beta]; lean(current, (e.gamma - zero[0]) / 25, (e.beta - zero[1]) / 25); };
      addEventListener('deviceorientation', move);
    }
  }
}
