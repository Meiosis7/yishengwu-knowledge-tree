import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('both tools use relocatable entry paths for sibling hosting', async () => {
  const framework = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const memory = await readFile(new URL('../../compulsory-one-memory/index.html', import.meta.url), 'utf8');
  assert.match(framework, /src="\.\/src\/main\.js"/);
  assert.match(memory, /src="\.\/src\/main\.js"/);
});
