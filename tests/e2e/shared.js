// Two phones, one shared forest: Ana (Android) and Bia (iPhone) play at the same time on a practice database.
//   POSTGREST=/path/to/postgrest node tests/e2e/shared.js [--lang=en|pt]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { startDb, rpc, routeTo } from './shared-db.js';

const lang = (process.argv.find(a => a.startsWith('--lang=')) || '=en').split('=')[1], OUT = `test-results/shared-${lang}`;
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const PORT = 9000 + Math.floor(Math.random() * 900), server = spawn(process.execPath, ['tools/serve.js', String(PORT)], { stdio: 'ignore' });
const db = await startDb(), problems = [];
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let ana, bia, stuck = false;   // after a failure on the phones the later steps mean nothing
const step = async (name, fn) => { if (stuck) return; try { await fn(); console.log('✔', name); } catch (e) { console.log('✘', name, '\n   ', e.message.split('\n').slice(0, 6).join('\n    ')); problems.push(name); stuck = !!ana; for (const p of [ana, bia]) await p?.shot('FAIL-' + name.replace(/\W+/g, '_').slice(0, 40)); } };

// ---------- the database alone ----------
const PHOTO = 'data:image/jpeg;base64,' + 'x'.repeat(1200), F1 = { v: 3, trees: [] };
await step('nobody without an account gets in, and nobody reads the tables directly', async () => {
  for (const [fn, a] of [['forest_open', {}], ['forest_save', { p_id: null, p_version: 0, p_state: F1, p_device: 'd', p_seq: 1 }], ['forest_finds_list', {}], ['forest_find_add', { p: {} }], ['forest_restart', { p_id: null }], ['forest_find_delete', { p_id: null }]]) assert.ok([401, 403].includes((await rpc(db, null, fn, a)).status), fn);
  assert.ok((await rpc(db, 'ana', 'forest_mine')).status >= 400, 'internal function');
  const { token } = await import('./shared-db.js');
  for (const t of ['forests', 'forest_finds']) for (const who of [null, 'ana']) assert.ok([401, 403].includes((await fetch(`${db.url}/${t}`, { headers: who ? { authorization: 'Bearer ' + token(who) } : {} })).status), t);
});
await step('two saves at the very same moment: exactly one wins, the other gets the newest forest', async () => {
  const first = await Promise.all(['ana', 'bia'].map((w, i) => rpc(db, w, 'forest_save', { p_id: null, p_version: 0, p_state: { ...F1, by: w }, p_device: 'd' + i, p_seq: 1 })));
  assert.equal(first.filter(r => r.data.ok).length, 1); const id = first[0].data.id; assert.equal(first[1].data.id, id);
  let v = 1; for (let k = 0; k < 15; k++) { const r = await Promise.all(['ana', 'bia'].map((w, i) => rpc(db, w, 'forest_save', { p_id: id, p_version: v, p_state: { ...F1, k, w }, p_device: 'd' + i, p_seq: k + 2 }))); assert.equal(r.filter(o => o.data.ok).length, 1); const lose = r.find(o => !o.data.ok).data; v++; assert.equal(lose.version, v); assert.equal(lose.state.k, k); }
});
await step('a stranger sees nothing and cannot touch the forest, even knowing its number', async () => {
  const id = (await rpc(db, 'ana', 'forest_open')).data.id, before = db.sql('select version from forests');
  assert.equal((await rpc(db, 'eve', 'forest_open', { p_id: id, p_version: 1 })).data.id, null);
  assert.equal((await rpc(db, 'eve', 'forest_save', { p_id: id, p_version: +before, p_state: { v: 9 }, p_device: 'e', p_seq: 1 })).data.id, null);
  await rpc(db, 'eve', 'forest_restart', { p_id: id });
  assert.equal(db.sql('select version from forests where archived_at is null'), before);
  await rpc(db, 'ana', 'forest_find_add', { p: { id: '10000000-0000-4000-8000-000000000001', plant_id: 'pitanga', lat: -23.5, lng: -46.6, thumb: PHOTO } });
  assert.equal((await rpc(db, 'eve', 'forest_finds_list')).data.length, 0); await rpc(db, 'eve', 'forest_find_delete', { p_id: '10000000-0000-4000-8000-000000000001' });
  assert.ok((await rpc(db, 'eve', 'forest_find_add', { p: { id: '10000000-0000-4000-8000-000000000001', plant_id: 'pitanga', thumb: PHOTO } })).status >= 400);
  assert.equal((await rpc(db, 'bia', 'forest_finds_list')).data.length, 1);
});
await step('an older game cannot overwrite a newer forest, and broken data is refused', async () => {
  const { id, version } = (await rpc(db, 'ana', 'forest_open')).data;
  for (const p_state of [{ v: 2 }, {}, [], null]) assert.ok((await rpc(db, 'ana', 'forest_save', { p_id: id, p_version: version, p_state, p_device: 'd', p_seq: 99 })).status >= 400);
});
await step('photos at the same second and place count as together, on both sides; sending twice saves once', async () => {
  for (let k = 0; k < 8; k++) {
    const p = i => ({ p: { id: `20000000-0000-4000-8000-0000000000${k}${i}`, plant_id: 'embauba', lat: -23.4 + k / 100, lng: -46.6 + i * 0.0002, thumb: PHOTO } });
    await Promise.all([rpc(db, 'ana', 'forest_find_add', p(0)), rpc(db, 'bia', 'forest_find_add', p(1))]); await rpc(db, 'ana', 'forest_find_add', p(0));
  }
  const l = (await rpc(db, 'ana', 'forest_finds_list')).data.filter(f => f.plant_id === 'embauba'); assert.equal(l.length, 16); assert.ok(l.every(f => f.together));
  assert.ok((await rpc(db, 'ana', 'forest_finds_list', { p_known: l.map(f => f.id) })).data.filter(f => f.plant_id === 'embauba').every(f => f.thumb === null));
});
db.sql('delete from forests; delete from forest_finds');
const liveRows = () => db.sql('select (select json_agg(p order by id) from profiles p), (select json_agg(p) from pairs p), (select count(*) from finds), (select count(*) from clareira_runs)');
const liveBefore = liveRows();

