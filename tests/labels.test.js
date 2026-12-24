import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isBeginnerLabel } from '../ranking.js';
const labels = JSON.parse(readFileSync(new URL('./fixtures/beginner-labels.json', import.meta.url)));
test('recognises explicit beginner labels with spaces or hyphens', () => {
  for (const label of labels.accepted) assert.equal(isBeginnerLabel(label), true, label);
});
test('does not treat negated or unrelated labels as beginner labels', () => {
  for (const label of labels.rejected) assert.equal(isBeginnerLabel(label), false, label);
});
