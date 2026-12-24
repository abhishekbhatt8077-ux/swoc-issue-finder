import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('T298 all browser modules share one version', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const entry = /src="(app\.js)\?v=(\d+)"/.exec(html);
  assert.ok(entry);
  const seen = new Set();
  function visit(file) {
    if (seen.has(file)) return;
    seen.add(file);
    const source = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    for (const match of source.matchAll(/from ['"]\.\/([^'"]+)['"]/g)) {
      const [name, version] = match[1].split('?v=');
      assert.equal(version, entry[2], file + ' imports ' + match[1]);
      visit(name);
    }
  }
  visit(entry[1]);
  assert.ok(seen.size > 10);
});