// ---------- two phones ----------
async function phone(name, view) {
  const net = { on: true }, seen = [], ctx = await browser.newContext({ viewport: view, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: lang === 'pt' ? 'pt-BR' : 'en-GB', geolocation: { latitude: -23.5614, longitude: -46.6566 }, permissions: ['geolocation'] });
  await ctx.route(/fonts\.|openfreemap/, r => r.abort()); await routeTo(db, ctx, net, seen);
  await ctx.addInitScript(l => { if (!localStorage.getItem('hv_lang')) localStorage.setItem('hv_lang', l); }, lang);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'mediaDevices', { value: undefined }));   // photos come from the phone's own camera app here; run.js tests the camera inside the game
  await ctx.addInitScript(() => { window.HV_BUILD = 'shared'; });
  const page = await ctx.newPage(); page.setDefaultTimeout(9000); let n = 0;
  page.on('pageerror', e => problems.push(`${name}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && process.env.VERBOSE) console.log('   ', name, m.text()); if (/missing (text|icon)/.test(m.text())) problems.push(m.text()); });
  await page.goto(`http://localhost:${PORT}/`);
  const p = {
    name, page, net, seen, F: () => page.evaluate(() => JSON.parse(JSON.stringify(window.HV.S.forest))),
    shot: async t => { await page.waitForTimeout(350); await page.screenshot({ path: `${OUT}/${name}-${String(++n).padStart(2, '0')}-${t}.png` }); },
    tap: async (x, y) => { const at = await page.evaluate(([x, y]) => { const c = document.getElementById('fc'), r = document.getElementById('fw').getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(c).transform); return [r.left + m.e + 60 * (x + y / 2) * m.a, r.top + m.f + 42 * y * m.a]; }, [x, y]); await page.touchscreen.tap(...at); await page.waitForTimeout(80); },
    seed: k => page.locator(`[data-seed="${k}"]`).tap(),
    ok: async () => { while (await page.locator('#modal.on [data-k]').count()) { await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(150); } },
    until: (fn, arg) => page.waitForFunction(fn, arg, { timeout: 12000 })
  };
  return p;
}
const trees = n => [k => window.HV.S.forest.trees.length === k, n];
[ana, bia] = await Promise.all([phone('ana', { width: 412, height: 785 }), phone('bia', { width: 390, height: 664 })]);
const equal = async () => { const pick = f => ({ t: f.trees.map(t => [t.p, t.x, t.y, t.grown]), b: f.bag, h: f.honey, d: f.day, s: f.seen, k: f.deck, l: f.lands }); for (let i = 0; ; i++) { const [a, b] = await Promise.all([ana.F(), bia.F()]); try { assert.deepEqual(pick(a), pick(b)); return a; } catch (e) { if (i > 24) throw e; await new Promise(r => setTimeout(r, 500)); } } };

