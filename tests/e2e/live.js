// The game as it is on the real address: Ana was already signed in with the older version, Pl@ntNet answers, no test tools.
//   POSTGREST=/path/to/postgrest node tests/e2e/live.js [--lang=en|pt]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { startDb, routeTo, token, PLAYERS, LIVE } from './shared-db.js';

const lang = (process.argv.find(a => a.startsWith('--lang=')) || '=en').split('=')[1], OUT = `test-results/live-${lang}`;
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const PORT = 9000 + Math.floor(Math.random() * 900), server = spawn(process.execPath, ['tools/serve.js', String(PORT)], { stdio: 'ignore' });
const db = await startDb(), problems = [];
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let n = 0, page, answer;
const shot = async t => { await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/${String(++n).padStart(2, '0')}-${t}.png` }); };
const step = async (name, fn) => { try { await fn(); console.log('✔', name); } catch (e) { console.log('✘', name, '\n   ', e.message.split('\n').slice(0, 6).join('\n    ')); problems.push(name); await shot('FAIL'); } };

const net = { on: true };
async function phone(who, hash = '', before) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 785 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block', geolocation: { latitude: -23.5614, longitude: -46.6566 }, permissions: ['geolocation'] });
  await ctx.route(/fonts\.|openfreemap/, r => r.abort()); await routeTo(db, ctx, net, []);
  await ctx.route(LIVE + '/functions/v1/identify', r => r.request().method() === 'OPTIONS' ? r.fallback() : r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: answer }));
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'mediaDevices', { value: undefined }));   // photos come from the phone's own camera app here; run.js tests the camera inside the game
  await ctx.addInitScript(([l, key, session]) => {
    window.HV_BUILD = 'live';
    if (localStorage.getItem('hv_lang')) return;
    localStorage.setItem('hv_lang', l); if (session) localStorage.setItem(key, session);
  }, [lang, `sb-${new URL(LIVE).host.split('.')[0]}-auth-token`, who && JSON.stringify({ access_token: token(who), refresh_token: 'x', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: PLAYERS[who], email: who + '@example.com' } })]);
  if (before) await ctx.addInitScript(before);
  const p = await ctx.newPage(); p.setDefaultTimeout(9000);
  p.on('pageerror', e => problems.push(e.message)); p.on('console', m => { if (/missing (text|icon)/.test(m.text())) problems.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/${hash}`); return p;
}
const forest = () => page.evaluate(() => JSON.parse(JSON.stringify(window.HV.S.forest)));
const go = h => page.evaluate(x => { location.hash = x; }, h);
const photo = async a => { answer = a; await page.locator('.tabs a.find').tap(); await page.setInputFiles('#cam', 'tests/e2e/leaf.png'); };

