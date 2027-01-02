// Bots play the forest for months: is there always something to do, and does no trick beat playing well?
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../src/forest/engine.js';
import { play, longestWait } from '../../src/forest/bots.js';

test('a pair that walks: slow start, something new at least every 2 weeks, nothing piles up', () => {
  for (const seed of [1, 2]) {
    const { log, news } = play('planner', 120, seed);
    assert.ok(log[6].kinds >= 4 && log[6].kinds <= 9, 'first week ' + log[6].kinds); assert.ok(log[29].kinds <= 13, 'first month ' + log[29].kinds); assert.ok(log.at(-1).kinds >= 12);
    assert.ok(longestWait(news, 120) <= 14, 'wait ' + longestWait(news, 120)); assert.ok(log.at(-1).honey < 120 && log.at(-1).spare < 170, JSON.stringify(log.at(-1)));
  }
});
test('nobody gets stuck: alone, always the same street, or without any walk', () => {
  for (const [how, kinds] of [[{ people: 1 }, 10], [{ street: 25 }, 10], [{ walks: 0 }, 8]]) { const { log } = play('planner', 120, 2, how); assert.ok(log.at(-1).kinds >= kinds, JSON.stringify(how) + log.at(-1).kinds); assert.ok(log.at(-1).lands > log[29].lands); }
});
test('no trick beats planning, and careless play still moves', () => {
  // what the forest itself earned, without the trees found on walks (those are luck, so many games are averaged)
  const life = s => Array.from({ length: 30 }, (_, i) => i + 1).reduce((a, seed) => { const l = play(s, 60, seed).log.at(-1); return a + (l.life - 2 * l.found) / 30; }, 0), r = { planner: life('planner'), random: life('random'), mono: life('mono'), giants: life('giants') };
  assert.ok([r.random, r.mono, r.giants].every(o => r.planner > o * 1.05), JSON.stringify(r)); assert.ok(play('random', 14, 2).log.at(-1).lands >= 6);
});
