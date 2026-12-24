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
test('match counts and totals reflect the filtered results', async () => {
  const { resultView } = await import('../filters.js');
  const { rankIssues } = await import('../ranking.js');
  const ranked = rankIssues(issues, ['css']);
  const view = resultView(ranked, 'help wanted', 'Markdown');
  assert.equal(view.total, 1);
  assert.equal(view.matched, 0);
  assert.equal(view.items[0].title, 'Improve guide');
  assert.deepEqual(resultView(ranked, 'missing').items, []);
  assert.equal(resultView(ranked, 'missing').total, 0);
});
test('skills-only filter excludes unmatched issues and combines with other filters', async () => {
  const { resultView } = await import('../filters.js');
  const { rankIssues } = await import('../ranking.js');
  const ranked = rankIssues(issues, ['css']);
  const view = resultView(ranked, '', '', true);
  assert.equal(view.total, 1);
  assert.equal(view.matched, 1);
  assert.equal(view.items[0].title, 'Update CSS examples');
  assert.equal(resultView(ranked, 'help wanted', '', true).total, 0);
  assert.equal(resultView(ranked, 'help wanted', '', false).total, 1);
});
