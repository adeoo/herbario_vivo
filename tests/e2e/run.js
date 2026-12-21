// End-to-end playtest in a real Chrome, phone-sized, using the offline demo backend.
// Plays as Adel and Carol, checks the main flows, saves screenshots to test-results/.
//   node tests/e2e/run.js [--device=iphone|android] [--lang=en|pt]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1];
const DEVICES = {
  iphone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' },
  android: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36' },
  small: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2 }
};
const device = arg('device') || 'iphone';
const lang = arg('lang') || 'en';
const OUT = `test-results/${device}-${lang}`;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const PORT = 8000 + Math.floor(Math.random() * 900);
const server = spawn(process.execPath, ['tools/serve.js', String(PORT)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 600));
const URL_ = `http://localhost:${PORT}/?demo`;

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {}) });
const IBIRA = { latitude: -23.5874, longitude: -46.6576 };
const ctx = await browser.newContext({ ...DEVICES[device], isMobile: true, hasTouch: true, ignoreHTTPSErrors: true, geolocation: IBIRA, permissions: ['geolocation'], locale: lang === 'pt' ? 'pt-BR' : 'en-GB' });
const page = await ctx.newPage();
const problems = [];
page.on('pageerror', e => problems.push('page error: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) problems.push('console: ' + m.text()); if (/missing text/.test(m.text())) problems.push(m.text()); });
let n = 0;
const shot = async name => { await page.waitForTimeout(250); await page.screenshot({ path: `${OUT}/${String(++n).padStart(2, '0')}-${name}.png` }); };
const tap = async sel => { await page.locator(sel).first().click(); await page.waitForTimeout(150); };
// click that gives up quickly (a dialog may pop up over the page in the meantime)
const soft = async loc => { try { await loc.click({ timeout: 1500 }); return true; } catch { return false; } };
const modalBtn = async idx => { await page.locator('#mbox [data-k]').nth(idx).click(); await page.waitForTimeout(150); };
const step = async (name, fn) => { try { await fn(); console.log('✔', name); } catch (e) { console.log('✘', name, '\n   ', e.message.split('\n')[0]); problems.push(name + ': ' + e.message.split('\n')[0]); await shot('FAIL-' + name.replace(/\W+/g, '_')); } };
// check nothing sticks out sideways (layout overflow on small phones)
const noOverflow = async () => { const w = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); assert.ok(w[0] <= w[1] + 1, `page is wider than the screen (${w[0]} > ${w[1]})`); };

await page.goto(URL_);
await page.evaluate(l => { localStorage.clear(); localStorage.setItem('hv_lang', l); }, lang);
await page.goto(URL_);
await page.waitForSelector('.welcome');

async function signup(name, email) {
  await page.fill('[name=name]', name);
  await page.fill('[name=email]', email);
  await page.fill('[name=password]', 'secret123');
  await tap('#go');
}
async function signin(email) {
  await page.evaluate(() => window.HV.S.api.signOut());
  await page.goto(URL_); await page.waitForSelector('.welcome');
  await tap('[data-m=signin]');
  await page.fill('[name=email]', email); await page.fill('[name=password]', 'secret123');
  await tap('#go'); await page.waitForSelector('.tabs');
}
async function find(plant, { note = '' } = {}) {
  await page.locator('.tabs a.find').click(); await page.waitForSelector('#cam', { state: 'attached' });
  await page.setInputFiles('#cam', 'tests/e2e/leaf.png');
  await page.waitForSelector(`[data-pick="${plant}"]`);
  await tap(`[data-pick="${plant}"]`);
  if (await page.locator('#note').count()) { await page.fill('#note', note); await tap('#go'); }
  await page.waitForSelector('.reveal', { timeout: 20000 });
}

await step('welcome screen', async () => { await shot('welcome'); await noOverflow(); });
await step('wrong password shows a friendly error', async () => {
  await tap('[data-m=signin]'); await page.fill('[name=email]', 'nobody@x.com'); await page.fill('[name=password]', 'wrongpass'); await tap('#go');
  await page.waitForFunction(() => document.querySelector('#err').textContent.length > 3);
  await tap('[data-m=signup]');
});
await step('Adel signs up', async () => { await signup('Adel', 'adel@example.com'); await page.waitForSelector('.slides'); await shot('tutorial-1'); });
await step('tutorial slides', async () => {
  for (let i = 0; i < 5; i++) { if (i === 2) await shot('tutorial-3'); await tap('#next'); }
  await page.waitForSelector('#pemail'); await shot('partner-invite');
});
await step('invite rejects own email', async () => { await page.fill('#pemail', 'adel@example.com'); await tap('#psend'); await page.waitForFunction(() => document.querySelector('#perr').textContent.length > 3); });
await step('invite Carol', async () => { await page.fill('#pemail', 'Carol@Example.com '); await tap('#psend'); await page.waitForSelector('#later'); await tap('#later'); await page.waitForSelector('.tabs'); });
await step('map (empty)', async () => { await page.waitForSelector('.mapwrap'); await page.waitForTimeout(4000); await shot('map-empty'); await noOverflow(); });
await step('Adel finds a jabuticaba with a photo -> seed', async () => {
  await find('jabuticaba', { note: 'By the lake, next to the blue bench' });
  assert.match(await page.textContent('.reveal h2'), /seed|semente/i); await shot('find-seed'); await noOverflow();
});
await step('Adel finds a pitanga -> seed', async () => { await find('pitanga'); });
await step('not-native find gives compost', async () => { await page.locator('.tabs a.find').click(); await page.setInputFiles('#cam', 'tests/e2e/leaf.png'); await tap('[data-pick="other"]'); await page.waitForSelector('.reveal'); });
await step('album shows 2 seeds', async () => {
  await page.goto(URL_ + '#/album'); await page.waitForSelector('.grid3');
  assert.equal(await page.locator('.tile.semente').count(), 2); await shot('album-seeds');
});

await step('Carol signs up and sees the invite', async () => {
  await page.evaluate(() => window.HV.S.api.signOut()); await page.goto(URL_); await page.waitForSelector('.welcome');
  await signup('Carol', 'carol@example.com'); await page.waitForSelector('.slides');
  await tap('#skip'); await page.waitForSelector('[data-accept2]'); await shot('carol-invite'); await tap('[data-accept2]');
  await page.waitForSelector('.tabs');
});
await step('Carol finds jabuticaba at the same spot -> Dupla', async () => {
  await find('jabuticaba');
  assert.match(await page.textContent('.reveal h2'), /dupla/i); await shot('find-dupla');
});
await step('Carol sees Adel’s pitanga clue on the map', async () => {
  await page.goto(URL_ + '#/map'); await page.waitForSelector('.clue-mk, [data-clue]'); await page.waitForTimeout(3000); await shot('map-clue');
  await page.locator('.clue-mk, [data-clue]').first().dispatchEvent('click'); await page.waitForSelector('#mbox h2'); await shot('clue-open'); await tap('#cl');
});
await step('Carol finds pitanga far away (separate walk) -> Eco card', async () => {
  await ctx.setGeolocation({ latitude: -23.5667, longitude: -46.6930 });
  await find('pitanga');
  assert.match(await page.textContent('.reveal h2'), /eco/i); await shot('find-eco');
});
await step('evolution: 4 more jabuticabas at different trees -> Bloom', async () => {
  const spots = [[-23.60, -46.66], [-23.55, -46.64], [-23.59, -46.63], [-23.52, -46.70]];
  for (const [la, lo] of spots) { await ctx.setGeolocation({ latitude: la, longitude: lo }); await find('jabuticaba'); }
  assert.match(await page.textContent('.reveal'), /bloom|florida/i); await shot('evolved');
});
await step('same tree twice does not count', async () => { await find('jabuticaba'); assert.match(await page.textContent('.reveal'), /same tree|mesma árvore/i); });
await step('card detail page', async () => { await page.goto(URL_ + '#/album/jabuticaba'); await page.waitForSelector('.bigcard'); await shot('card-detail'); await page.evaluate(() => scrollTo(0, 9999)); await shot('card-detail-bottom'); await noOverflow(); });
await step('album', async () => { await page.goto(URL_ + '#/album'); await page.waitForSelector('.grid3'); await shot('album'); });
await step('plant ID: not native, card not born yet, and a real card', async () => {
  const photo = async (fake, wait) => { await page.evaluate(f => (window.__hvFakeId = f), fake); await page.locator('.tabs a.find').click(); await page.waitForSelector('#cam', { state: 'attached' }); await page.setInputFiles('#cam', 'tests/e2e/leaf.png'); await page.waitForSelector(wait, { timeout: 15000 }); };
  await photo({ results: [{ name: 'Ficus benjamina', score: 0.82, common: 'Weeping fig' }], native: { native: false } }, '.verdict.alien'); await shot('id-alien');
  await photo({ results: [{ name: 'Tibouchina mutabilis', score: 0.7, common: 'Manacá-da-serra' }], native: { native: true, inSP: true } }, '.verdict.native'); await shot('id-native');
  await photo({ results: [{ name: 'Ficus benjamina', score: 0.05, common: null }], native: null }, '.verdict.unsure'); await shot('id-unsure');
  await photo({ results: [{ name: 'Syagrus romanzoffiana', score: 0.91, common: 'Queen palm' }], native: { native: true } }, '#note, .reveal');
  if (await page.locator('#note').count()) await tap('#go');
  await page.waitForSelector('.reveal h2'); await shot('id-card');
  await page.evaluate(() => (window.__hvFakeId = null));
});
await step('map with finds', async () => { await page.goto(URL_ + '#/map'); await page.waitForSelector('.pin'); await page.waitForTimeout(3000); await shot('map-finds'); await tap('#zin'); await tap('#loc'); await page.waitForTimeout(3000); await shot('map-zoom'); });
await step('week stats', async () => { await page.goto(URL_ + '#/week'); await page.waitForSelector('.chart'); await shot('week'); await page.evaluate(() => scrollTo(0, 9999)); await shot('week-settings'); await noOverflow(); });

await step('Clareira menu', async () => { await page.goto(URL_ + '#/clareira'); await page.waitForSelector('.cl-menu'); await shot('clareira-menu'); });
await step('Clareira tutorial, played to the end', async () => {
  await tap('[data-tut]');
  for (let guard = 0; guard < 200; guard++) {
    if (await page.locator('#mbox [data-k]').count()) {
      const txt = await page.textContent('#mbox');
      if (/Clearing saved|Clareira salva|didn’t make it|não resistiu/.test(txt)) { await shot('clareira-tut-end'); assert.equal(await page.locator('#mbox .stars .ic.on').count(), 3, '3 stars'); await modalBtn(1); break; }
      await modalBtn(0); continue;
    }
    if (await page.locator('#cnext').count()) { if (guard === 3) await shot('clareira-tut'); await tap('#cnext'); continue; }
    const forced = await page.locator('.gcard:not(.dis)').count();
    if (forced) {
      // final free round: play a big tree next to a pioneer (the puzzle answer)
      if (!(await soft(page.locator('.gcard:not(.dis)').first()))) continue;
      const ok = page.locator('.sq.ok'); if (await ok.count()) { if (guard < 6) await shot('clareira-tut-play'); await soft(ok.first()); }
      continue;
    }
    await page.waitForTimeout(400);
  }
  await page.waitForSelector('.cl-menu');
});
await step('Clareira vs bot: full game with random legal moves', async () => {
  await page.locator('[data-s]').nth(1).click();
  await modalBtn(1); // bot
  await modalBtn(0); // roots
  for (let guard = 0; guard < 300; guard++) {
    if (await page.locator('#mbox [data-k]').count()) {
      const txt = await page.textContent('#mbox');
      if (/Clearing saved|Clareira salva|didn’t make it|não resistiu/.test(txt)) { await shot('clareira-end'); await modalBtn(1); break; }
      await modalBtn(0); continue;
    }
    const cards = page.locator('.gcard:not(.dis)');
    if (await cards.count()) {
      if (!(await soft(cards.nth(Math.floor(Math.random() * await cards.count()))))) continue;
      const ok = page.locator('.sq.ok');
      if (await ok.count()) { if (guard === 2) await shot('clareira-game'); await soft(ok.nth(Math.floor(Math.random() * await ok.count()))); }
      else if (await page.locator('#sw').count()) await soft(page.locator('#sw'));
      continue;
    }
    await page.waitForTimeout(300);
  }
  await page.waitForSelector('.cl-menu');
  const runs = await page.evaluate(() => window.HV.S.runs.length); assert.ok(runs >= 1, 'result saved');
});
await step('Clareira together on one phone (hot-seat), one round', async () => {
  await page.locator('[data-s]').nth(1).click(); await modalBtn(0); await modalBtn(1);
  let shotDone = false;
  for (let guard = 0; guard < 60; guard++) {
    if (await page.locator('#mbox .threatcard').count()) { await modalBtn(0); break; }
    if (await page.locator('#mbox [data-k]').count()) { await modalBtn((await page.locator('#mbox [data-k]').count()) - 1); continue; } // "not now" / OK
    if (!shotDone && /Carol|Adel/.test(await page.textContent('.minebar')) && guard > 2) { await shot('hotseat-p2'); shotDone = true; }
    if (!(await soft(page.locator('.gcard:not(.dis)').first()))) { await page.waitForTimeout(200); continue; }
    const ok = page.locator('.sq.ok'); if (await ok.count()) await soft(ok.first()); else await soft(page.locator('#sw'));
  }
  await tap('#quit');
});
await step('rules + combo book', async () => { await tap('#rules'); await shot('rules'); await tap('#mc'); await tap('#book'); await shot('combo-book'); await tap('#mc'); });
await step('switch to Portuguese and back', async () => {
  await page.goto(URL_ + '#/week'); await tap(`[data-lang=${lang === 'en' ? 'pt' : 'en'}]`); await page.waitForSelector('.chart'); await shot('other-language');
  await tap(`[data-lang=${lang}]`);
});
await step('Adel signs back in and sees Carol’s finds', async () => {
  await signin('adel@example.com');
  await page.goto(URL_ + '#/album'); await page.waitForSelector('.grid3');
  assert.ok(await page.locator('.tile.holo').count() >= 1, 'Adel sees the Dupla card'); await shot('adel-album');
});

await step('start over deletes only my finds', async () => {
  await page.goto(URL_ + '#/week'); await page.waitForSelector('#reset');
  const before = await page.evaluate(() => JSON.parse(localStorage.hv_local_db_v1).finds.length);
  await tap('#reset'); await page.waitForSelector('#mbox [data-k="0"]'); await shot('reset-confirm'); await tap('#mbox [data-k="0"]'); await page.waitForTimeout(800);
  const after = await page.evaluate(() => { const d = JSON.parse(localStorage.hv_local_db_v1); return d.finds.length; });
  if (!(after < before && after > 0)) throw new Error(`finds before ${before}, after ${after}`);
});
await browser.close(); server.kill();
console.log(problems.length ? `\n${problems.length} PROBLEM(S):\n- ` + problems.join('\n- ') : `\nAll good. Screenshots in ${OUT}/`);
process.exit(problems.length ? 1 : 0);
