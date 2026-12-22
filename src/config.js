// App settings. The Supabase "publishable" key is safe to be public:
// the database rules (row level security) decide who can see what.
export const CONFIG = {
  appName: 'Herbário Vivo',
  version: '2.0.0-test',
  // Forest test version: everything is saved only on this phone. It never talks to the
  // live accounts or the live database. Set to false only when the forest goes live.
  forestTest: true,
  supabaseUrl: 'https://utjgzmxnyxiqgmtzaeta.supabase.co',
  supabaseKey: 'sb_publishable_zUR9aEYcxXPCTQ1BJsC_2w_Cu9gH2VP',
  // Plant identification. 'manual' = you pick the plant from the list.
  // Later: 'plantnet' (needs a free Pl@ntNet key kept on the server).
  identify: 'manual'
};
