import test from 'node:test';
import assert from 'node:assert/strict';
import { renderLearnView } from '../src/lesson-views.js';

const base = {
  selectedSectionId: 'c1s1',
  lessonScreen: 'catalog',
  lessonPhase: 'study',
  reciteIndex: 0,
  answerRevealed: false,
  recallMarks: {},
};

test('catalog presents learning first and lists all nineteen lessons', () => {
  const html = renderLearnView(base);

  assert.match(html, /开始学习第一节/);
  assert.equal((html.match(/data-lesson-card/g) || []).length, 19);
  assert.ok(html.indexOf('知识梳理') < html.indexOf('框架检查'));
  assert.match(html, /class="learn-hero/);
  assert.match(html, /class="lesson-catalog/);
});

test('study page displays four fully explained knowledge points before recitation', () => {
  const html = renderLearnView({ ...base, lessonScreen: 'lesson' });

  assert.equal((html.match(/data-knowledge-point/g) || []).length, 4);
  assert.equal((html.match(/data-lesson-relation/g) || []).length, 3);
  assert.match(html, /先看懂，再记住/);
  assert.match(html, /开始分段背诵/);
  assert.match(html, /class="lesson-reader/);
  assert.match(html, /class="knowledge-chain/);
});

test('recitation hides the explanation until the student reveals it', () => {
  const hidden = renderLearnView({ ...base, lessonScreen: 'lesson', lessonPhase: 'recite' });
  const revealed = renderLearnView({
    ...base,
    lessonScreen: 'lesson',
    lessonPhase: 'recite',
    answerRevealed: true,
  });

  assert.doesNotMatch(hidden, /data-recall-answer/);
  assert.match(hidden, /先背，再揭晓核对/);
  assert.match(hidden, /class="recall-stage/);
  assert.match(revealed, /data-recall-answer/);
  assert.match(revealed, /生命活动的承担者/);
});

test('whole lesson retell keeps only the framework cues and offers completion', () => {
  const html = renderLearnView({ ...base, lessonScreen: 'lesson', lessonPhase: 'retell' });

  assert.match(html, /整节串讲/);
  assert.match(html, /生命活动离不开细胞/);
  assert.match(html, /完成本节背诵/);
  assert.match(html, /class="lesson-retell/);
});

test('completion recommends framework check before memory check', () => {
  const html = renderLearnView({ ...base, lessonScreen: 'lesson', lessonPhase: 'complete' });

  assert.ok(html.indexOf('进入框架检查') < html.indexOf('进入记忆检查'));
  assert.match(html, /class="lesson-complete/);
});
