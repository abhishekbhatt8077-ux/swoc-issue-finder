import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterOptions, filterIssues } from '../filters.js';
const issues = JSON.parse(readFileSync(new URL('./fixtures/issues.json', import.meta.url)));
test('filter options include labels and repository languages', () => {
  assert.ok(filterOptions(issues).labels.includes('good first issue'));
  assert.ok(filterOptions(issues).languages.includes('CSS'));
});
test('filters combine without changing the original order', () => {
  assert.deepEqual(filterIssues(issues, 'GOOD FIRST ISSUE', 'css'), [issues[0]]);
  assert.deepEqual(filterIssues(issues, 'help wanted', 'css'), []);
  assert.deepEqual(filterIssues(issues), issues);
});
test('unknown languages can be filtered', () => {
  assert.equal(filterIssues([{ title: 'Example' }], '', 'Unknown').length, 1);
});
