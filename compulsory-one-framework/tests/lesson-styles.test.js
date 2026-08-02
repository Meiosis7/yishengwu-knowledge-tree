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

test('lesson framework bridge has dedicated visual hierarchy for every learning phase', () => {
  for (const selector of [
    '.bridge-head',
    '.bridge-steps',
    '.bridge-explainer',
    '.framework-bridge',
    '.bridge-source',
    '.bridge-modules',
    '.bridge-conclusion',
    '.bridge-transition',
    '.framework-task-context',
    '.bridge-mini-map',
    '.framework-classify',
    '.framework-connect',
    '.framework-retell',
    '.framework-locate',
    '.framework-explanation',
    '.bridge-complete-note',
  ]) {
    assert.match(styles, new RegExp(`\\${selector}\\s*\\{`), `missing ${selector}`);
  }
});

test('first lesson console has a dedicated free-choice visual system', () => {
  for (const selector of [
    '.lesson-console',
    '.lesson-console__head',
    '.console-principle',
    '.console-route',
    '.console-route__group',
    '.console-activity',
    '.console-recall-picker',
    '.console-recall-module',
    '.lesson-menu-trigger',
  ]) {
    assert.match(styles, new RegExp(`\\${selector}\\s*\\{`), `missing ${selector}`);
  }
});

test('practice has dedicated question, feedback and summary treatments', () => {
  for (const selector of [
    '.practice-page',
    '.practice-head',
    '.practice-card',
    '.practice-options',
    '.practice-feedback',
    '.practice-feedback__grid',
    '.practice-summary__score',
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
  assert.match(mobile, /\.framework-bridge\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.framework-classify\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.framework-task-context\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.locate-point-grid\s*\{[^}]*grid-template-columns\s*:\s*1fr\s+1fr/s);
  assert.match(mobile, /\.console-route\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.console-activity\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.console-recall-picker\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.practice-feedback__grid\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
});
