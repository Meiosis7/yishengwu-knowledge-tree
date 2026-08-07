import test from 'node:test';
import assert from 'node:assert/strict';

import { renderLearnView } from '../src/lesson-views.js';

const state = {
  selectedSectionId: 'c1s1',
  lessonScreen: 'lesson',
  lessonPhase: 'menu',
  reciteIndex: 0,
  answerRevealed: false,
  recallMarks: {},
};

test('first lesson menu exposes five direct learning activities without framework activities', () => {
  const html = renderLearnView(state);

  assert.equal((html.match(/data-lesson-activity/g) || []).length, 5);
  assert.match(html, /先建立知识/);
  assert.match(html, /巩固与调用/);
  assert.match(html, /推荐按顺序学习，也可以直接选择现在最需要的任务/);
  assert.doesNotMatch(html, /disabled|已锁定/);
  assert.match(html, /data-activity="practice"/);
  assert.match(html, /data-activity="memory"/);
  assert.match(html, /先做题，再用反馈定位知识断点/);
  assert.doesNotMatch(html, /data-activity="framework-/);
  assert.doesNotMatch(html, /框架/);
});

test('menu lets the learner choose any of twelve recall points', () => {
  const html = renderLearnView(state);

  assert.equal((html.match(/data-recall-point/g) || []).length, 12);
  assert.match(html, /data-recite-index="6"/);
  assert.match(html, /多细胞生物分工合作/);
  assert.equal((html.match(/class="console-recall-module/g) || []).length, 3);
});

test('menu shows practiced recall without claiming mastery', () => {
  const html = renderLearnView({
    ...state,
    recallMarks: { 'theory-builders': 'known', 'virus-dependence': 'hard' },
  });

  assert.match(html, /已练习 2 \/ 12/);
  assert.match(html, /这是练习记录，不代表已经掌握/);
});
