import test from 'node:test';
import assert from 'node:assert/strict';
import { searchUrl, readSearchUrl } from '../search-url.js';
test('round trips repositories and skills in a shareable URL', () => {
  const url = searchUrl('https://example.org/app/?other=1', 'github.com/a/b\ngithub.com/c/d', 'C++, C#, JS');
  assert.deepEqual(readSearchUrl(url), { repos: 'github.com/a/b\ngithub.com/c/d', skills: 'C++, C#, JS' });
  assert.equal(new URL(url).searchParams.get('other'), '1');
});
test('supports skill-only discovery and ignores unrelated URLs', () => {
  assert.equal(readSearchUrl('https://example.org/'), null);
  assert.deepEqual(readSearchUrl(searchUrl('https://example.org/', '', 'Python')), { repos: '', skills: 'Python' });
});
