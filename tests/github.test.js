import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseRepoUrls, fetchRepoIssues } from '../github.js';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/issues.json', import.meta.url)));
test('parses and deduplicates repository URLs', () => {
  assert.deepEqual(parseRepoUrls('https://github.com/Example/demo.git\nhttps://github.com/example/demo/'), ['example/demo']);
  for (const value of ['', 'not a URL', 'https://example.com/a/b', 'https://github.com/a/b/pulls']) {
    assert.throws(() => parseRepoUrls(value));
  }
});
test('loads paginated public issues and excludes assigned, closed and PR records', async () => {
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push(url);
    assert.equal(options.credentials, 'omit');
    if (!url.includes('/issues?')) return { ok: true, json: async () => ({ language: 'CSS' }) };
    const first = url.endsWith('page=1');
    return { ok: true, headers: { get: () => first ? '<next>; rel="next"' : null },
      json: async () => first ? fixture : [] };
  };
  const issues = await fetchRepoIssues('example/demo', fetcher);
  assert.equal(calls.length, 3);
  assert.equal(issues.length, 2);
  assert.equal(issues[0].language, 'CSS');
  assert.equal(issues[0].repository, 'example/demo');
});
test('reports rate limits and reset time', async () => {
  const fetcher = async () => ({ ok: false, status: 403, headers: {
    get: key => ({ 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1800000000' })[key] ?? null
  } });
  await assert.rejects(fetchRepoIssues('example/demo', fetcher), error =>
    error.kind === 'rate-limit' && error.resetAt === 1800000000000);
});
test('reports missing repositories and network failures', async () => {
  await assert.rejects(fetchRepoIssues('example/demo', async () => ({ ok: false, status: 404 })),
    error => error.kind === 'not-found');
  await assert.rejects(fetchRepoIssues('example/demo', async () => { throw new Error('offline'); }),
    error => error.kind === 'network');
});
test('returns no issues for an empty response', async () => {
  const fetcher = async url => ({ ok: true, headers: { get: () => null },
    json: async () => url.includes('/issues?') ? [] : { language: null } });
  assert.deepEqual(await fetchRepoIssues('example/demo', fetcher), []);
});
test('accepts common GitHub repository and issues URL forms', () => {
  const urls = [
    'github.com/Example/demo',
    'www.github.com/Example/demo/issues',
    'http://github.com/Example/demo/issues/123',
    'https://www.github.com/Example/demo/issues/?q=is%3Aopen'
  ];
  for (const url of urls) assert.deepEqual(parseRepoUrls(url), ['Example/demo'], url);
  for (const url of ['https://github.com/a/b/pull/1', 'https://github.com/a/b/issues/nope', 'https://github.com.evil.test/a/b']) {
    assert.throws(() => parseRepoUrls(url), undefined, url);
  }
});
