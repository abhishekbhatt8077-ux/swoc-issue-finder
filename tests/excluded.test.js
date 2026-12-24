import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rankIssues, isExcludedLabel } from '../ranking.js';
const issues = JSON.parse(readFileSync(new URL('./fixtures/excluded-issues.json', import.meta.url)));
test('excludes wontfix, duplicate, invalid and work in progress issues', () => {
  assert.deepEqual(rankIssues(issues, []).map(issue => issue.title).sort(), ['Another issue', 'Keep this issue']);
});
test('recognises excluded labels with case, prefixes and separators', () => {
  for (const label of ['WONTFIX', "won't fix", 'status: invalid', 'work_in_progress', 'Work-in-progress']) {
    assert.equal(isExcludedLabel(label), true, label);
  }
  assert.equal(isExcludedLabel('not invalid'), false);
});
