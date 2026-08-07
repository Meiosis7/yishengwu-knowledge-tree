import test from 'node:test';
import assert from 'node:assert/strict';

import { getPracticeQuestion, practiceQuestions } from '../src/practice-data.js';

test('practice bank covers all six chapters with complete single-choice questions', () => {
  assert.equal(practiceQuestions.length, 6);
  assert.deepEqual(new Set(practiceQuestions.map((question) => question.chapterId)), new Set(['c1', 'c2', 'c3', 'c4', 'c5', 'c6']));

  for (const question of practiceQuestions) {
    assert.equal(question.options.length, 4, `${question.id} should have four options`);
    assert.equal(new Set(question.options.map((option) => option.id)).size, 4);
    assert.ok(question.options.some((option) => option.id === question.answer));
    assert.ok(question.sectionId);
    assert.ok(question.stem);
    assert.ok(question.explanation);
    assert.ok(question.trap);
    assert.ok(question.frameworkRelation);
    assert.ok(question.knowledgePoints.length > 0);
    assert.equal(getPracticeQuestion(question.id), question);
  }
});

test('practice question ids are unique', () => {
  assert.equal(new Set(practiceQuestions.map((question) => question.id)).size, practiceQuestions.length);
});
