import test from 'node:test';
import assert from 'node:assert/strict';
import { isInactive, issueActivity } from '../activity.js';
const now = Date.parse('2026-12-24T12:00:00Z');
test('marks issues inactive after six calendar months', () => {
  assert.equal(isInactive('2026-06-24T12:00:00Z', now), true);
  assert.equal(isInactive('2026-06-24T12:00:01Z', now), false);
  assert.equal(isInactive('invalid', now), false);
  assert.equal(isInactive('2027-01-01T00:00:00Z', now), false);
});
test('clamps the cutoff to the last day of a shorter month', () => {
  assert.equal(isInactive('2026-02-28T12:00:00Z', Date.parse('2026-08-31T12:00:00Z')), true);
  assert.equal(isInactive('2026-03-01T12:00:00Z', Date.parse('2026-08-31T12:00:00Z')), false);
});
test('reports comment counts and inactivity together', () => {
  assert.deepEqual(issueActivity({ comments: 4, updated_at: '2026-01-01T00:00:00Z' }, now),
    { comments: 4, inactive: true });
  assert.equal(issueActivity({}, now).comments, 0);
});
