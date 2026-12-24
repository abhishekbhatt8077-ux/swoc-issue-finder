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
test('copies a search link or offers a fallback when clipboard is unavailable', async () => {
  const { copySearchLink } = await import('../search-url.js');
  let copied;
  assert.equal(await copySearchLink('https://example.org/?skills=go', { writeText: async text => { copied = text; } }), true);
  assert.equal(copied, 'https://example.org/?skills=go');
  assert.equal(await copySearchLink('url', { writeText: async () => { throw new Error('denied'); } }), false);
  assert.equal(await copySearchLink('url', undefined), false);
});
test('focuses and scrolls to the results heading', async () => {
  const { focusResults } = await import('../search-url.js');
  const calls = [];
  focusResults({ focus: options => calls.push(['focus', options]), scrollIntoView: options => calls.push(['scroll', options]) });
  assert.deepEqual(calls, [['focus', { preventScroll: true }], ['scroll', { block: 'start' }]]);
});
