import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_GROUPS, skillSelected, toggleSkill } from '../skills.js';
test('offers all requested skill groups and preserves custom skills', () => {
  assert.deepEqual(Object.keys(SKILL_GROUPS), ['Languages','Web','Data and AI','Mobile','DevOps','Non-code']);
  assert.equal(toggleSkill('Custom, css', 'CSS'), 'Custom');
  assert.equal(toggleSkill('Custom', 'Python'), 'Custom, Python');
  assert.equal(skillSelected('Custom, CSS', 'css'), true);
});
