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
test('skill matches can change the order', () => {
  assert.equal(rankIssues(issues, ['markdown'], now)[0].title, 'Improve guide');
});
test('excludes closed, assigned and pull request records', () => {
  assert.deepEqual(rankIssues(issues, [], now).map(x => x.html_url),
    [issues[0].html_url, issues[1].html_url]);
});
test('short skills do not match letters inside words', () => {
  assert.deepEqual(rankIssues(issues, ['r'], now).map(x => x.score),
    rankIssues(issues, [], now).map(x => x.score));
});
