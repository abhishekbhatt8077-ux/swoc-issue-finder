import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPreferences, savePreferences } from '../preferences.js';
test('remembers repository URLs and skills', () => {
  const values = new Map();
  const storage = () => ({
    getItem: key => values.get(key),
    setItem: (key, value) => values.set(key, value)
  });
  const preferences = { repos: 'github.com/example/demo', skills: 'CSS, HTML' };
  assert.equal(savePreferences(preferences, storage), true);
  assert.deepEqual(loadPreferences(storage), preferences);
});
test('falls back when storage is blocked or contains invalid data', () => {
  const blocked = () => { throw new Error('Storage blocked'); };
  assert.deepEqual(loadPreferences(blocked), { repos: '', skills: '' });
  assert.equal(savePreferences({ repos: '', skills: '' }, blocked), false);
  assert.equal(savePreferences({ repos: '', skills: '' }, () => undefined), false);
  assert.deepEqual(loadPreferences(() => ({ getItem: () => '{bad' })), { repos: '', skills: '' });
  assert.deepEqual(loadPreferences(() => ({ getItem: () => '{"repos":42,"skills":null}' })), { repos: '', skills: '' });
});
