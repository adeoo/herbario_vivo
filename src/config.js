// App settings. The Supabase "publishable" key is safe to be public:
// the database rules (row level security) decide who can see what.
export const CONFIG = {
  appName: 'Herbário Vivo',
  version: '2.1.0-test',
  // Forest test version. Set to false only when the forest goes live.
  forestTest: true,
  // true = you sign in and share one forest with your partner, saved in the forest's own tables
  // (supabase/shared-forest.sql). It never changes anything the live game uses.
  // false, or "try it without an account" = one player, saved only on this phone, never online.
  sharedForest: true,
  supabaseUrl: 'https://utjgzmxnyxiqgmtzaeta.supabase.co',
  supabaseKey: 'sb_publishable_zUR9aEYcxXPCTQ1BJsC_2w_Cu9gH2VP',
  // Plant identification. 'manual' = you pick the plant from the list.
  // Later: 'plantnet' (needs a free Pl@ntNet key kept on the server).
  identify: 'manual'
};
