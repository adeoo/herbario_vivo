// End-to-end playtest of the forest test version in a real Chrome, phone-sized, with real taps.
// Checks the main flows, saves screenshots to test-results/, and checks that the live database is never called.
//   node tests/e2e/run.js [--device=iphone|android|small] [--lang=en|pt] [--file=path/to/one-file-build.html]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1];
const DEVICES = {
  iphone: { viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' },
  android: { viewport: { width: 412, height: 785 }, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36' },
  small: { viewport: { width: 360, height: 600 }, deviceScaleFactor: 2 }
};
const device = arg('device') || 'iphone', lang = arg('lang') || 'en', file = arg('file'), url = arg('url');   // --url tests a page that is already online or served elsewhere
const OUT = `test-results/${device}-${lang}${file ? '-file' : ''}`;
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const PORT = 8000 + Math.floor(Math.random() * 1900);
const server = file || url ? null : spawn(process.execPath, ['tools/serve.js', String(PORT)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 600));
const URL_ = url || (file ? 'file://' + path.resolve(file) : `http://localhost:${PORT}/`);

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {}) });
const ctx = await browser.newContext({ ...DEVICES[device], isMobile: true, hasTouch: true, ignoreHTTPSErrors: true, geolocation: { latitude: -23.5614, longitude: -46.6566 }, permissions: ['geolocation'], locale: lang === 'pt' ? 'pt-BR' : 'en-GB' });
const page = await ctx.newPage(); page.setDefaultTimeout(10000);
const problems = [];
page.on('pageerror', e => problems.push('page error: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/favicon|404|ERR_|Failed to load/.test(m.text())) problems.push('console: ' + m.text()); if (/missing (text|icon)/.test(m.text())) problems.push(m.text()); });
page.on('request', r => { if (/supabase\.co/.test(r.url())) problems.push('called the live database: ' + r.url()); });
let n = 0;
const shot = async name => { await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/${String(++n).padStart(2, '0')}-${name}.png` }); };
const step = async (name, fn) => { try { await fn(); console.log('✔', name); } catch (e) { console.log('✘', name, '\n   ', e.message.split('\n')[0]); problems.push(name + ': ' + e.message.split('\n')[0]); await shot('FAIL-' + name.replace(/\W+/g, '_')); await page.evaluate(() => document.getElementById('modal').classList.remove('on')); } };
const noOverflow = async () => { const w = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(w[0] <= w[1] + 1, `page is wider than the screen (${w[0]} > ${w[1]})`); };
const F = () => page.evaluate(() => JSON.parse(JSON.stringify(window.HV.S.forest)));
// a real tap in the middle of a tile
const tapSq = async (x, y) => {
  const p = await page.evaluate(([x, y]) => { const c = document.getElementById('fc'), r = document.getElementById('fw').getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(c).transform); return [r.left + m.e + 60 * (x + y / 2) * m.a, r.top + m.f + 42 * y * m.a]; }, [x, y]);
  await page.touchscreen.tap(...p); await page.waitForTimeout(120);
};
const seed = k => page.locator(`[data-seed="${k}"]`).tap();
const ok = async () => { while (await page.locator('#modal.on [data-k]').count()) { await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(150); } };
const nextDay = async () => { await page.locator('#te-day').tap(); await page.waitForTimeout(350); };
const walk = async (plant, who) => { await page.locator('#te-walk').tap(); await page.locator(`[data-w="${plant}"]`).tap(); await page.locator(`[data-who="${who}"]`).tap(); await page.waitForTimeout(500); };

await page.addInitScript(l => { if (!localStorage.getItem('hv_lang')) localStorage.setItem('hv_lang', l); }, lang);
await page.goto(URL_);

await step('starts without an account, with a short tutorial', async () => {
  await page.waitForSelector('.slides');
  for (let i = 0; i < 5; i++) { if (i === 1 || i === 3) await shot('tutorial-' + (i + 1)); await noOverflow(); await page.locator('#next').tap(); }
  await page.waitForSelector('.seed'); await shot('forest-start'); await noOverflow();
  assert.equal(await page.locator('.seed').count(), 4);
});
await step('closed land explains itself', async () => {
  await tapSq(3, -2); await page.waitForSelector('#modal.on'); await shot('land-closed'); assert.equal(await page.locator('#mbox [data-k]').count(), 1, 'only a close button'); await ok();
});
await step('plant 3 fruit trees side by side: the third shows a paw', async () => {
  await seed('pitanga:c'); await tapSq(0, 0); await tapSq(1, 0);
  assert.ok(await page.locator('.cell.good').count() > 0); await shot('paw-hint');
  await tapSq(9, 9); assert.equal((await F()).trees.length, 2, 'tap outside plants nothing');
  await tapSq(0, 1); assert.equal((await F()).trees.length, 3); await shot('sprouts');
});
await step('next day: they grow and the thrush moves in', async () => {
  await nextDay(); await page.waitForSelector('#modal.on .animal-big'); await shot('new-animal'); await ok();
  assert.equal((await F()).homes.length, 1);
});
await step('strong seeds grow at once; honey grows a sprout', async () => {
  await seed('quaresmeira:s'); await tapSq(-2, 3); await tapSq(-1, 1); assert.ok((await F()).trees.at(-1).grown);
  await tapSq(-1, 2); await ok(); assert.ok((await F()).seen.includes('tatu'));
  await seed('ipe-amarelo:c'); await tapSq(0, 3); await seed('ipe-amarelo:c'); await tapSq(0, 3); await shot('tree-sheet');
  const h = (await F()).honey; await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(200); await ok();
  const f = await F(); assert.equal(f.honey, h - 1); assert.ok(f.trees.at(-1).grown);
});
await step('gifts can be collected the next day', async () => {
  await nextDay(); await ok(); await page.waitForSelector('#collect:not([hidden])'); await shot('gifts');
  await page.locator('#collect').tap(); await page.waitForTimeout(200); await shot('collected');
  assert.equal(await page.locator('#collect:not([hidden])').count(), 0); assert.ok((await F()).homes.every(h => !h.gift));
});
await step('dig up gives the seed back', async () => {
  const b = await F(); await tapSq(0, 3); await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(200); await ok();
  const a = await F(); assert.equal(a.trees.length, b.trees.length - 1); assert.equal(a.bag['ipe-amarelo:c'], (b.bag['ipe-amarelo:c'] || 0) + 1);
});
await step('pretend walks: one, both, together, and an air plant', async () => {
  await page.locator('#te-walk').tap(); await shot('pretend-walk'); await page.locator('#cl').tap();
  await walk('paineira', 'both'); await walk('paineira', 'partner'); await walk('cravo-do-mato', 'me'); await walk('embauba', 'together');
  const f = await F(); assert.equal(f.bag['paineira:c'], 3); assert.equal(f.bag['paineira:s'], 3); assert.equal(f.bag['embauba:t'], 3); await shot('basket');
  await seed('cravo-do-mato:c'); await shot('air-plant-pick'); await tapSq(-1, 2); await ok(); assert.equal((await F()).trees.find(t => t.x === -1 && t.y === 2).air, 'cravo-do-mato');
  await page.locator('.seed.on').tap();
});
await step('three of a kind become a giant', async () => {
  await seed('paineira:s'); await tapSq(1, 1); await tapSq(1, 2); await ok();
  await seed('paineira:c'); await tapSq(0, 2); await ok(); await page.locator('.seed.on').tap(); await nextDay(); await ok();
  await page.locator('[data-giant]').first().tap(); await page.waitForTimeout(200); await shot('giant-question');
  await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(400); await ok(); await shot('giant');
  assert.equal((await F()).trees.filter(t => t.big).length, 1);
});
await step('new land: ready land opens', async () => {
  await page.evaluate(() => { const f = window.HV.S.forest; f.found.push(...Array.from({ length: 12 }, () => ({ p: 'pitanga', k: 'c' }))); for (const [x, y] of [[-1, 0], [0, -1], [2, 0], [-1, 4], [-2, 4]]) if (!f.trees.some(t => t.x === x && t.y === y)) f.trees.push({ id: f.nextId++, x, y, p: x % 2 ? 'jeriva' : 'aroeira', k: 'c', grown: true }); window.HV.route(); });
  await page.waitForTimeout(400); await page.locator('#fout').tap(); await page.locator('#fout').tap(); await page.waitForTimeout(200); await shot('land-ready');
  await tapSq(3, -2); await shot('land-sheet'); await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(400); await ok();
  await page.waitForTimeout(2800); await shot('hills-open'); assert.deepEqual((await F()).lands, ['0,0', '1,0', '0,1', '1,-1']);
});
await step('drag moves the forest without planting or opening anything', async () => {
  const before = await F(), a = await page.evaluate(() => document.getElementById('fc').style.transform);
  await page.evaluate(() => { const w = document.getElementById('fw'), r = w.getBoundingClientRect(), ev = (k, x, y) => w.dispatchEvent(new PointerEvent(k, { pointerId: 5, clientX: r.left + x, clientY: r.top + y, bubbles: true })); ev('pointerdown', 100, 100); for (let i = 1; i < 8; i++) ev('pointermove', 100 - i * 8, 100 + i * 5); ev('pointerup', 44, 135); });
  assert.notEqual(await page.evaluate(() => document.getElementById('fc').style.transform), a); assert.equal((await F()).trees.length, before.trees.length); assert.equal(await page.locator('#modal.on').count(), 0);
});
await step('animal book', async () => { await page.locator('#book').tap(); await page.waitForSelector('.abook'); await shot('animal-book'); assert.equal(await page.locator('.abrow').count(), 12); await noOverflow(); await page.locator('#cl').tap(); });
await step('everything is still there after closing the game', async () => { const a = await F(); await page.reload(); await page.waitForSelector('.tray'); const b = await F(); assert.equal(b.trees.length, a.trees.length); assert.deepEqual(b.bag, a.bag); assert.equal(b.day, a.day); });
await step('map diary: small trees where they were found, and what is missing', async () => {
  await page.locator('a[href="#/map"]').tap(); await page.waitForSelector('.pin'); await page.waitForTimeout(file ? 1500 : 4000); await shot('map'); await noOverflow();
  assert.ok(await page.locator('.todo a').count() >= 3);
  await page.locator('.pin').first().dispatchEvent('click'); await page.waitForSelector('#mbox #go'); await shot('map-tree'); await page.locator('#cl').tap();
});
await step('album and plant page', async () => { await page.locator('a[href="#/album"]').tap(); await page.waitForSelector('.grid3'); await shot('album'); await noOverflow(); await page.locator('[data-plant="embauba"]').tap(); await page.waitForSelector('.bigcard'); await shot('plant-page'); await noOverflow(); });
await step('a real find with a photo gives seeds', async () => {
  await page.locator('.tabs a.find').tap(); await page.setInputFiles('#cam', 'tests/e2e/leaf.png'); await page.locator('[data-pick="jeriva"]').tap();
  await page.locator('#go').tap(); await page.waitForSelector('.reveal', { timeout: 20000 }); await shot('find-seeds'); await noOverflow();
  await page.locator('.reveal a.btn.y').tap(); await page.waitForSelector('.tray'); assert.ok((await F()).bag['jeriva:c'] >= 3);
});
await step('week and "start the test over"', async () => {
  await page.locator('.tabs a[href="#/week"]').tap(); await page.waitForSelector('.stats3'); await shot('week'); await noOverflow(); await page.locator('#gear').tap(); await page.waitForSelector('#tereset'); await shot('settings'); await noOverflow();
  await page.locator('#tereset').tap(); await page.locator('#mbox [data-k]').first().tap(); await page.waitForSelector('.slides'); await page.locator('#skip').tap(); await page.waitForSelector('.seed'); assert.equal((await F()).trees.length, 0);
});

await browser.close(); server?.kill();
if (problems.length) { console.log('\nProblems:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log(`\nAll good. Screenshots: ${OUT}`);
