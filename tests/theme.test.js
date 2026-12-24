import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTheme, loadTheme, saveTheme } from '../theme.js';
test('follows the system until an explicit theme is selected', () => {
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme('system', false), 'light');
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
});
test('persists theme choices with a safe storage fallback', () => {
  let value;
  const storage = () => ({ getItem: () => value, setItem: (_, v) => { value = v; } });
  assert.equal(saveTheme('dark', storage), true);
  assert.equal(loadTheme(storage), 'dark');
  const blocked = () => { throw new Error('blocked'); };
  assert.equal(loadTheme(blocked), 'system');
  assert.equal(saveTheme('light', blocked), false);
});
