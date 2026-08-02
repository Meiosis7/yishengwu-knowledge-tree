import test from 'node:test';
import assert from 'node:assert/strict';

import { buildTasks, frameworkChapters, frameworkNodes } from '../src/framework-data.js';
import { createFrameworkProgress } from '../src/progress.js';
import { renderFrameworkApp } from '../src/views.js';

function state(overrides = {}) {
  return {
    view: 'learn',
    selectedChapterId: 'c1',
    selectedSectionId: 'c1s1',
    lessonScreen: 'catalog',
    lessonPhase: 'study',
    reciteIndex: 0,
    answerRevealed: false,
    recallMarks: {},
    mapMode: 'skeleton',
    progress: createFrameworkProgress(),
    dailyTasks: buildTasks.slice(0, 6),
    activeTask: buildTasks[0],
    response: {},
    result: null,
    practiceIndex: 0,
    practiceChoice: null,
    practiceResult: null,
    practiceAnswers: [],
    ...overrides,
  };
}

test('student shell exposes exactly four primary learning tabs in order', () => {
  const html = renderFrameworkApp(state());
  assert.equal((html.match(/data-lesson-card/g) || []).length, 19);
  assert.match(html, /开始学习第一节/);
  const labels = [...html.matchAll(/class="nav-item[^>]*>[\s\S]*?<span>([^<]+)<\/span>/g)].map((match) => match[1]);
  assert.deepEqual(labels, ['学知识', '背诵', '做题', '我的', '学知识', '背诵', '做题', '我的']);
  assert.match(html, /<a class="nav-item[^>]*href="\.\.\/compulsory-one-memory\/"[^>]*>[\s\S]*?<span>背诵<\/span><\/a>/);
  assert.doesNotMatch(html, /data-view="map"/);
  assert.doesNotMatch(html, /data-view="build"/);
});

test('primary practice destination renders an exam question without hints', () => {
  const html = renderFrameworkApp(state({ view: 'practice' }));
  assert.match(html, /先独立作答/);
  assert.equal((html.match(/data-practice-option/g) || []).length, 4);
  assert.doesNotMatch(html, /考查知识点/);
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

test('my learning shows this round practice overview and next learning actions', () => {
  const progress = createFrameworkProgress();
  const html = renderFrameworkApp(state({
    view: 'mine',
    progress,
    practiceAnswers: [
      { questionId: 'q1', passed: true },
      { questionId: 'q2', passed: false },
    ],
  }));
  assert.match(html, /我的学习/);
  assert.match(html, /本轮做题数/);
  assert.match(html, /正确数/);
  assert.match(html, /待回看数/);
  assert.match(html, /2/);
  assert.doesNotMatch(html, /我的框架/);
  assert.match(html, /data-action="go" data-view="learn"/);
  assert.match(html, /href="\.\.\/compulsory-one-memory\/"/);
  assert.match(html, /data-action="start-practice"/);
});
