import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

test('learning catalog and reader have dedicated visual treatments', () => {
  for (const selector of [
    '.learn-hero',
    '.learning-path',
    '.lesson-catalog',
    '.lesson-reader',
    '.knowledge-chain',
    '.knowledge-point',
    '.recall-stage',
    '.lesson-retell',
    '.lesson-complete',
  ]) {
    assert.match(styles, new RegExp(`\\${selector}\\s*\\{`), `missing ${selector}`);
  }
});

test('the complete first lesson has distinct visual layers for learning and recall', () => {
  for (const selector of [
    '.lesson-thesis',
    '.deep-module',
    '.science-timeline',
    '.life-evidence',
    '.level-comparison',
    '.recitation-script',
    '.trap-list',
    '.retell-modules',
    '.recall-trap',
  ]) {
    assert.match(styles, new RegExp(`\\${selector}\\s*\\{`), `missing ${selector}`);
  }
});

test('mobile learning layout removes fixed multi-column constraints', () => {
  const mobile = styles.slice(styles.indexOf('@media (max-width: 760px)'));

  assert.match(mobile, /\.learn-hero\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.lesson-catalog\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.lesson-actions\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.knowledge-point\s*\{[^}]*min-width\s*:\s*0/s);
  assert.match(mobile, /\.deep-point-grid\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.life-evidence\s*>\s*div\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.level-comparison\s*\{[^}]*overflow-x\s*:\s*auto/s);
});