page = await phone('ana');
await step('still signed in from the older version: straight to the new story, no login', async () => {
  await page.waitForSelector('.slides'); await shot('story'); await page.locator('#skip').tap(); await page.waitForSelector('.seed');
  assert.equal(await page.locator('.testbar').count(), 0); await shot('forest');
  await page.reload(); await page.waitForSelector('.seed'); assert.equal(await page.locator('.slides').count(), 0, 'the story is told once');
});
await step('a photo is recognised by itself and gives its card, seeds and stamp', async () => {
  await photo({ results: [{ name: 'Eugenia uniflora', score: 0.81, common: 'Pitanga' }], organ: 'fruit', native: { native: true } });
  await page.locator('#go').tap(); await page.waitForSelector('.reveal .sticker'); await shot('found'); assert.equal(await page.locator('#stage').count(), 0);
  const f = await forest(); assert.ok(f.pages.pitanga.st.fr); assert.equal(f.found.length, 1); assert.equal(db.sql('select plant_id from forest_finds'), 'pitanga'); assert.equal(db.sql('select count(*) from finds'), '0');
});
await step('a photo of bark, and a plant without a card, work too', async () => {
  await photo({ results: [{ name: 'Tibouchina granulosa', score: 0.6 }, { name: 'Pleroma granulosum', score: 0.5 }], organ: 'bark', native: { native: true } });
  await page.waitForSelector('#go, .reveal'); if (await page.locator('#note').count()) await page.locator('#go').tap(); await page.waitForSelector('.reveal .stack'); await shot('bark');
  await photo({ results: [{ name: 'Rosa chinensis', score: 0.7, common: 'Rosa' }], organ: 'flower', native: { native: false } }); await page.waitForSelector('.reveal .stack'); await shot('traveller'); assert.equal(db.sql("select name from forest_finds where plant_id = 'other'"), 'Rosa chinensis|Rosa'); assert.ok(!(await page.locator('.reveal').textContent()).includes('|'));
  await go('#/album'); await page.locator('[data-tab="trees"]').tap(); await page.waitForSelector('.otherrows'); assert.match(await page.locator('.otherrows').textContent(), /^Rosa$/);
});
await step('the phone slept behind the camera and the first location try failed: it asks again', async () => {
  await page.evaluate(() => { const g = navigator.geolocation, real = g.getCurrentPosition.bind(g); let n = 0; g.getCurrentPosition = (ok, no, o) => (++n <= 2 ? setTimeout(() => no({ code: 3 }), 50) : real(ok, no, o)); });
  answer = { results: [{ name: 'Eugenia uniflora', score: 0.8 }], organ: 'leaf', native: { native: true } };
  await page.locator('.tabs a.find').tap(); await page.waitForSelector('#takebtn'); await page.waitForTimeout(400);
  await page.setInputFiles('#cam', 'tests/e2e/leaf.png'); await page.waitForSelector('.reveal .stack');
  assert.equal(db.sql("select count(*) from forest_finds where plant_id = 'pitanga' and lat is not null"), '2');
});
await step('a plant found together: its Dupla card is open, with the picture you have now until its own is painted', async () => {
  db.sql(`update forests set state = replace(state::text, '"k":"c"', '"k":"ct"')::json, version = version + 1`);
  await page.waitForFunction(() => window.HV.S.forest.found.some(o => o.k === 'ct'), null, { timeout: 25000 }); await go('#/album/quaresmeira'); await page.waitForSelector('.sticker.dupla');
  await page.locator('.sticker.dupla').scrollIntoViewIfNeeded(); await shot('dupla'); assert.match(await page.locator('.sticker.dupla img').first().getAttribute('src'), /quaresmeira-(broto|dupla)/);
});
await step('settings: name is saved online, no test tools', async () => {
  await go('#/settings'); await page.waitForSelector('#leave'); assert.equal(await page.locator('#tereset').count(), 0); await shot('settings');
  await page.fill('#nm', 'Aninha'); await page.locator('#nmsave').tap(); await page.waitForTimeout(500); assert.equal(db.sql(`select name from profiles where id = '${PLAYERS.ana}'`), 'Aninha');
});
await step('stop playing together: an own forest starts, the shared one stays for the partner', async () => {
  await page.locator('#leave').tap(); await page.locator('#mbox [data-k]').first().tap();
  await page.waitForFunction(() => !window.HV.S.pairState.pair); await go('#/forest');
  const count = () => db.sql('select count(*) from forests where archived_at is null');
  for (let i = 0; i < 50 && count() !== '2'; i++) await page.waitForTimeout(500);
  assert.equal(count(), '2'); assert.equal((await forest()).found.length, 2, 'own finds count in the own forest');
});
await step('invite again and accept: both land in the same new forest', async () => {
  await go('#/settings'); await page.fill('#pemail', 'bia@example.com'); await page.locator('#psend').tap(); await page.waitForSelector('#chg'); await shot('invited');
  const ana = page; page = await phone('bia'); await page.waitForSelector('.slides'); await page.locator('#skip').tap(); await page.locator('[data-accept2]').tap(); await page.waitForSelector('.seed');
  const ids = []; await page.waitForTimeout(6000);
  await ana.evaluate(() => { location.hash = '#/forest'; }); await ana.waitForTimeout(6000);
  for (const p of [ana, page]) ids.push(await p.evaluate(() => window.HV.S.forest.found.length)); await shot('together-again');
  assert.equal(db.sql("select count(*) from forests f join pairs p on p.id = f.pair_id where p.status = 'active'"), '1');
  await ana.evaluate(() => window.HV.S.api.getPairState()); assert.deepEqual(ids, [2, 2], 'both see the finds');
});
await step('a new player sees sign up, and can play without an account and come back', async () => {
  page = await phone(null); await page.waitForSelector('[data-m="signup"].on'); await shot('welcome'); assert.equal(await page.locator('#google').count(), 0);
  await page.locator('#demo').tap(); await page.waitForSelector('.slides'); await page.locator('#skip').tap(); await page.waitForSelector('.seed'); await shot('no-account');
  await page.locator('#leave-demo').tap(); await page.waitForSelector('#f'); assert.equal(await page.evaluate(() => window.HV.S.api.kind), 'online');
});
await step('a phone stuck between the two: the sign-in form always reaches the real accounts', async () => {
  await page.evaluate(() => localStorage.setItem('hv_mode', 'demo')); await page.reload(); await page.waitForFunction(() => window.HV?.S.api?.kind === 'online' && document.querySelector('#f'));
});
await step('sign up with an email that has an account: the right password signs in, a wrong one moves to sign in with everything kept', async () => {
  await page.fill('[name=name]', 'Bia'); await page.fill('[name=email]', 'bia@example.com'); await page.fill('[name=password]', 'wrong-one'); await page.locator('#go').tap();
  await page.waitForSelector('[data-m="signin"].on'); assert.notEqual(await page.textContent('#err'), ''); assert.equal(await page.inputValue('[name=email]'), 'bia@example.com'); assert.equal(await page.inputValue('[name=password]'), 'wrong-one'); await shot('has-an-account');
  await page.locator('[data-m="signup"]').tap(); assert.equal(await page.inputValue('[name=email]'), 'bia@example.com'); await page.fill('[name=name]', 'Bia'); await page.fill('[name=password]', 'floresta1'); await page.locator('#go').tap();
  await page.waitForSelector('.tabs, .slides'); assert.equal(await page.evaluate(() => window.HV.S.user.email), 'bia@example.com'); assert.equal(net.signups, 2);
});
await step('the game on an iPhone home screen opens on sign in, and signing in works', async () => {
  page = await phone(null, '', () => { Object.defineProperty(navigator, 'standalone', { value: true }); }); await page.waitForSelector('[data-m="signin"].on'); await shot('installed');
  await page.fill('[name=email]', 'bia@example.com'); await page.fill('[name=password]', 'floresta1'); await page.locator('#go').tap(); await page.waitForSelector('.tabs, .slides'); await page.reload(); await page.waitForSelector('.tabs, .slides');
});
await step('the link from the "Forgot password?" email: type a new password, and you are in', async () => {
  page = await phone(null, `#access_token=${token('bia')}&expires_in=3600&refresh_token=x&token_type=bearer&type=recovery`); await page.waitForSelector('#pwf'); await shot('new-password');
  assert.equal(await page.inputValue('#pwf [name=username]'), 'bia@example.com'); assert.ok(!page.url().includes('access_token'));
  await page.fill('#pwf [name=password]', '123'); await page.locator('#pwf [type=submit]').tap(); assert.notEqual(await page.textContent('#pwerr'), ''); assert.equal(net.password, undefined);
  await page.fill('#pwf [name=password]', 'floresta1'); await page.locator('#pwf [type=submit]').tap(); await page.waitForSelector('.tabs'); assert.equal(net.password, 'floresta1');
  await page.reload(); await page.waitForSelector('.tabs'); assert.equal(await page.locator('#pwf').count(), 0, 'asked once');
});
await step('settings: change the password without the old one', async () => {
  await go('#/settings'); await page.locator('#pw').tap(); await page.locator('#pwshow').tap(); await page.fill('#pwf [name=password]', 'floresta2'); await shot('change-password'); await page.locator('#pwf [type=submit]').tap();
  await page.waitForSelector('.toast'); await shot('settings-password'); assert.equal(net.password, 'floresta2'); assert.equal(await page.locator('#modal.on').count(), 0);
});
await step('an old link says so', async () => {
  page = await phone(null, '#error=access_denied&error_code=otp_expired&error_description=x'); await page.waitForSelector('#forgot'); assert.notEqual(await page.textContent('#err'), ''); await shot('old-link');
});

await browser.close(); server.kill(); db.stop();
if (problems.length) { console.log('\nProblems:\n- ' + [...new Set(problems)].join('\n- ')); process.exit(1); }
console.log(`\nAll good. Screenshots: ${OUT}`);
