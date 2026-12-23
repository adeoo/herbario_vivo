// The real street map: every tree stands exactly where it was found, at every zoom, and trees that would cover each other join.
//   node tests/e2e/map.js      (works without internet: only the streets are missing)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const PORT = 8000 + Math.floor(Math.random() * 1900), server = spawn(process.execPath, ['tools/serve.js', String(PORT)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 600));
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 412, height: 785 }, isMobile: true, hasTouch: true })).newPage(); page.setDefaultTimeout(10000);
await page.route(/openfreemap\.org\/planet/, r => r.fulfill({ json: { tilejson: '3.0.0', tiles: ['https://tiles.openfreemap.org/none/{z}/{x}/{y}.pbf'], minzoom: 0, maxzoom: 14 } }));
await page.route(/openfreemap\.org\/(none|fonts)|fonts\.g/, r => r.fulfill({ status: 204, body: '' }));
try {
  await page.goto(`http://localhost:${PORT}/?demo`); await page.waitForSelector('.slides'); await page.locator('#skip').tap(); await page.waitForSelector('.seed');
  await page.evaluate(() => {
    const S = window.HV.S, me = S.user.id, at = [['clusia', -23.5324, -46.6492], ['pau-brasil', -23.5332, -46.6505], ['jeriva', -23.5341, -46.6511], ['pitanga', -23.5874, -46.6576], ['ipe-roxo', -23.561, -46.656]];
    S.trees = at.map(([plant, lat, lng], i) => ({ key: 'k' + i, plant, lat, lng, zone: 'centro', users: new Set([me]), list: [{ created_at: '2026-12-23T10:00:00Z' }], kind: 'c' })); location.hash = '#/map';
  });
  await page.waitForFunction(() => window.__hvMap?.isStyleLoaded() || window.__hvMap?.loaded()); await page.waitForTimeout(500);
  const look = async (zoom, center) => {
    await page.evaluate(([zoom, center]) => window.__hvMap.jumpTo({ zoom, center }), [zoom, center]); await page.waitForTimeout(250);
    return page.evaluate(() => { const box = document.getElementById('gl').getBoundingClientRect(); return [...document.querySelectorAll('.mk.pin.tree')].map((e, i) => { const r = e.getBoundingClientRect(), p = window.HV.S.trees[i], q = window.__hvMap.project([p.lng, p.lat]); return r.width ? { x: r.left + r.width / 2 - box.left - q.x, y: r.bottom - box.top - q.y, n: e.innerText } : null; }); });
  };
  const seen = {};
  for (const z of [9, 10, 11.3, 12.6, 14, 15.5, 17, 18]) { const all = seen[z] = await look(z, [-46.65, -23.54]); for (const m of all) if (m) assert.ok(Math.abs(m.x) < 2 && Math.abs(m.y) < 2, `a tree is ${Math.round(m.x)}, ${Math.round(m.y)} pixels away from its place at zoom ${z}`); }
  assert.ok(seen[9].filter(Boolean).length < 3, 'joined from far away'); assert.equal(seen[11.3][0].n, '3'); assert.equal(seen[17].filter(Boolean).length, 5, 'all apart from up close');
  await look(11.3, [-46.65, -23.54]); await page.locator('.mk.pin.many').first().tap(); await page.waitForTimeout(1200);
  assert.ok(await page.evaluate(() => window.__hvMap.getZoom()) > 13, 'a tap on the number comes closer');
  await look(17, [-46.6492, -23.5324]); await page.locator('.mk.pin.tree:not(.in)').first().tap(); await page.waitForSelector('#modal.on a[href="#/album/clusia"]');
  console.log('All good.');
} catch (e) { console.log('Problem: ' + e.message.split('\n')[0]); process.exitCode = 1; } finally { await browser.close(); server.kill(); }
