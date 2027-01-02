// App settings. The Supabase "publishable" key is safe to be public:
// the database rules (row level security) decide who can see what.
// Which game this is, decided by the address, so the same code can go everywhere:
//   'live'   = the real game (GitHub Pages): sign in, share one forest, Pl@ntNet recognises the photo.
//   'test'   = every other address (test site, your computer): no account, saved only on that phone, with
//              pretend walks and "Next day". It never goes online, so it can't touch the real forest.
//   'shared' = test tools plus a shared forest, only for the two-phone tests on a practice database.
const BUILD = globalThis.HV_BUILD || (globalThis.location?.hostname === 'adeoo.github.io' ? 'live' : 'test');

export const CONFIG = {
  appName: 'Herbário Vivo',
  version: '2.10.0' + (BUILD === 'live' ? '' : '-test'),
  forestTest: BUILD !== 'live',
  sharedForest: BUILD !== 'test',
  supabaseUrl: 'https://utjgzmxnyxiqgmtzaeta.supabase.co',
  supabaseKey: 'sb_publishable_zUR9aEYcxXPCTQ1BJsC_2w_Cu9gH2VP',
  // Plant identification. 'manual' = you pick the plant from the list.
  // Later: 'plantnet' (needs a free Pl@ntNet key kept on the server).
  identify: 'manual'
};
