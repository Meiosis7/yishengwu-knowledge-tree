import test from 'node:test';
import assert from 'node:assert/strict';

import { frameworkChapters, frameworkNodes, buildTasks } from '../src/framework-data.js';
import { frameworkStats } from '../src/framework-stats.js';
import {
  createFrameworkProgress,
  exportFrameworkProgress,
  importFrameworkProgress,
  loadFrameworkProgress,
  saveFrameworkProgress,
} from '../src/progress.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('creates and round trips versioned framework progress', () => {
  const target = storage();
  const progress = createFrameworkProgress();
  progress.tasks['c1-blank'] = { attempts: 1, streak: 1, passed: true, nextBuildAt: 123 };
  saveFrameworkProgress(target, progress);
  assert.deepEqual(loadFrameworkProgress(target), progress);
});

test('corrupted or incompatible data recovers without blocking study', () => {
  assert.deepEqual(loadFrameworkProgress(storage({ 'yishengwu-framework-progress': '{oops' })), createFrameworkProgress());
  assert.deepEqual(importFrameworkProgress('{"version":99}'), createFrameworkProgress());
});

test('export and import preserve a valid learner model', () => {
  const progress = createFrameworkProgress();
  progress.retellCount = 3;
  assert.deepEqual(importFrameworkProgress(exportFrameworkProgress(progress)), progress);
});

test('stats count stable chapters from passed construction, not page visits', () => {
  const progress = createFrameworkProgress();
  for (const task of buildTasks.filter((item) => item.chapterId === 'c1')) {
    progress.tasks[task.id] = { attempts: 2, streak: 2, passed: true, nextBuildAt: Date.now() + 1000 };
  }
  const stats = frameworkStats(frameworkChapters, frameworkNodes, buildTasks, progress, Date.now());
  assert.equal(stats.chapters.length, 6);
  assert.equal(stats.chapters[0].mastery, 100);
  assert.equal(stats.chapters[1].mastery, 0);
  assert.equal(stats.overallMastery, 17);
  assert.equal(stats.completedTasks, 4);
});
