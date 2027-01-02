// The close-ups of plants not found yet: both languages, short words, and cuts that stay inside the picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CLOSEUPS } from '../../src/data/closeups.js';
import { plantById } from '../../src/data/plants.js';

test('every close-up belongs to a plant with a Bloom picture, and has short words in both languages', () => {
  for (const [id, list] of Object.entries(CLOSEUPS)) {
    assert.ok(plantById[id], id); assert.ok(fs.existsSync(`art/plants/${id}-florida-top.webp`), id); assert.equal(list.length, 2, id);
    for (const { at: [x, y, d], pt, en } of list) {
      assert.ok(x - d / 2 >= 0 && x + d / 2 <= 1200 && y - d / 2 >= 0 && y + d / 2 <= 1590, id + ' leaves the picture');
      for (const s of [pt, en]) assert.ok(s && s.length <= 48, id + ': ' + s);
    }
  }
});
