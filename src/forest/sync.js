// Keeps one forest the same on two phones.
//
//   base    = the newest forest this phone got from the server
//   pending = moves made here that the server does not have yet
//   what you see = base + pending
//
// A save only works on top of the newest version. If the partner saved first, the server sends the newest
// forest back, we play our pending moves on top of it, and save again. So nothing the partner did is lost,
// and a move of ours is dropped only if it is no longer possible (the partner planted on that very tile).
// Without internet the moves wait in this phone's storage and go out later.
// No screen code here, so tests can run it: api, storage and clock come from outside.
import { play, QUIET } from './moves.js';
import { upgrade } from './engine.js';

const clone = o => JSON.parse(JSON.stringify(o));

export function createSync({ api, store, fresh, onChange = () => {}, onTrouble = () => {}, wait = 400 }) {
  let id = null, version = 0, base = null, pending = [], seq = 0, device = null;
  let view = null, timer = null, chain = Promise.resolve();

  const keep = () => store.set({ id, version, base, pending, seq, device });
  const replay = () => { const f = upgrade(clone(base)), lost = []; for (const m of pending) if (!play(f, m.name, m.args)) lost.push(m); if (lost.length) pending = pending.filter(m => !lost.includes(m)); show(f); return lost.filter(m => !QUIET.includes(m.name)).map(m => m.name); };
  // The screens hold on to the forest object, so its contents change, never the object itself.
  const show = f => { if (!view) { view = f; return; } for (const k of Object.keys(view)) delete view[k]; Object.assign(view, f); };

  function take(r) {
    const other = r.id !== id && id !== null;            // started over, or a new partner: old moves mean nothing there
    if (other) pending = [];
    if (r.state) { id = r.id; version = r.version; base = r.state; pending = pending.filter(m => m.seq > (r.acks?.[device] || 0)); } else { id = null; version = 0; base = fresh(); }
    const lost = replay();
    keep();
    onChange({ lost, other });
  }
  // One thing at a time with the server.
  const queue = job => { const p = chain.then(job); chain = p.catch(() => {}); return p; };

  const pull = () => queue(async () => {
    const r = await api.openForest(id, version);
    if (!r.same && !(r.id === null && id === null && base)) take(r);
  });
  const push = () => queue(async () => {
    clearTimeout(timer); timer = null;
    for (let i = 0; i < 6 && (pending.length || id === null); i++) {
      const last = seq, sent = clone(view), r = await api.saveForest({ id, version, state: sent, device, seq: last });
      if (r.ok) { id = r.id; version = r.version; base = sent; pending = pending.filter(m => m.seq > last); keep(); } else take(r);
    }
  });
  const soon = () => { timer ||= setTimeout(() => push().catch(onTrouble), wait); };   // without internet, tick() tries again later

  return {
    get forest() { return view; },
    get id() { return id; },
    get waiting() { return pending.length; },
    // Opens the forest: the newest from the server, or without internet the last one this phone saw.
    async open() {
      const s = store.get();
      if (s?.base) ({ id, version, base, pending, seq, device } = s);
      device ||= crypto.randomUUID();
      if (base) replay();
      try { await pull(); } catch (e) { if (!base) throw e; return; }
      if (pending.length || id === null) await push().catch(onTrouble);
    },
    // The same game changed the forest in another tab of this browser.
    reload() { const s = store.get(); if (!s?.base) return; ({ id, version, base, pending, seq, device } = s); replay(); onChange({ lost: [], other: false }); },
    move(name, ...args) {
      const r = play(view, name, args); if (!r) return null;
      pending.push({ seq: ++seq, name, args: clone(args) });
      keep(); soon();
      return r;
    },
    // Called every few seconds while the game is on screen.
    async tick() { if (pending.length || id === null) await push(); else await pull(); },
    push, pull
  };
}
