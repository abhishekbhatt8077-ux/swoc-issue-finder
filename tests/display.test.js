import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAGE_SIZE, resultPage, issueLinkAttributes, groupIssues } from '../display.js';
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
