import test from 'node:test';
import assert from 'node:assert/strict';
import { getLessonDetail } from '../src/lesson-content.js';

test('c1s1 has three modules and twelve complete points', () => {
  const detail = getLessonDetail('c1s1');
  const points = detail.modules.flatMap((module) => module.points);

  assert.equal(detail.modules.length, 3);
  assert.equal(points.length, 12);
  assert.equal(new Set(points.map((point) => point.id)).size, 12);
  assert.ok(points.every((point) => (
    point.label
    && point.prompt
    && point.summary
    && point.memoryCue
    && point.trap
    && point.tags.length
  )));
});

test('c1s1 includes required evidence structures and common traps', () => {
  const detail = getLessonDetail('c1s1');

  assert.equal(detail.timeline.length, 4);
  assert.equal(detail.lifeEvidence.length, 3);
  assert.equal(detail.levelComparison.length, 3);
  assert.ok(detail.modules.flatMap((module) => module.traps).length >= 6);
  assert.equal(getLessonDetail('c1s2'), null);
});

test('c1s1 covers textbook-critical facts instead of generic slogans', () => {
  const detail = getLessonDetail('c1s1');
  const text = JSON.stringify(detail);

  for (const fact of [
    '施莱登', '施旺', '魏尔肖', '细胞和细胞产物', '统一性',
    '病毒', '草履虫', '受精卵', '细胞参与下',
    '细胞、组织、器官、系统、个体、种群、群落、生态系统',
    '植物没有系统层次', '生物圈',
  ]) {
    assert.match(text, new RegExp(fact), `missing ${fact}`);
  }
});