await step('both sign in with the account they already have', async () => {
  await ana.page.waitForSelector('#f'); await ana.shot('sign-in'); assert.equal(await ana.page.locator('[data-m]').count(), 0);
  await Promise.all([ana, bia].map(async p => { await p.page.fill('[name=email]', p.name + '@example.com'); await p.page.fill('[name=password]', 'secret1'); await p.page.locator('#go').tap(); await p.page.waitForSelector('.slides'); await p.page.locator('#skip').tap(); await p.page.waitForSelector('.seed'); }));
  const f = await equal(); assert.equal(db.sql('select count(*) from forests'), '1'); assert.equal(f.bag['pitanga:c'], 1);
  // more seeds, so there is enough to plant in this test
  db.sql(`update forests set state = jsonb_set(state::jsonb, '{bag}', '{"pitanga:c":3,"ipe-amarelo:c":3,"quaresmeira:c":3,"jeriva:c":2}')::json, version = version + 1`);
  await Promise.all([ana, bia].map(p => p.until(() => window.HV.S.forest.bag['pitanga:c'] === 3)));
});
await step('one plants, the other sees it without touching anything', async () => {
  await ana.seed('pitanga:c'); await ana.tap(0, 0); await bia.until(...trees(1)); await bia.page.waitForSelector('.tree'); await bia.shot('sees-partners-tree'); await equal();
});
await step('both plant at the same moment on different tiles', async () => {
  await bia.seed('pitanga:c'); await Promise.all([ana.tap(1, 0), bia.tap(0, 1)]); await Promise.all([ana.until(...trees(3)), bia.until(...trees(3))]); const f = await equal(); assert.equal(f.bag['pitanga:c'] || 0, 0);
});
await step('both plant at the same moment on the SAME tile: one tree, and the other player is told', async () => {
  const said = p => p.page.evaluate(() => new Promise(r => { const o = new MutationObserver(() => { const el = document.querySelector('.toast'); if (el) { o.disconnect(); r(el.textContent); } }); o.observe(document.body, { childList: true }); setTimeout(() => { o.disconnect(); r(null); }, 9000); }));
  await ana.seed('ipe-amarelo:c'); await bia.seed('ipe-amarelo:c'); const talk = Promise.all([said(ana), said(bia)]);
  await Promise.all([ana.tap(-1, 1), bia.tap(-1, 1)]); await new Promise(r => setTimeout(r, 1500)); await Promise.all([ana.shot('same-tile'), bia.shot('same-tile')]);
  const f = await equal(); assert.equal(f.trees.length, 4); assert.equal(f.bag['ipe-amarelo:c'], 2); assert.equal((await talk).filter(Boolean).length, 1);
  for (const p of [ana, bia]) if (await p.page.locator('.seed.on').count()) await p.page.locator('.seed.on').tap();
});
await step('a new morning: one day passes, and both get the letter', async () => {
  const d = (await ana.F()).day; await ana.page.locator('#te-day').tap(); await Promise.all([ana, bia].map(p => p.page.waitForSelector('#modal.on .letterhead'))); await bia.shot('same-letter');
  await Promise.all([ana.ok(), bia.ok()]); const f = await equal(); assert.equal(f.day, d + 1); assert.deepEqual(f.seen, ['sabia']);
});
await step('no internet: planting still works, waits, and arrives later next to the partner\'s trees', async () => {
  const n = (await equal()).trees.length; bia.net.on = false;
  await bia.seed('jeriva:c'); await bia.tap(-1, 0); await bia.page.waitForSelector('.toast'); await bia.shot('no-internet'); await ana.seed('jeriva:c'); await ana.tap(0, -1); await new Promise(r => setTimeout(r, 1500));
  assert.equal((await bia.F()).trees.length, n + 1); assert.equal((await ana.F()).trees.length, n + 1);
  bia.net.on = true; await Promise.all([ana.until(...trees(n + 2)), bia.until(...trees(n + 2))]); await equal();
});
await step('no internet, and the game was closed before it could save: nothing is lost', async () => {
  const n = (await equal()).trees.length; bia.net.on = false; if (!(await bia.page.locator('.seed.on').count())) await bia.seed('jeriva:c'); await bia.tap(1, -1); await bia.page.waitForTimeout(600);
  await bia.page.reload(); await bia.page.waitForSelector('.seed'); assert.equal((await bia.F()).trees.length, n + 1); await bia.shot('reopened-offline'); bia.net.on = true; await ana.until(...trees(n + 1)); await equal();
});
await step('a real find: the finder sees the seeds, the partner gets the photo, the basket and the card', async () => {
  await ana.page.locator('.tabs a.find').tap(); await ana.page.setInputFiles('#cam', 'tests/e2e/leaf.png'); await ana.page.locator('[data-pick="sibipiruna"]').tap(); await ana.page.locator('#go').tap(); await ana.page.waitForSelector('.reveal .sticker'); await ana.shot('find');
  await bia.page.locator('a[href="#/album"]').tap(); await bia.until(() => window.HV.S.finds.length === 1 && window.HV.S.forest.bag['sibipiruna:c'] > 0); await bia.page.waitForTimeout(400); await bia.shot('album');
  // Bia finds the same tree a moment later: found together
  await bia.page.locator('.tabs a.find').tap(); await bia.page.setInputFiles('#cam', 'tests/e2e/leaf.png'); await bia.page.locator('[data-pick="sibipiruna"]').tap(); await bia.page.locator('#go').tap(); await bia.page.waitForSelector('.reveal .sticker'); await bia.shot('find-together');
  const f = await equal(); assert.equal(f.bag['sibipiruna:t'], 2, 'one twin seed each'); assert.equal(f.bag['sibipiruna:c'], undefined); await ana.until(() => window.HV.S.finds.length === 2 && window.HV.S.finds.every(x => x.thumb));
});
await step('deck and week follow the partner', async () => {
  await Promise.all([ana, bia].map(p => p.page.evaluate(() => { location.hash = '#/album/sibipiruna'; }))); await ana.page.locator('#deck').tap(); await bia.until(() => window.HV.S.forest.deck.includes('sibipiruna')); await bia.page.waitForTimeout(300);
  assert.equal(await ana.page.locator('#deck').textContent(), await bia.page.locator('#deck').textContent()); await equal();
});
await step('a plant both photographed before it had a card: each one wakes it up, and the seed comes once', async () => {
  for (const [i, w] of ['ana', 'bia'].entries()) assert.ok((await rpc(db, w, 'forest_find_add', { p: { id: `30000000-0000-4000-8000-00000000000${i}`, plant_id: 'other', group: 'native', name: 'Psidium cattleyanum|Araçá', lat: -23.55, lng: -46.65, thumb: PHOTO } })).status < 300);
  await Promise.all([ana, bia].map(async p => { await p.page.evaluate(() => { location.hash = '#/forest'; }); await p.page.reload(); await p.page.waitForSelector('#wk-go'); }));
  await ana.shot('asleep'); await ana.page.locator('#wk-go').tap(); await ana.page.waitForSelector('[data-go="plant"]'); await ana.shot('awake'); await ana.page.locator('[data-go="close"]').tap();
  await bia.until(() => window.HV.S.forest.woken.araca?.length === 1); await bia.page.locator('#wk-go').tap(); await bia.page.waitForSelector('[data-go="close"]'); await bia.shot('partner-awake'); assert.equal(await bia.page.locator('[data-go="plant"]').count(), 0); await bia.page.locator('[data-go="close"]').tap();
  await ana.until(() => window.HV.S.forest.woken.araca.length === 2);
  const f = await equal(); assert.equal(f.bag['araca:t'], 1, 'one twin seed for the two'); assert.equal(f.woken.araca.length, 2); assert.deepEqual(f.sleep, {});
  await ana.page.reload(); await ana.page.waitForSelector('.seed'); await ana.page.waitForTimeout(900); assert.equal(await ana.page.locator('#wk-go').count(), 0, 'only once');
  assert.ok(await ana.page.evaluate(() => window.HV.S.finds.filter(q => q.plant_id === 'araca' && q.together).length === 2));
});
await step('start over: both get a new forest, and the old one is kept hidden', async () => {
  await ana.page.evaluate(() => { location.hash = '#/settings'; }); await ana.page.waitForSelector('#tereset'); await ana.shot('settings'); await ana.page.locator('#tereset').tap(); await ana.page.waitForSelector('#modal.on'); await ana.shot('start-over'); await ana.page.locator('#mbox [data-k]').first().tap();
  await bia.until(...trees(0)); await ana.page.waitForSelector('.tabs'); await ana.until(...trees(0)); await equal(); assert.equal(db.sql('select count(*) || \'/\' || count(archived_at) from forests'), '2/1'); assert.equal((await bia.F()).found.length, 0);
});
await step('without an account the game stays on the phone, and you can come back', async () => {
  await ana.page.evaluate(() => { location.hash = '#/settings'; }); await ana.page.waitForSelector('#out'); await ana.page.locator('#out').tap(); await ana.page.waitForSelector('#demo'); await ana.page.locator('#demo').tap(); await ana.page.waitForSelector('.slides'); const calls = ana.seen.length;
  await ana.page.locator('#skip').tap(); await ana.page.waitForSelector('.seed'); await ana.page.waitForTimeout(5000); assert.equal(ana.seen.length, calls, 'never online'); await ana.page.evaluate(() => { location.hash = '#/settings'; }); await ana.page.waitForSelector('#out'); await ana.shot('settings-alone'); await ana.page.locator('#out').tap(); await ana.page.waitForSelector('#f');
});
await step('Continue with Google: hidden until it is switched on, then the same account and forest', async () => {
  const p = ana.page, open = async who => { ana.net.google = who; await p.reload(); await p.waitForSelector('#f'); if (who) await p.waitForSelector('#google'); };
  await open(null); await p.waitForTimeout(500); assert.equal(await p.locator('#google').count(), 0);
  await open('cancel'); await ana.shot('google'); await p.locator('#google').tap(); await p.waitForSelector('#google:enabled'); assert.equal(await p.locator('#err').textContent(), ''); assert.ok(!p.url().includes('error'));
  await open('error'); await p.locator('#google').tap(); await p.waitForFunction(() => document.getElementById('err')?.textContent && document.getElementById('google')); await ana.shot('google-error'); assert.ok(!p.url().includes('error'));
  ana.net.google = 'ana'; await p.locator('#google').tap(); await p.waitForSelector('.tabs, .slides'); assert.ok(!p.url().includes('code='), p.url()); assert.equal(ana.net.asked.code_challenge_method?.toLowerCase(), 's256'); assert.equal(ana.net.asked.provider, 'google');
  await p.evaluate(() => { location.hash = '#/forest'; }); await p.waitForSelector('.seed'); await equal(); await p.reload(); await p.waitForSelector('.seed');
});
await step('the live game\'s tables did not change at all', async () => {
  assert.equal(liveRows(), liveBefore); const writes = [...ana.seen, ...bia.seen].filter(s => !/^GET|\/rpc\/forest_|\/auth\/v1\/(token|logout|authorize)/.test(s)); assert.deepEqual(writes, []);
});

await browser.close(); server.kill(); db.stop();
if (problems.length) { console.log('\nProblems:\n- ' + [...new Set(problems)].join('\n- ')); process.exit(1); }
console.log(`\nAll good. Screenshots: ${OUT}`);
