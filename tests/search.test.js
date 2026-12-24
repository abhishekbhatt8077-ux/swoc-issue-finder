import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { searchRepos } from '../search.js';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/issues.json', import.meta.url)));
test('keeps successful repositories and identifies each failure', async () => {
  const { issues, failures } = await searchRepos(['a/good', 'b/missing', 'c/limited'], async repo => {
    if (repo === 'a/good') return fixture.slice(0, 1);
    if (repo === 'b/missing') throw new Error('Not found');
    throw Object.assign(new Error('Rate limited'), { resetAt: 123 });
  });
  assert.deepEqual(issues, fixture.slice(0, 1));
  assert.deepEqual(failures, [
    { repo: 'b/missing', kind: null, reason: 'Not found', resetAt: null },
    { repo: 'c/limited', kind: null, reason: 'Rate limited', resetAt: 123 }
  ]);
});
