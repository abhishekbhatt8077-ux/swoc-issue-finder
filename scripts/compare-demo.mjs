import { execFileSync } from 'node:child_process';
import { strict as assert } from 'node:assert';

const demo = process.argv[2] || 'work/pages-site';
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });
const files = new Set(['index.html', 'styles.css']);
function visit(file) {
  if (files.has(file)) return;
  files.add(file);
  const source = git('.', 'show', 'origin/main:' + file);
  for (const match of source.matchAll(/from ['"]\.\/([^'"]+)['"]/g)) {
    visit(match[1].split('?')[0]);
  }
}
visit('app.js');
for (const file of files) {
  assert.equal(git('.', 'show', 'origin/main:' + file),
    git(demo, 'show', 'origin/main:' + file), file + ' differs');
}
console.log('T299: ' + files.size + ' app files match in both origin/main branches.');
