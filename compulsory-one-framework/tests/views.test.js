import test from 'node:test';
import assert from 'node:assert/strict';

import { buildTasks, frameworkChapters, frameworkNodes } from '../src/framework-data.js';
import { createFrameworkProgress } from '../src/progress.js';
import { renderFrameworkApp } from '../src/views.js';

function state(overrides = {}) {
  return {
    view: 'overview',
    selectedChapterId: 'c1',
    mapMode: 'skeleton',
    progress: createFrameworkProgress(),
    dailyTasks: buildTasks.slice(0, 6),
    activeTask: buildTasks[0],
    response: {},
    result: null,
    ...overrides,
  };
}

test('overview renders the six chapter spine and one primary build action', () => {
  const html = renderFrameworkApp(state());
  assert.equal((html.match(/data-spine-chapter/g) || []).length, frameworkChapters.length);
  assert.match(html, /开始搭建今日框架/);
  assert.match(html, /先搭框架，再练记忆/);
});

test('map renders three layers and nineteen curriculum sections', () => {
  const html = renderFrameworkApp(state({ view: 'map', mapMode: 'complete' }));
  assert.match(html, /全书主线/);
  assert.match(html, /章内模块/);
  assert.match(html, /概念节点/);
  assert.equal((html.match(/data-map-section/g) || []).length, 19);
});

test('task does not reveal the finished framework before submission', () => {
  const html = renderFrameworkApp(state({ view: 'build', activeTask: buildTasks[0] }));
  assert.match(html, /把概念放回正确模块/);
  assert.doesNotMatch(html, /正确框架/);
});

test('submitted task gives precise feedback and a next action', () => {
  const task = buildTasks.find((item) => item.type === 'connect');
  const html = renderFrameworkApp(state({
    view: 'build', activeTask: task, result: { passed: false, correct: 0, total: 1, accuracy: 0, weakNodeIds: task.nodeIds },
  }));
  assert.match(html, /还差一条关键连接/);
  assert.match(html, /查看这条关系/);
  assert.match(html, /下一项/);
});

test('my framework shows evidence-based progress and weak nodes', () => {
  const progress = createFrameworkProgress();
  progress.weakNodes[frameworkNodes[0].id] = 2;
  progress.retellCount = 1;
  const html = renderFrameworkApp(state({ view: 'mine', progress }));
  assert.match(html, /我的框架/);
  assert.match(html, /待加固节点/);
  assert.match(html, new RegExp(frameworkNodes[0].label));
  assert.match(html, /进入记忆检查/);
});
