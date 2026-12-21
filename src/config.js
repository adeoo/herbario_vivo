// App settings. The Supabase "publishable" key is safe to be public:
// the database rules (row level security) decide who can see what.
export const CONFIG = {
  appName: 'Herbário Vivo',
  version: '1.3.0',
  supabaseUrl: 'https://utjgzmxnyxiqgmtzaeta.supabase.co',
  supabaseKey: 'sb_publishable_zUR9aEYcxXPCTQ1BJsC_2w_Cu9gH2VP',
  // Plant identification. 'manual' = you pick the plant from the list.
  // Later: 'plantnet' (needs a free Pl@ntNet key kept on the server).
  identify: 'manual'
};
