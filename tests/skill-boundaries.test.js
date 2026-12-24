import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rankIssues } from '../ranking.js';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/skill-boundaries.json', import.meta.url)));
test('C does not match C++ or C#', () => {
  const ranked = rankIssues(fixture.slice(0, 3), ['c']);
  assert.deepEqual(ranked.map(issue => issue.skillMatchCount), [1, 0, 0]);
  assert.equal(ranked[0].title, 'Update C examples');
});
test('Go matches labels and repository language only', () => {
  const ranked = rankIssues(fixture.slice(3), ['go']);
  assert.deepEqual(ranked.map(issue => issue.skillMatchCount), [1, 1, 0]);
  assert.equal(ranked[2].title, 'Go to the guide');
});
