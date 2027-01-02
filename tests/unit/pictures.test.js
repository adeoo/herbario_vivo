import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pictures } from '../../tools/picture-list.js';

test('the list of pictures is up to date, so phones notice a changed picture', () => {
  assert.deepEqual(JSON.parse(fs.readFileSync('art/pictures.json', 'utf8')), pictures(), 'run: node tools/picture-list.js');
});
test('every photo card has its small pictures', () => {
  const files = Object.values(JSON.parse(fs.readFileSync('art/plants/manifest.json', 'utf8'))).filter(f => /-(back|top)\.webp$/.test(f));
  assert.ok(files.length); assert.deepEqual(files.filter(f => !fs.existsSync('art/plants/small/' + f)), [], 'run: python3 tools/art/small-cards.py');
});
