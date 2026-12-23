// Online backend of the shared forest (supabase/shared-forest.sql).
// Accounts, names and partners come from supabase.js; finds and the forest have their own tables.
// In the two-phone tests ('shared' in src/config.js) accounts and partners are only read, never changed.
import { CONFIG } from '../config.js';
import { createSupabaseBackend } from './supabase.js';

const MINE = 'hv_foresttest_me_v1';   // name, language and tutorial of this version stay on this phone

export function createForestBackend() {
  const live = createSupabaseBackend(CONFIG.forestTest ? { flowType: 'pkce' } : {}), sb = live.client, liveProfile = live.getProfile, liveInit = live.init, photos = new Map();
  const fail = code => { throw Object.assign(new Error(code), { code }); };
  const call = async (fn, args) => {
    const { data, error } = await sb.rpc(fn, args);
    if (!error) return data;
    const m = (error.message || '').toLowerCase();
    fail(/fetch|network|load failed|abort/.test(m) || !navigator.onLine ? 'offline' : m.includes('too old') ? 'old_game' : m.includes('photo required') ? 'photo_required' : 'generic');
  };
  const mine = () => { try { return JSON.parse(localStorage.getItem(MINE + live.user.id)) || {}; } catch { return {}; } };
  const own = {
    // Coming back from Google the address holds ?code= (all good) or ?error=. Supabase uses the code by itself.
    signInTrouble: null,
    async init() {
      const q = new URLSearchParams(location.search), back = q.has('code') || q.has('error'), user = await liveInit();
      if (back) {
        if (!user && q.get('error') !== 'access_denied') live.signInTrouble = 'google';   // access_denied = the player changed their mind
        for (const k of ['code', 'state', 'error', 'error_code', 'error_description']) q.delete(k);
        history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + (/^#\//.test(location.hash) ? location.hash : ''));
      }
      return user;
    },
    // True once Google is switched on in Supabase, so the button never leads nowhere.
    async hasGoogle() {
      try { const r = await fetch(CONFIG.supabaseUrl + '/auth/v1/settings', { headers: { apikey: CONFIG.supabaseKey } }); return (await r.json()).external?.google === true; } catch { return false; }
    },
    // Leaves the page and comes back. The same verified email = the same account, with its partner and forest.
    async signInGoogle() {
      if (!navigator.onLine) fail('offline');
      const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
      if (error) fail('google');
    },
    async listRuns() { return []; },
    async saveRun() {},

    async listFinds() {
      const list = await call('forest_finds_list', { p_known: [...photos.keys()] });
      for (const f of list) { if (f.thumb) photos.set(f.id, f.thumb); f.thumb = photos.get(f.id) || null; }
      return list;
    },
    // The find gets its id here, so trying again after a lost answer does not save it twice.
    async recordFind(f) { f.id ||= crypto.randomUUID(); return call('forest_find_add', { p: f }); },
    async deleteFind(id) { await call('forest_find_delete', { p_id: id }); },
    async pretendFind({ plant, who, ...more }) { await own.recordFind({ ...more, plant_id: plant }); },

    openForest: (id, version) => call('forest_open', { p_id: id, p_version: version }),
    saveForest: o => call('forest_save', { p_id: o.id, p_version: o.version, p_state: o.state, p_device: o.device, p_seq: o.seq }),
    restartForest: id => call('forest_restart', { p_id: id })
  };
  const onlyInTests = {
    identify: undefined,                 // in the test you pick the plant from the list
    signUp: undefined,                   // accounts and partners are made in the live game
    async invite() { fail('pair_live'); },
    async accept() { fail('pair_live'); },
    async leave() { fail('pair_live'); },
    async getProfile() { const p = await liveProfile(); return { ...p, tutorial_done: false, ...mine() }; },
    async updateProfile(patch) { localStorage.setItem(MINE + live.user.id, JSON.stringify({ ...mine(), ...patch })); }
  };
  return Object.assign(live, own, CONFIG.forestTest ? onlyInTests : { hasGoogle: undefined });   // no Google button in the live game for now
}
