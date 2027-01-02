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
const URL_ = url || (file ? 'file://' + path.resolve(file) : `http://localhost:${PORT}/?demo`);

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {}) });
const ctx = await browser.newContext({ ...DEVICES[device], isMobile: true, hasTouch: true, ignoreHTTPSErrors: true, geolocation: { latitude: -23.5614, longitude: -46.6566 }, permissions: ['geolocation', 'camera'], locale: lang === 'pt' ? 'pt-BR' : 'en-GB' });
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
const nextDay = async () => { await page.locator('#te-day').tap(); await page.waitForTimeout(450); };
const walk = async (plant, who) => { await page.locator('#te-walk').tap(); await page.locator(`[data-w="${plant}"]`).tap(); await page.locator(`[data-who="${who}"]`).tap(); await page.waitForSelector('#modal.on .reveal'); await ok(); };

await page.addInitScript(l => { if (!localStorage.getItem('hv_lang')) localStorage.setItem('hv_lang', l); }, lang);
await page.goto(URL_);

await step('starts without an account, with the story', async () => {
  await page.waitForSelector('.slides');
  for (let i = 0; i < 5; i++) { if (i !== 3) await shot('tutorial-' + (i + 1)); await noOverflow(); await page.locator('#next').tap(); }
  await page.waitForSelector('.seed'); await shot('forest-start'); await noOverflow();
  assert.equal(await page.locator('.seed').count(), 3); const f = await F(); assert.deepEqual(Object.values(f.bag), [1, 1, 1], 'one seed of each'); assert.equal(f.found.length, 0);
  await page.evaluate(() => { window.HV.S.forest.bag = { 'pitanga:c': 3, 'ipe-amarelo:c': 3, 'quaresmeira:c': 3 }; window.HV.S.api.saveForest(window.HV.S.forest); window.HV.route(); }); await page.waitForTimeout(400);   // enough to try things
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
await step('next day: a letter, and the thrush moves in', async () => {
  await nextDay(); await page.waitForSelector('#modal.on .letterhead'); await shot('letter'); await page.locator('#mbox [data-k]').first().tap();
  await page.waitForSelector('#modal.on .animal-big'); await shot('new-animal'); await ok(); const f = await F(); assert.deepEqual(f.seen, ['sabia']); assert.equal(f.bag['jeriva:c'], 1);
});
await step('an animal answers a tap, and its tree still opens', async () => {
  const c = page.locator('.critter[data-a="sabia"]'); assert.equal(await c.count(), 1); assert.ok(await page.locator('.nook.in-leaves .front').count(), 'leaves in front of the bird');
  const moves = () => c.evaluate(e => e.getAnimations({ subtree: true }).filter(a => !(a instanceof CSSAnimation)).length);
  await page.waitForFunction(() => document.querySelector('.critter[data-a="sabia"] .cmove').style.opacity === '');
  await c.locator('.cmove').dispatchEvent('pointerdown', { pointerId: 8, clientX: 200, clientY: 300 }); await c.locator('.cmove').dispatchEvent('pointerup', { pointerId: 8, clientX: 200, clientY: 300 });
  await page.waitForTimeout(80); assert.ok(await moves() > 0 || await page.locator('.bit.sign').count() > 0, 'it moves'); assert.equal(await page.locator('#modal.on').count(), 0); await shot('animal-tapped');
  await tapSq(1, 0); await page.waitForSelector('#modal.on .sheetart'); await page.locator('#mbox [data-k]').last().tap();
});
await step('honey grows a sprout, and digging up gives the seed back', async () => {
  await seed('ipe-amarelo:c'); await tapSq(0, 3); await page.locator('.seed.on').tap(); await tapSq(0, 3); await shot('tree-sheet');
  const h = (await F()).honey; await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(200); await ok(); let f = await F(); assert.equal(f.honey, h - 1); assert.ok(f.trees.at(-1).grown);
  await tapSq(0, 3); await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(200); await ok(); const a = await F(); assert.equal(a.trees.length, f.trees.length - 1); assert.equal(a.bag['ipe-amarelo:c'], (f.bag['ipe-amarelo:c'] || 0) + 1);
});
await step('gifts can be collected the next day', async () => {
  await nextDay(); await ok(); await page.waitForSelector('#collect:not([hidden])'); await shot('gifts'); await page.locator('#collect').tap(); await page.waitForTimeout(200);
  assert.equal(await page.locator('#collect:not([hidden])').count(), 0); assert.ok((await F()).homes.every(h => !h.gift));
});
await step('an opossum tries the tree for some nights; honey makes it faster', async () => {
  await page.evaluate(() => { const f = window.HV.S.forest; f.honey = 12; for (const [x, y] of [[-1, 1], [-1, 0], [0, -1], [1, -1]]) f.trees.push({ id: f.nextId++, x, y, p: 'aroeira', k: 'c', grown: true, d: 1 }); window.HV.route(); });
  await page.waitForTimeout(400); await nextDay(); await ok(); const f = await F(); assert.ok(f.homes.some(h => h.a === 'gamba')); assert.ok(!f.seen.includes('gamba')); await page.waitForSelector('.critter.trying'); await shot('trying');
  await page.locator('.critter.trying').first().dispatchEvent('pointerdown', { pointerId: 9, clientX: 5, clientY: 300, bubbles: true }); await page.evaluate(() => { const c = document.querySelector('.critter.trying'), r = c.getBoundingClientRect(), o = { pointerId: 9, clientX: r.left + 20, clientY: r.top + 20, bubbles: true }; c.dispatchEvent(new PointerEvent('pointercancel', o)); c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); });
  await page.waitForSelector('#modal.on'); await shot('hurry'); await page.locator('#mbox .btn.y').tap(); await page.waitForTimeout(300); await ok(); assert.equal((await F()).honey, 7);
});
await step('pretend walks: one, both, together', async () => {
  await page.locator('#te-walk').tap(); await shot('pretend-walk'); await page.locator('#cl').tap();
  await page.locator('#te-walk').tap(); await page.locator('[data-w="paineira"]').tap(); await shot('pretend-who'); await noOverflow(); await page.locator('[data-stage="fl"]').tap(); await page.locator('[data-who="both"]').tap(); await page.waitForSelector('#modal.on .sticker'); await shot('walk-result'); await ok();
  await walk('embauba', 'together'); assert.ok(await page.evaluate(async () => (await import('./src/forest/engine.js')).hasDupla(window.HV.S.forest, 'embauba'))); await walk('jeriva', 'partner'); await walk('paineira', 'partner');
  const f = await F(); assert.equal(f.bag['paineira:s'], 1); assert.equal(f.bag['paineira:c'], 2); assert.equal(f.bag['embauba:t'], 2); assert.ok(f.pages.paineira.st.fl); await shot('basket');
});
await step('plants without a card: traveller, sleeping page, mystery', async () => {
  for (const [o, name] of [['ficus', 'traveller'], ['inga', 'sleeping-page'], ['?', 'mystery']]) { await page.locator('#te-walk').tap(); await page.locator(`[data-o="${o}"]`).tap(); await page.waitForSelector('#modal.on .reveal'); await shot(name); await ok(); }
  const f = await F(); assert.equal(f.points, 4); assert.deepEqual(Object.keys(f.sleep), ['inga']);
});
await step('sleeping cards wake up when you press, one after the other', async () => {
  const p2 = await (await browser.newContext({ ...DEVICES[device], isMobile: true, hasTouch: true, ignoreHTTPSErrors: true })).newPage(); p2.setDefaultTimeout(10000); p2.on('pageerror', e => problems.push('wake-up: ' + e.message));
  await p2.addInitScript(l => localStorage.setItem('hv_lang', l), lang); await p2.goto(URL_ + (URL_.includes('?') ? '&' : '?') + 'sleepers');
  const snap2 = async name => { await p2.waitForTimeout(600); await p2.screenshot({ path: `${OUT}/${String(++n).padStart(2, '0')}-${name}.png` }); }, W = () => p2.evaluate(() => window.HV.S.forest);
  await p2.waitForSelector('.slides'); for (let i = 0; i < 5; i++) await p2.locator('#next').tap();
  await p2.waitForSelector('#wk-go'); await snap2('wake-asleep'); await p2.locator('#wk-go').tap(); await p2.waitForSelector('[data-go="next"]'); await p2.waitForTimeout(900); await snap2('wake-awake');
  assert.ok(await p2.evaluate(() => { const b = document.querySelector('#mbox .btn.y').getBoundingClientRect(); return b.bottom < innerHeight; }), 'the button is on the screen');
  let f = await W(); assert.equal(Object.keys(f.sleep).length, 2); assert.equal(Object.keys(f.woken).length, 1); assert.equal(f.found.length, 1);
  await p2.locator('[data-go="next"]').tap(); await p2.locator('#wk-later').tap(); await p2.locator('a[href="#/album"]').tap(); await p2.locator('[data-tab="trees"]').tap(); assert.equal(await p2.locator('[data-wake]').count(), 2);
  await p2.locator('[data-wake]').first().scrollIntoViewIfNeeded(); await snap2('wake-album'); await p2.locator('[data-wake]').first().tap(); await p2.locator('#wk-go').tap(); await p2.locator('[data-go="plant"]').tap(); await p2.waitForSelector('.tray');
  f = await W(); assert.equal(Object.keys(f.sleep).length, 1); await p2.reload(); await p2.waitForSelector('#wk-go'); await p2.close();   // the last one asks again the next time
});
await step('decorations: buy with points, put on a tile, take back', async () => {
  await page.locator('#shop').scrollIntoViewIfNeeded(); await page.locator('#shop').tap(); await page.waitForSelector('[data-buy]'); await shot('decorations'); await page.locator('[data-buy="mushrooms"]').tap(); await page.waitForTimeout(200);
  await tapSq(0, 3); let f = await F(); assert.equal(f.points, 1); assert.equal(f.decor.length, 1); await shot('decorated'); await tapSq(0, 3); f = await F(); assert.equal(f.decor.length, 0); assert.equal(f.box.mushrooms, 1);
});
await step('swap 3 seeds', async () => {
  await page.evaluate(() => { window.HV.S.forest.bag['paineira:c'] = 4; window.HV.route(); }); await page.waitForTimeout(400);
  await seed('paineira:c'); await page.locator('#swap').tap(); await page.waitForSelector('[data-to]'); await shot('swap'); const h = (await F()).honey; await page.locator('[data-to="honey"]').tap(); await page.waitForTimeout(200); const f = await F(); assert.equal(f.honey, h + 2); assert.equal(f.bag['paineira:c'], 1);
  if (await page.locator('.seed.on').count()) await page.locator('.seed.on').tap();
});
await step('new land: ready land opens', async () => {
  await page.evaluate(() => { const f = window.HV.S.forest; f.found.push(...Array.from({ length: 12 }, () => ({ p: 'pitanga', k: 'c', u: [], last: f.date }))); window.HV.route(); });
  await page.waitForTimeout(400); await page.locator('#fout').tap(); await page.waitForTimeout(200); await shot('land-ready');
  await tapSq(3, -2); await shot('land-sheet'); await page.locator('#mbox [data-k]').first().tap(); await page.waitForTimeout(400); await ok(); await page.waitForTimeout(2800); await shot('hills-open'); assert.ok((await F()).lands.includes('1,-1'));
});
await step('land can be opened early with honey', async () => {
  const { n, price } = await page.evaluate(async () => { const E = await import('./src/forest/engine.js'), f = window.HV.S.forest; f.found.length = 3; f.honey = 200; window.HV.route(); return { n: f.lands.length, price: E.landPrice(f) }; });
  await page.waitForTimeout(500); await page.locator('#fmid').tap(); await page.locator('#fout').tap(); await tapSq(-3, 4); await page.waitForSelector('#modal.on'); await shot('land-honey'); await page.locator('#mbox .btn.y').tap(); await page.waitForTimeout(500); await ok(); const f = await F(); assert.equal(f.lands.length, n + 1); assert.equal(f.honey, 200 - price);
});
await step('a full year on: all lands, giants, guests, choosing a gift', async () => {
  // a bot plays 200 days, then we look at its forest
  await page.evaluate(async () => { const { play } = await import('./src/forest/bots.js'), old = window.HV.S.forest, { f } = play('planner', 200, 3); f.bag = { 'pitanga:c': 4, 'ipe-roxo:s': 2, 'embauba:t': 2, 'jeriva:c': 3 }; Object.assign(f, { skip: 0, points: 20 }); const T = await import('./src/forest/store.js'); f.skip = 0; const E = await import('./src/forest/engine.js'); f.skip = Math.max(0, E.daysBetween(T.today(), f.date) + (old.skip || 0)); window.HV.S.forest = f; for (const q of window.HV.S.finds) f.done[q.id] = 1; localStorage.setItem('hv_forest_before', JSON.stringify(old)); window.HV.route(); });
  await page.waitForTimeout(900); await ok(); await shot('day-200'); for (let i = 0; i < 4; i++) await page.locator('#fout').tap(); await shot('day-200-far'); await noOverflow();
  await nextDay(); await ok(); await shot('day-201'); assert.ok(await page.locator('.critter').count() > 20);
  await page.locator('#collect').tap(); await page.waitForSelector('.giftpick'); assert.equal(await page.locator('.giftpick.on').count(), 1); await shot('choose-gifts'); await page.locator('.giftpick:not(.on)').first().tap(); assert.equal(await page.locator('.giftpick.on').count(), 1); await page.locator('#take').tap(); await page.waitForTimeout(300); assert.equal((await F()).picks, 0);
  await page.locator('#book').tap(); await page.waitForSelector('.abook'); await shot('book-late'); await page.locator('#mbox').evaluate(b => (b.scrollTop = b.scrollHeight)); await shot('book-end'); await page.locator('#cl').tap();
  await page.locator('a[href="#/album"]').tap(); await page.waitForSelector('.grid3'); await shot('album-late'); await noOverflow(); await page.locator('.spot.ancestral').first().tap(); await page.waitForSelector('.sticker'); await shot('card-ancestral'); await noOverflow();
  await page.evaluate(() => { window.HV.S.forest = JSON.parse(localStorage.getItem('hv_forest_before')); window.HV.S.api.saveForest(window.HV.S.forest); location.hash = '#/forest'; }); await page.waitForTimeout(600); await ok();
});
await step('drag moves the forest without planting or opening anything', async () => {
  const before = await F(), a = await page.evaluate(() => document.getElementById('fc').style.transform);
  await page.evaluate(() => { const w = document.getElementById('fw'), r = w.getBoundingClientRect(), ev = (k, x, y) => w.dispatchEvent(new PointerEvent(k, { pointerId: 5, clientX: r.left + x, clientY: r.top + y, bubbles: true })); ev('pointerdown', 100, 100); for (let i = 1; i < 8; i++) ev('pointermove', 100 - i * 8, 100 + i * 5); ev('pointerup', 44, 135); });
  assert.notEqual(await page.evaluate(() => document.getElementById('fc').style.transform), a); assert.equal((await F()).trees.length, before.trees.length); assert.equal(await page.locator('#modal.on').count(), 0);
});
await step('animal book: this chapter, the next one, and the guests', async () => { await page.locator('#book').tap(); await page.waitForSelector('.abook'); await shot('animal-book'); await noOverflow(); assert.ok(await page.locator('.nextrow .an').count() >= 1); await page.locator('#cl').tap(); });
await step('everything is still there after closing the game', async () => { const a = await F(); await page.reload(); await page.waitForSelector('.tray'); const b = await F(); assert.equal(b.trees.length, a.trees.length); assert.deepEqual(b.bag, a.bag); assert.equal(b.day, a.day); });
await step('map diary: small trees where they were found', async () => {
  await page.locator('a[href="#/map"]').tap(); await page.waitForSelector('.pin'); await page.waitForTimeout(file ? 1500 : 4000); await shot('map'); await noOverflow();
  assert.equal(await page.locator('.mapsheet').count(), 0, 'a pair sees only the map');
  await page.evaluate(() => window.__hvMap?.jumpTo({ zoom: 18 }));   // close enough for every tree to stand alone
  await page.locator('.pin:not(.in):not(.many)').first().dispatchEvent('click'); await page.waitForSelector('#mbox #go'); await shot('map-tree'); await page.locator('#cl').tap();
});
await step('album, plant page and walking deck', async () => {
  await page.locator('a[href="#/album"]').tap(); await page.waitForSelector('.book'); await shot('stickers-found'); await noOverflow();
  const mine = await page.locator('.spot').count(); assert.ok(mine > 0); assert.equal(await page.locator('.spot.none').count(), 0, 'Found shows only earned stickers');
  await page.locator('[data-view="all"]').tap(); await shot('stickers-all'); await noOverflow(); assert.ok(await page.locator('.spot.none').count()); assert.equal(await page.locator('.spot').count(), await page.evaluate(() => new Set([...document.querySelectorAll('.spot')].map(a => a.dataset.plant)).size), 'one place per plant');
  assert.ok(await page.locator('.spot.none b').evaluateAll(all => all.length && all.every(b => b.textContent.trim() && !b.textContent.includes('?'))), 'every empty place says which plant goes there');
  const wide = await page.locator('.book .sticker:not(.florida), .book .st-empty').evaluateAll(all => [...new Set(all.map(e => Math.round(e.getBoundingClientRect().width)))]); assert.ok(Math.max(...wide) - Math.min(...wide) <= 1, 'cards and empty places have one size: ' + wide);
  await page.reload(); await page.waitForSelector('.spot.none');   // the album opens the way you left it
  await page.locator('[data-view="found"]').tap(); assert.equal(await page.locator('.spot').count(), mine);
  await page.locator('[data-tab="trees"]').tap(); await shot('album'); await page.evaluate(() => scrollTo(0, 9999)); await shot('album-travellers'); await noOverflow(); await page.locator('[data-plant="embauba"]').tap(); await page.waitForSelector('.sticker'); await shot('plant-page'); await noOverflow(); await page.locator('.st-front .st-peel').first().tap(); await page.waitForSelector('.sticker.turned'); await shot('plant-back'); await page.locator('.st-back .st-peel').first().tap(); assert.equal(await page.locator('.sticker.turned').count(), 0);
  await page.locator('#deck').tap(); assert.deepEqual((await F()).deck, ['embauba']); await shot('deck');
});
await step('a plant not found yet: its name, two close-ups and its months', async () => {
  await page.evaluate(() => { location.hash = '#/album/pau-ferro'; }); await page.waitForSelector('.closeup'); await page.waitForTimeout(400); await shot('not-found-yet'); await noOverflow();
  assert.equal(await page.locator('.closeup').count(), 2); assert.ok((await page.locator('figcaption').allTextContents()).every(x => x.trim())); assert.ok(await page.locator('.year').count());
  assert.ok(await page.locator('.closeup').evaluateAll(all => Promise.all(all.map(e => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = getComputedStyle(e).backgroundImage.slice(5, -2); })))).then(x => x.every(Boolean)), 'the pictures load');
});
const openFrom = async from => { await page.evaluate(h => { location.hash = '#/' + h; }, from); await page.waitForSelector(from === 'map' ? '#gl canvas, .mapwrap svg' : from === 'forest' ? '.tray' : '#takebtn'); await page.waitForTimeout(500); };
const cameraOn = () => page.waitForFunction(() => { const v = document.getElementById('live'); return v && !v.hidden && v.videoWidth > 0 && !document.getElementById('takebtn').disabled; });
const phoneCamera = async () => {
  const opens = tap => Promise.all([page.waitForEvent('filechooser'), tap()]).then(([c]) => c);
  for (const from of ['map', 'forest', 'find']) { await openFrom(from); await opens(() => page.locator('.tabs a.find').tap()); await page.waitForSelector('#takebtn'); assert.equal(await page.locator('#gl, .tray').count(), 0, 'the heavy screens are gone while the camera is open'); }
  await shot('camera-closed-again');                                        // closed without a photo: the button is still there
  const c = await opens(() => page.locator('#takebtn').tap()); await c.setFiles('tests/e2e/leaf.png'); await page.waitForSelector('[data-pick]');
  await page.locator('[data-o="mangueira"]').tap(); await page.waitForSelector('.reveal #more');
  await (await opens(() => page.locator('#more').tap())).setFiles('tests/e2e/leaf.png'); await page.waitForSelector('[data-pick]');   // "Find another", with the same picture
};
if (device === 'iphone') await step("one tap opens the iPhone's camera, from any screen", phoneCamera);
else {
  await step('one tap shows the live camera, from any screen, and the next tap takes the photo', async () => {
    const choosers = []; page.on('filechooser', c => choosers.push(c));
    await page.evaluate(() => { window.__tracks = []; const m = navigator.mediaDevices, real = m.getUserMedia.bind(m); m.getUserMedia = async o => { const s = await real(o); window.__tracks.push(...s.getTracks()); return s; }; });
    const running = () => page.evaluate(() => window.__tracks.filter(x => x.readyState === 'live').length);
    for (const from of ['map', 'forest', 'find']) { await openFrom(from); await page.locator('.tabs a.find').tap(); await cameraOn(); assert.equal(await page.locator('#gl, .tray').count(), 0); assert.equal(await running(), 1, 'one camera on'); }
    await shot('camera-live'); await noOverflow();
    await openFrom('forest'); assert.equal(await running(), 0, 'the camera is off on other screens');
    await page.locator('.tabs a.find').tap(); await cameraOn();
    const sleep = h => page.evaluate(h => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: h ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await sleep(true); assert.equal(await running(), 0, 'off in the background'); await sleep(false); await cameraOn();
    await page.locator('#takebtn').tap(); await page.waitForSelector('[data-pick]'); assert.equal(await running(), 0, 'off after the photo');
    await page.locator('[data-o="mangueira"]').tap(); await page.waitForSelector('.reveal #more'); await shot('camera-photo-used');
    await page.locator('#more').tap(); await cameraOn(); assert.equal(choosers.length, 0, "the phone's own question never shows");
  });
  await step("camera not allowed: one tap opens the phone's own camera instead", async () => {
    await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotAllowedError'); }; });
    await openFrom('map'); await page.locator('.tabs a.find').tap(); await page.waitForSelector('label#takebtn'); await phoneCamera();
  });
}
await step('a real find with a photo gives seeds', async () => {
  await page.locator('.tabs a.find').tap(); await page.setInputFiles('#cam', 'tests/e2e/leaf.png'); await page.waitForSelector('[data-pick]'); await shot('find-pick'); await page.locator('[data-pick="sibipiruna"]').tap();
  await shot('find-note'); await page.locator('#go').tap(); await page.waitForSelector('.reveal', { timeout: 20000 }); await shot('find-seeds'); await noOverflow();
  await page.locator('.reveal a.btn.y').tap(); await page.waitForSelector('.tray'); assert.ok((await F()).bag['sibipiruna:c'] === 1);
  await page.locator('.tabs a.find').tap(); await page.setInputFiles('#cam', 'tests/e2e/leaf.png'); await page.locator('[data-o="mangueira"]').tap(); await page.waitForSelector('.reveal'); await shot('find-traveller'); await noOverflow();
});
await step('week and "start the test over"', async () => {
  await page.locator('.tabs a[href="#/week"]').tap(); await page.waitForSelector('.stats3'); await shot('week'); await noOverflow(); await page.locator('#gear').tap(); await page.waitForSelector('#tereset'); await shot('settings'); await noOverflow();
  await page.locator('#tereset').tap(); await page.locator('#mbox [data-k]').first().tap(); await page.waitForSelector('.slides'); await page.locator('#skip').tap(); await page.waitForSelector('.seed'); assert.equal((await F()).trees.length, 0);
});

await browser.close(); server?.kill();
if (problems.length) { console.log('\nProblems:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log(`\nAll good. Screenshots: ${OUT}`);
