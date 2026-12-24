import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_GROUPS, skillSelected, toggleSkill } from '../skills.js';
test('offers all requested skill groups and preserves custom skills', () => {
  assert.deepEqual(Object.keys(SKILL_GROUPS), ['Languages','Web','Data and AI','Mobile','DevOps','Non-code']);
  assert.equal(toggleSkill('Custom, css', 'CSS'), 'Custom');
  assert.equal(toggleSkill('Custom', 'Python'), 'Custom, Python');
  assert.equal(skillSelected('Custom, CSS', 'css'), true);
});
test('normalizes aliases without conflating distinct languages', async () => {
  const { normalizeSkill } = await import('../skills.js');
  const { parseSkills, rankIssues } = await import('../ranking.js');
  assert.deepEqual(parseSkills('js, ts, py, cpp, node, k8s, golang, Java, C, C#, C++'),
    ['javascript','typescript','python','c++','node.js','kubernetes','go','java','c','c#']);
  assert.equal(normalizeSkill('Java'), 'java');
  assert.equal(skillSelected('js, Custom', 'JavaScript'), true);
  assert.equal(toggleSkill('js, Custom', 'JavaScript'), 'Custom');
  const issues = [
    {title:'JavaScript', state:'open', labels:[]},
    {title:'Java', state:'open', labels:[]},
    {title:'C++', state:'open', labels:[]},
    {title:'C#', state:'open', labels:[]},
    {title:'C', state:'open', labels:[]}
  ];
  const ranked = rankIssues(issues, ['java','c']);
  assert.deepEqual(ranked.filter(x => x.skillMatchCount).map(x => x.title).sort(), ['C','Java']);
});

test('adds custom skills without duplicating aliases or empty entries', async () => {
  const { addSkills, POPULAR_SKILLS } = await import('../skills.js');
  assert.deepEqual(POPULAR_SKILLS, ['Python','JavaScript','Java','C++','HTML','CSS','React','Node.js','Go','Documentation']);
  assert.equal(addSkills('Python, js', 'JavaScript, Markdown, , py'), 'Python, js, Markdown');
  assert.equal(addSkills('', '  Design  '), 'Design');
});
