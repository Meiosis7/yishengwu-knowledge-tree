import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('both tools use relocatable entry paths for sibling hosting', async () => {
  const framework = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const memory = await readFile(new URL('../../compulsory-one-memory/index.html', import.meta.url), 'utf8');
  assert.match(framework, /src="\.\/src\/main\.js"/);
  assert.match(memory, /src="\.\/src\/main\.js"/);
});

test('the learning app browser title no longer presents framework as the product', async () => {
  const framework = await readFile(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(framework, /必修一知识学习/);
  assert.doesNotMatch(framework, /知识框架|框架搭建器/);
});

test('the mobile learning header uses the same recitation label as primary navigation', async () => {
  const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

  assert.match(styles, /\.memory-link::before\{content:'背诵'/);
  assert.doesNotMatch(styles, /\.memory-link::before\{content:'记忆检查'/);
});
