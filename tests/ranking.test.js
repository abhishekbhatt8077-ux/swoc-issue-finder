import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseSkills, rankIssues } from '../ranking.js';
const issues = JSON.parse(readFileSync(new URL('./fixtures/issues.json', import.meta.url)));
const now = Date.parse('2026-12-24T12:00:00Z');
test('skills are trimmed, normalized and deduplicated', () => {
  assert.deepEqual(parseSkills(' CSS, HTML, css, '), ['css', 'html']);
});
test('ranks matching beginner issues and explains the result', () => {
  const ranked = rankIssues(issues, ['css'], now);
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].title, 'Update CSS examples');
  assert.match(ranked[0].reason, /css.*beginner/i);
  assert.match(ranked[1].reason, /help wanted/i);
});
test('beginner labels take priority over skill matches', () => {
  assert.equal(rankIssues(issues, ['markdown'], now)[0].title, 'Update CSS examples');
});
test('skill matches order issues within the same beginner group', () => {
  const comparable = [{ ...issues[0], labels: [] }, issues[1]];
  assert.equal(rankIssues(comparable, ['markdown'], now)[0].title, 'Improve guide');
});
test('excludes closed, assigned and pull request records', () => {
  assert.deepEqual(rankIssues(issues, [], now).map(x => x.html_url),
    [issues[0].html_url, issues[1].html_url]);
});
test('short skills do not match letters inside words', () => {
  assert.deepEqual(rankIssues(issues, ['r'], now).map(x => x.score),
    rankIssues(issues, [], now).map(x => x.score));
});
test('title and label matches outweigh a repository-language match', () => {
  const weighted = JSON.parse(readFileSync(new URL('./fixtures/weighted-issues.json', import.meta.url)));
  const ranked = rankIssues(weighted, ['python'], now);
  assert.deepEqual(ranked.map(issue => issue.skillScore), [3, 3, 1]);
  assert.equal(ranked[2].html_url, weighted[0].html_url);
});
test('counts actual skill matches separately from all eligible issues', async () => {
  const { summarizeMatches } = await import('../ranking.js');
  assert.deepEqual(summarizeMatches(rankIssues(issues, ['css'], now)), { total: 2, matched: 1 });
  assert.deepEqual(summarizeMatches(rankIssues(issues, ['rust'], now)), { total: 2, matched: 0 });
});
