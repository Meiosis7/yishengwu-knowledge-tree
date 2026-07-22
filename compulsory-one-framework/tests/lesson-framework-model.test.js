import test from 'node:test';
import assert from 'node:assert/strict';

import { getLesson } from '../src/lesson-model.js';
import { getLessonFramework } from '../src/lesson-framework-model.js';

test('first lesson framework reuses all three modules and twelve source points', () => {
  const lesson = getLesson('c1s1');
  const framework = getLessonFramework('c1s1');

  assert.equal(framework.modules.length, 3);
  assert.deepEqual(
    framework.modules.flatMap((module) => module.points.map((point) => point.id)),
    lesson.studyItems.map((point) => point.id),
  );
  assert.equal(framework.modules.flatMap((module) => module.points).length, 12);
  assert.deepEqual(framework.classifyItems.map((item) => item.id), lesson.studyItems.map((item) => item.id));
});

test('framework explains module roles, transitions and exam locations', () => {
  const framework = getLessonFramework('c1s1');

  assert.deepEqual(framework.modules.map((module) => module.role), ['理论基础', '事实证据', '层次展开']);
  assert.equal(framework.transitions.length, 3);
  assert.equal(framework.locateScenarios.length, 3);
  assert.ok(framework.modules.every((module) => module.examCue && module.points.every((point) => point.support)));
  assert.ok(framework.locateScenarios.every((scenario) => scenario.moduleId && scenario.pointIds.length === 2));
  assert.equal(getLessonFramework('c1s2'), null);
});
