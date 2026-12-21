// Offline backend: keeps everything in this browser (localStorage).
// Used by the demo mode (?demo) and by the automated tests.
// It copies the server rules (pairs, invites, "together" detection).
import { distKm } from '../data/zones.js';

const KEY = 'hv_local_db_v1';
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2));

export function createLocalBackend() {
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  let db = load() || { users: [], profiles: [], pairs: [], finds: [], runs: [], session: null };
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));
  let user = null, listeners = [];
  const fail = code => { const e = new Error(code); e.code = code; throw e; };
  const myPair = () => db.pairs.find(p => p.status === 'active' && (p.a === user.id || p.b === user.id)) || null;
  const emit = () => listeners.forEach(cb => cb(user));

  return {
    kind: 'local',
    // Demo has no plant ID (you pick from the list). Tests can fake an answer with window.__hvFakeId.
    get identify() { return window.__hvFakeId ? async () => { await new Promise(r => setTimeout(r, 300)); return window.__hvFakeId; } : undefined; },
    async init() { user = db.session ? db.users.find(u => u.id === db.session) || null : null; return user; },
    onAuth(cb) { listeners.push(cb); },
    get user() { return user; },

    async signUp(email, password, name) {
      email = email.trim().toLowerCase();
      if (password.length < 6) fail('weak_password');
      if (db.users.some(u => u.email === email)) fail('exists');
      const u = { id: uid(), email, password };
      db.users.push(u);
      db.profiles.push({ id: u.id, email, name: name || email.split('@')[0], lang: 'en', tutorial_done: false, created_at: new Date().toISOString() });
      db.session = u.id; user = u; save(); emit();
      return { needsConfirm: false };
    },
    async signIn(email, password) {
      const u = db.users.find(x => x.email === email.trim().toLowerCase() && x.password === password);
      if (!u) fail('bad_login');
      db.session = u.id; user = u; save(); emit(); return u;
    },
    async resetPassword() {},
    async signOut() { db.session = null; user = null; save(); emit(); },

    async getProfile() { return { ...db.profiles.find(p => p.id === user.id) }; },
    async updateProfile(patch) { Object.assign(db.profiles.find(p => p.id === user.id), patch); save(); },

    async getPairState() {
      const active = myPair();
      const prof = id => { const p = db.profiles.find(x => x.id === id); return p && { id: p.id, name: p.name, email: p.email }; };
      const outgoing = db.pairs.find(p => p.status === 'pending' && p.a === user.id) || null;
      const incoming = db.pairs.filter(p => p.status === 'pending' && p.invite_email === user.email).map(p => ({ pair: p, from: prof(p.a) }));
      return { pair: active, partner: active ? prof(active.a === user.id ? active.b : active.a) : null, outgoing, incoming };
    },
    async invite(email) {
      email = email.trim().toLowerCase();
      if (email === user.email) fail('self_invite');
      if (myPair()) fail('already_paired');
      db.pairs.filter(p => p.a === user.id && p.status === 'pending').forEach(p => (p.status = 'ended'));
      const p = { id: uid(), a: user.id, b: null, invite_email: email, status: 'pending', created_at: new Date().toISOString() };
      db.pairs.push(p); save(); return p.id;
    },
    async accept(pairId) {
      const p = db.pairs.find(x => x.id === pairId && x.status === 'pending');
      if (!p || p.invite_email !== user.email) fail('invite_not_found');
      db.pairs.filter(x => x.a === user.id && x.status === 'pending').forEach(x => (x.status = 'ended'));
      p.b = user.id; p.status = 'active';
      db.finds.filter(f => !f.pair_id && (f.user_id === p.a || f.user_id === user.id)).forEach(f => (f.pair_id = p.id));
      save(); return p.id;
    },
    async leave() { db.pairs.filter(p => (p.a === user.id || p.b === user.id) && p.status !== 'ended').forEach(p => (p.status = 'ended')); save(); },

    async listFinds() {
      const p = myPair();
      return db.finds.filter(f => f.user_id === user.id || (p && f.pair_id === p.id)).map(f => ({ ...f }));
    },
    async recordFind(f) {
      if (!f.thumb) throw Object.assign(new Error('photo required'), { code: 'photo_required' });
      const p = myPair();
      const row = { id: uid(), user_id: user.id, pair_id: p?.id || null, plant_id: f.plant_id, lat: f.lat ?? null, lng: f.lng ?? null, zone: f.zone ?? null, confidence: f.confidence ?? null, together: false, note: (f.note || '').slice(0, 200) || null, thumb: f.thumb || null, created_at: f.created_at || new Date().toISOString() };
      if (p && row.lat != null) {
        const other = db.finds.filter(o => o.pair_id === p.id && o.user_id !== user.id && o.plant_id === row.plant_id && o.lat != null &&
          Math.abs(new Date(o.created_at) - new Date(row.created_at)) <= 600000 && distKm(o.lat, o.lng, row.lat, row.lng) * 1000 <= 60).pop();
        if (other) { other.together = true; row.together = true; }
      }
      db.finds.push(row); save(); return { ...row };
    },
    async deleteFind(id) { db.finds = db.finds.filter(f => !(f.id === id && f.user_id === user.id)); save(); },

    async listRuns() { const p = myPair(); return db.runs.filter(r => r.user_id === user.id || (p && r.pair_id === p.id)); },
    async saveRun(r) { db.runs.push({ id: uid(), user_id: user.id, pair_id: myPair()?.id || null, created_at: new Date().toISOString(), ...r }); save(); },

    // demo/test helpers
    _db: () => db,
    _reset() { db = { users: [], profiles: [], pairs: [], finds: [], runs: [], session: null }; save(); }
  };
}
