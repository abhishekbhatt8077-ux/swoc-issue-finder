import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { discoveryQueries, discoverIssues } from '../discovery.js';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/issues.json', import.meta.url)));
test('builds language and keyword searches for unarchived beginner issues', () => {
  const queries = discoveryQueries(['JavaScript', 'documentation']);
  assert.match(queries[0].query, /language:"JavaScript"/);
  assert.match(queries[1].query, /"documentation"/);
  for (const q of queries) assert.match(q.query, /is:open no:assignee archived:false label:"good first issue"/);
});
test('limits requests, removes duplicates and skips ineligible search results', async () => {
  let calls = 0;
  const fetcher = async () => {
    calls++;
    return { ok: true, json: async () => ({ items: [
      { ...fixture[0], repository_url: 'https://api.github.com/repos/example/demo' },
      fixture[2], fixture[4], { ...fixture[1], repository: { archived: true } }
    ] }) };
  };
  const result = await discoverIssues(['CSS','Python','Java','Go','testing'], fetcher);
  assert.equal(calls, 4);
  assert.equal(result.skipped, 1);
  assert.equal(result.issues.length, 1);
  assert.equal(result.issues[0].repository, 'example/demo');
});
test('reports rate limits alongside successful searches', async () => {
  const fetcher = async url => url.includes('Python') ?
    { ok: false, status: 429, headers: { get: () => null } } :
    { ok: true, json: async () => ({ items: [fixture[0]] }) };
  const result = await discoverIssues(['Python','CSS'], fetcher);
  assert.equal(result.issues.length, 1);
  assert.match(result.failures[0].reason, /rate limit/i);
});
