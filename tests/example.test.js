import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLE, runExample, searchExample } from '../example.js';
import { EXAMPLE_SNAPSHOT } from '../example-snapshot.js';
import { parseSkills } from '../ranking.js';
test('example clears repositories and searches Python and JavaScript', () => {
  const repos = { value: 'old repo' }, skills = { value: '' };
  let submitted = 0;
  runExample(repos, skills, () => {
    assert.equal(repos.value, '');
    assert.deepEqual(parseSkills(skills.value), ['python', 'javascript']);
    submitted++;
  });
  assert.equal(submitted, 1);
  assert.equal(repos.value, EXAMPLE.repos);
});
test('example uses live discovery when results are available', async () => {
  const live = { issues: [{ title: 'Live' }], failures: [] };
  const result = await searchExample(['python','javascript'], async skills => {
    assert.deepEqual(skills, ['python','javascript']);
    return live;
  });
  assert.deepEqual(result, live);
});
test('rate-limited example uses dated real snapshot', async () => {
  const result = await searchExample(['python','javascript'], async () => ({
    issues: [], failures: [{ kind: 'rate-limit', reason: 'Rate limited' }]
  }));
  assert.equal(result.snapshotDate, EXAMPLE_SNAPSHOT.capturedAt);
  assert.ok(Number.isFinite(Date.parse(result.snapshotDate)));
  assert.ok(result.issues.length > 0);
  assert.ok(result.issues.every(issue => /^https:\/\/github\.com\//.test(issue.html_url)));
});
test('other failures do not masquerade as saved results', async () => {
  const result = await searchExample([], async () => ({ issues: [], failures: [{ kind: 'http' }] }));
  assert.equal(result.snapshotDate, undefined);
});
test('T289 offline example uses the dated snapshot', async () => {
  const result = await searchExample(['python'], async () => ({ issues: [], failures: [{ kind: 'network' }] }));
  assert.equal(result.snapshotDate, EXAMPLE_SNAPSHOT.capturedAt);
  assert.ok(result.issues.length);
});
