// Online backend (Supabase). Same interface as local.js.
import { CONFIG } from '../config.js';

export function createSupabaseBackend(auth = {}) {
  const sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, ...auth }
  });
  let user = null;
  // The link in the "Forgot password?" email opens the game with this in the address.
  const link = new URLSearchParams(location.hash.slice(1));
  const ok = ({ data, error }) => { if (error) throw friendlyError(error); return data; };

  return {
    kind: 'online',
    client: sb,
    async init() {
      const { data } = await sb.auth.getSession();
      user = data.session?.user || null;
      this.newPassword = !!user && link.get('type') === 'recovery';
      if (!user && link.has('error_code')) this.signInTrouble = 'old_link';
      if (link.has('error_code') || link.has('access_token')) history.replaceState(null, '', location.pathname + location.search);
      return user;
    },
    onAuth(cb) { sb.auth.onAuthStateChange((_e, s) => { user = s?.user || null; cb(user); }); },
    get user() { return user; },

    // Accounts are created by the "signup" server function (supabase/functions/signup),
    // already confirmed, so players never have to open a confirmation email.
    async signUp(email, password, name) {
      const { error } = await sb.functions.invoke('signup', { body: { email, password, name } });
      if (error) {
        let code = 'generic';
        try { code = (await error.context.json()).error || code; } catch { if (!navigator.onLine) code = 'offline'; }
        const e = new Error(code); e.code = code; throw e;
      }
      const data = ok(await sb.auth.signInWithPassword({ email, password }));
      user = data.user;
      return { needsConfirm: false };
    },
    // Photo -> Pl@ntNet + native check, done by the "identify" server function
    // (supabase/functions/identify) so the Pl@ntNet key stays secret.
    async identify(image, lang) {
      const { data, error } = await sb.functions.invoke('identify', { body: { image, lang } });
      if (error) {
        let code = 'id_down';
        try { const b = await error.context.json(); code = b.error === 'quota' ? 'id_quota' : b.error === 'no_key' ? 'id_nokey' : 'id_down'; } catch { if (!navigator.onLine) code = 'offline'; }
        const e = new Error(code); e.code = code; throw e;
      }
      return data;
    },
    async signIn(email, password) {
      const data = ok(await sb.auth.signInWithPassword({ email, password }));
      user = data.user; return user;
    },
    async resetPassword(email) {
      ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }));
    },
    async setPassword(password) {
      const { error } = await sb.auth.updateUser({ password });
      if (error && error.code !== 'same_password') throw friendlyError(error);   // typing the password you already have is fine
    },
    async signOut() { await sb.auth.signOut(); user = null; },

    async getProfile() {
      return ok(await sb.from('profiles').select('*').eq('id', user.id).single());
    },
    async updateProfile(patch) {
      ok(await sb.from('profiles').update(patch).eq('id', user.id));
    },

    async getPairState() {
      const pairs = ok(await sb.from('pairs').select('*').neq('status', 'ended'));
      const active = pairs.find(p => p.status === 'active') || null;
      const outgoing = pairs.find(p => p.status === 'pending' && p.a === user.id) || null;
      const incoming = pairs.filter(p => p.status === 'pending' && p.a !== user.id);
      const ids = [...new Set([...(active ? [active.a, active.b] : []), ...incoming.map(p => p.a)])].filter(id => id && id !== user.id);
      const profs = ids.length ? ok(await sb.from('profiles').select('id,name,email').in('id', ids)) : [];
      const byId = Object.fromEntries(profs.map(p => [p.id, p]));
      const partnerId = active ? (active.a === user.id ? active.b : active.a) : null;
      return {
        pair: active,
        partner: partnerId ? byId[partnerId] || { id: partnerId, name: '?' } : null,
        outgoing,
        incoming: incoming.map(p => ({ pair: p, from: byId[p.a] || { name: '?' } }))
      };
    },
    async invite(email) { return ok(await sb.rpc('invite_partner', { p_email: email })); },
    async accept(pairId) { return ok(await sb.rpc('accept_invite', { p_pair: pairId })); },
    async leave() { ok(await sb.rpc('leave_pair')); },

    async listFinds() {
      return ok(await sb.from('finds').select('id,user_id,pair_id,plant_id,lat,lng,zone,confidence,together,note,thumb,created_at').order('created_at'));
    },
    async recordFind(f) {
      return ok(await sb.rpc('record_find', {
        p_plant: f.plant_id, p_lat: f.lat, p_lng: f.lng, p_zone: f.zone, p_conf: f.confidence, p_note: f.note || null, p_thumb: f.thumb || null
      }));
    },
    async deleteFind(id) { ok(await sb.from('finds').delete().eq('id', id)); },

    async listRuns() { return ok(await sb.from('clareira_runs').select('*').order('created_at')); },
    async saveRun(r) {
      const pair = await sb.rpc('my_pair');
      ok(await sb.from('clareira_runs').insert({ ...r, pair_id: pair.data || null }));
    }
  };
}

function friendlyError(e) {
  const m = (e.message || '').toLowerCase();
  const err = new Error(e.message);
  if (m.includes('invalid login')) err.code = 'bad_login';
  else if (m.includes('already registered')) err.code = 'exists';
  else if (m.includes('email not confirmed')) err.code = 'not_confirmed';
  else if (m.includes('password')) err.code = 'weak_password';
  else if (m.includes('yourself')) err.code = 'self_invite';
  else if (m.includes('already paired')) err.code = 'already_paired';
  else if (m.includes('photo required')) err.code = 'photo_required';
  else if (m.includes('fetch') || m.includes('network')) err.code = 'offline';
  return err;
}
