import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAGE_SIZE, resultPage, issueLinkAttributes, groupIssues, displayIssueTags, resultsHeading } from '../display.js';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/weighted-issues.json', import.meta.url)));
test('shows 20 results initially and reveals the rest on subsequent pages', () => {
  const issues = Array.from({ length: 45 }, (_, i) => ({ ...fixture[i % fixture.length], index: i }));
  assert.equal(PAGE_SIZE, 20);
  assert.equal(resultPage(issues).items.length, 20);
  assert.equal(resultPage(issues, 40).items.length, 40);
  assert.equal(resultPage(issues, 40).hasMore, true);
  assert.equal(resultPage(issues, 60).items.length, 45);
  assert.equal(resultPage(issues, 60).hasMore, false);
  assert.deepEqual(resultPage(issues, 40).items, issues.slice(0, 40));
});
test('issue links open in a new tab with noopener', () => {
  assert.deepEqual(issueLinkAttributes(fixture[0].html_url), {
    href: fixture[0].html_url, target: '_blank', rel: 'noopener'
  });
});

test('groups issues by replies without changing their order within each group', () => {
  const issues = [{ comments: 2 }, { comments: 0 }, { comments: 1 }, {}];
  assert.deepEqual(groupIssues(issues), [
    ['Nobody has replied yet', [issues[1], issues[3]]],
    ['People are talking', [issues[0], issues[2]]]
  ]);
});

test('shows two distinct non-beginner labels and counts the rest', () => {
  assert.deepEqual(displayIssueTags(['good first issue', 'help wanted', { name: 'bug' },
    'difficulty: easy 🎉', 'BUG', 'docs', 'feature']), { tags: ['help wanted', 'bug'], remaining: 2 });
  assert.deepEqual(displayIssueTags(), { tags: [], remaining: 0 });
  assert.deepEqual(displayIssueTags(null), { tags: [], remaining: 0 });
});

test('formats result headings for selected skills and counts', () => {
  assert.equal(resultsHeading(1, ['Python']), '1 issue for Python');
  assert.equal(resultsHeading(60, ['Python', 'JavaScript']), '60 issues for Python and JavaScript');
  assert.equal(resultsHeading(0, ['Java', 'Go', 'CSS']), '0 issues for Java, Go, and CSS');
  assert.equal(resultsHeading(0), '0 issues');
});
