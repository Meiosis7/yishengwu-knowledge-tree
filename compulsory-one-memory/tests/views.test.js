import test from 'node:test';
import assert from 'node:assert/strict';

import { cards, chapters } from '../src/content.js';
import { createProgress } from '../src/progress.js';
import { renderApp } from '../src/views.js';

function state(overrides = {}) {
  return {
    view: 'today',
    progress: createProgress(),
    now: Date.parse('2026-07-22T12:00:00Z'),
    today: '2026-07-22',
    chapters,
    cards,
    chapterId: null,
    sectionId: null,
    query: '',
    filters: {},
    session: [],
    sessionIndex: 0,
    revealed: false,
    sessionResult: null,
    ...overrides,
  };
}

test('today renders one primary review action and six chapter summaries', () => {
  const html = renderApp(state());
  assert.match(html, /开始今日复习/);
  assert.equal((html.match(/data-chapter-card/g) || []).length, 6);
  assert.match(html, /171/);
});

test('memory home keeps review primary and links to the framework builder', () => {
  const html = renderApp(state());
  assert.match(html, /开始今日复习/);
  assert.match(html, /进入知识框架搭建器/);
  assert.match(html, /\.\.\/compulsory-one-framework\//);
});

test('chapters view renders all nineteen curriculum sections', () => {
  const html = renderApp(state({ view: 'chapters' }));
  assert.equal((html.match(/data-section-id=/g) || []).length, 19);
  assert.match(html, /光合作用与能量转化/);
});

test('review hides the answer and rating controls before reveal', () => {
  const html = renderApp(state({ view: 'review', session: [cards[0]] }));
  assert.match(html, /想好了吗？查看答案/);
  assert.doesNotMatch(html, /data-rating="good"/);
  assert.doesNotMatch(html, new RegExp(cards[0].answer));
});

test('review reveals answer, keywords, trap and four rating controls', () => {
  const html = renderApp(state({ view: 'review', session: [cards[0]], revealed: true }));
  assert.match(html, new RegExp(cards[0].answer));
  assert.match(html, /易错提醒/);
  assert.equal((html.match(/data-rating=/g) || []).length, 4);
});

test('library empty results provide a clear reset action', () => {
  const html = renderApp(state({ view: 'library', query: '绝对不存在的知识词' }));
  assert.match(html, /没有找到/);
  assert.match(html, /清除筛选/);
});

test('profile renders export, import and protected reset actions', () => {
  const html = renderApp(state({ view: 'profile' }));
  assert.match(html, /导出学习进度/);
  assert.match(html, /导入进度/);
  assert.match(html, /重置学习记录/);
});

test('completed session renders a meaningful summary', () => {
  const html = renderApp(state({ view: 'review', sessionResult: { reviewed: 12, remembered: 9, masteryDelta: 6 } }));
  assert.match(html, /本轮完成/);
  assert.match(html, /12/);
  assert.match(html, /继续一轮/);
});
