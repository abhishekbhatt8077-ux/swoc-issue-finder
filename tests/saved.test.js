import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadSaved, persistSaved, toggleSaved } from '../saved.js';
const issue = JSON.parse(readFileSync(new URL('./fixtures/issues.json', import.meta.url)))[0];
test('saves, restores and removes issues by URL', () => {
  let value;
  const storage = () => ({ getItem: () => value, setItem: (_, data) => { value = data; } });
  const saved = toggleSaved([], issue);
  assert.equal(persistSaved(saved, storage), true);
  assert.deepEqual(loadSaved(storage), saved);
  assert.deepEqual(toggleSaved(saved, issue), []);
});
test('handles unavailable and malformed storage', () => {
  const blocked = () => { throw new Error('blocked'); };
  assert.deepEqual(loadSaved(blocked), []);
  assert.equal(persistSaved([issue], blocked), false);
  assert.deepEqual(loadSaved(() => ({ getItem: () => '{bad' })), []);
});
