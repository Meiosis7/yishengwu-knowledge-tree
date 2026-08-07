import test from 'node:test';
import assert from 'node:assert/strict';

import { practiceQuestions } from '../src/practice-data.js';
import { renderPracticeView } from '../src/practice-view.js';

function state(patch = {}) {
  return {
    practiceIndex: 0,
    practiceChoice: null,
    practiceResult: null,
    practiceAnswers: [],
    ...patch,
  };
}

test('unanswered practice hides knowledge and framework feedback', () => {
  const question = practiceQuestions[0];
  const html = renderPracticeView(state());

  assert.match(html, new RegExp(question.stem));
  assert.equal((html.match(/data-practice-option/g) || []).length, 4);
  assert.match(html, /data-action="submit-practice-answer"/);
  assert.match(html, /disabled/);
  assert.doesNotMatch(html, /考查知识点/);
  assert.doesNotMatch(html, new RegExp(question.explanation));
  assert.doesNotMatch(html, new RegExp(question.frameworkRelation));
});

test('submitted practice explains answer, knowledge relation and error boundary', () => {
  const question = practiceQuestions[0];
  const html = renderPracticeView(state({
    practiceChoice: question.answer,
    practiceResult: { passed: true, selectedOptionId: question.answer, correctOptionId: question.answer },
    practiceAnswers: [{ questionId: question.id, passed: true }],
  }));

  assert.match(html, /回答正确/);
  assert.match(html, /考查知识点/);
  assert.match(html, /知识关系/);
  assert.doesNotMatch(html, /框架关系/);
  assert.match(html, new RegExp(question.explanation));
  assert.match(html, new RegExp(question.frameworkRelation));
  assert.match(html, new RegExp(question.trap));
  assert.match(html, /data-action="review-practice-knowledge"/);
  assert.match(html, /data-action="next-practice-question"/);
});

test('completed practice renders a useful session summary', () => {
  const html = renderPracticeView(state({
    practiceIndex: practiceQuestions.length,
    practiceAnswers: practiceQuestions.map((question, index) => ({ questionId: question.id, passed: index < 4 })),
  }));

  assert.match(html, /本轮完成/);
  assert.match(html, /4 \/ 6/);
  assert.match(html, new RegExp(practiceQuestions[4].knowledgePoints[0]));
  assert.match(html, /data-action="review-practice-section" data-section="c5s2"/);
  assert.match(html, /data-action="restart-practice"/);
  assert.match(html, /data-action="go" data-view="learn"/);
});
