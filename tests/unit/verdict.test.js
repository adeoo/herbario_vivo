import test from 'node:test';
import assert from 'node:assert/strict';
import { verdict, plantForName } from '../../src/core/verdict.js';

const R = (...xs) => xs.map(([name, score]) => ({ name, score, common: null }));
test('our plants by any of their names', () => {
  assert.equal(plantForName('Eugenia uniflora'), 'pitanga');
  assert.equal(plantForName('Tibouchina granulosa'), 'quaresmeira');
  assert.equal(plantForName('Handroanthus albus'), 'ipe-amarelo');
  assert.equal(plantForName('Ficus benjamina'), null);
});
test('top guess is ours -> card', () => {
  assert.deepEqual(verdict({ results: R(['Eugenia uniflora', 0.8]), native: { native: true } }).id, 'pitanga');
});
test('ours in 2nd place with a fair score -> card', () => {
  assert.equal(verdict({ results: R(['Eugenia pyriformis', 0.4], ['Eugenia uniflora', 0.3]), native: { native: true } }).kind, 'card');
});
test('ours in 2nd place but far behind -> judged on top guess', () => {
  assert.equal(verdict({ results: R(['Eugenia involucrata', 0.7], ['Eugenia uniflora', 0.13]), native: { native: true } }).kind, 'native');
});
test('native without card', () => {
  const v = verdict({ results: R(['Tibouchina mutabilis', 0.6]), native: { native: true, inSP: true } });
  assert.equal(v.kind, 'native'); assert.equal(v.inSP, true);
});
test('not native -> alien', () => {
  assert.equal(verdict({ results: R(['Ficus benjamina', 0.9]), native: { native: false } }).kind, 'alien');
});
test('weak guess -> unsure', () => {
  assert.equal(verdict({ results: R(['Ficus benjamina', 0.08]), native: { native: false } }).kind, 'unsure');
});
test('no plant -> notplant; native check failed -> check_failed', () => {
  assert.equal(verdict({ error: 'not_plant' }).kind, 'notplant');
  assert.equal(verdict({ results: R(['Ficus benjamina', 0.9]), native: null }).kind, 'check_failed');
});
