import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLE, runExample } from '../example.js';
import { parseRepoUrls } from '../github.js';
import { parseSkills } from '../ranking.js';
test('example fills two valid repositories and skills before submitting', () => {
  const repos = { value: '' };
  const skills = { value: '' };
  let submitted = 0;
  runExample(repos, skills, () => {
    assert.deepEqual(parseRepoUrls(repos.value), ['stdlib-js/stdlib', '6529-Collections/6529-translate']);
    assert.deepEqual(parseSkills(skills.value), ['javascript', 'markdown', 'html', 'css']);
    submitted++;
  });
  assert.equal(submitted, 1);
  assert.equal(repos.value, EXAMPLE.repos);
});
