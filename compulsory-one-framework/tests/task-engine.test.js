import test from 'node:test';
import assert from 'node:assert/strict';

import { buildTasks } from '../src/framework-data.js';
import { applyTaskResult, buildDailyTasks, gradeTask } from '../src/task-engine.js';
import { createFrameworkProgress } from '../src/progress.js';

const task = (type, chapterId = 'c1') =>
  buildTasks.find((candidate) => candidate.type === type && candidate.chapterId === chapterId);

test('classify grades every item independently and locates weak nodes', () => {
  const target = task('classify');
  const response = { ...target.answer };
  const wrongId = target.itemIds[0];
  const secondWrongId = target.itemIds[1];
  response[wrongId] = 'wrong-module';
  response[secondWrongId] = 'wrong-module';
  const result = gradeTask(target, response);
  assert.equal(result.correct, target.itemIds.length - 2);
  assert.equal(result.total, target.itemIds.length);
  assert.equal(result.passed, false);
  assert.deepEqual(result.weakNodeIds, [wrongId, secondWrongId]);
});

test('connect requires both endpoints and the exact relationship', () => {
  const target = task('connect');
  assert.equal(gradeTask(target, { ...target.answer }).passed, true);
  assert.equal(gradeTask(target, { ...target.answer, relation: '区别于' }).passed, false);
});

test('blank and retell require active reconstruction instead of page visits', () => {
  const blank = task('blank');
  assert.equal(gradeTask(blank, { ...blank.answer }).passed, true);
  assert.equal(gradeTask(blank, {}).correct, 0);

  const retell = task('retell');
  const enough = retell.answer.slice(0, Math.ceil(retell.answer.length * 0.75));
  assert.equal(gradeTask(retell, enough).passed, true);
  assert.equal(gradeTask(retell, retell.answer.slice(0, 1)).passed, false);
});

test('successful rebuilds schedule expanding intervals and failures return tomorrow', () => {
  const target = task('blank');
  const now = Date.UTC(2026, 6, 22);
  let progress = createFrameworkProgress();
  progress = applyTaskResult(progress, target, { passed: true, weakNodeIds: [] }, now);
  assert.equal(progress.tasks[target.id].streak, 1);
  assert.equal(progress.tasks[target.id].nextBuildAt, now + 3 * 86400000);

  progress = applyTaskResult(progress, target, { passed: true, weakNodeIds: [] }, now + 3 * 86400000);
  assert.equal(progress.tasks[target.id].streak, 2);
  assert.equal(progress.tasks[target.id].nextBuildAt, now + 10 * 86400000);

  progress = applyTaskResult(progress, target, { passed: false, weakNodeIds: target.nodeIds }, now);
  assert.equal(progress.tasks[target.id].streak, 0);
  assert.equal(progress.tasks[target.id].nextBuildAt, now + 86400000);
  assert.ok(progress.weakNodes[target.nodeIds[0]] >= 1);
});

test('daily queue prioritizes due blanks, then weak and unseen work', () => {
  const now = Date.UTC(2026, 6, 22);
  const progress = createFrameworkProgress();
  const dueBlank = task('blank', 'c1');
  const dueClassify = task('classify', 'c1');
  progress.tasks[dueBlank.id] = { passed: true, streak: 2, nextBuildAt: now - 1, attempts: 2 };
  progress.tasks[dueClassify.id] = { passed: false, streak: 0, nextBuildAt: now - 1, attempts: 1 };
  const queue = buildDailyTasks(buildTasks, progress, { now, limit: 6 });
  assert.equal(queue[0].id, dueBlank.id);
  assert.ok(queue.length <= 6);
  assert.ok(new Set(queue.map((item) => item.chapterId)).size >= 2);
  assert.deepEqual([...new Set(queue.map((item) => item.type))].sort(), ['blank', 'classify', 'connect', 'retell'].sort());
});
