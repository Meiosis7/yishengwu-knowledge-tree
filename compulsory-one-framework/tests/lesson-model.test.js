import test from 'node:test';
import assert from 'node:assert/strict';
import { getFirstLesson, getLesson, getNextLessonId, lessonCatalog } from '../src/lesson-model.js';

test('catalog covers six chapters and nineteen lessons', () => {
  const catalog = lessonCatalog();

  assert.equal(catalog.length, 6);
  assert.equal(catalog.flatMap((chapter) => chapter.lessons).length, 19);
});

test('lesson exposes four knowledge points and three logical relationships', () => {
  const lesson = getLesson('c1s1');

  assert.equal(lesson.nodes.length, 4);
  assert.equal(lesson.relations.length, 3);
  assert.ok(lesson.nodes.every((node) => node.summary && node.memoryCue && node.tags.length));
  assert.equal(getFirstLesson().section.id, 'c1s1');
});

test('enriched first lesson exposes twelve study items without changing generic nodes', () => {
  const first = getLesson('c1s1');
  const second = getLesson('c1s2');

  assert.equal(first.nodes.length, 4);
  assert.equal(first.studyItems.length, 12);
  assert.equal(first.detail.modules.length, 3);
  assert.equal(second.studyItems.length, 4);
  assert.equal(second.detail, null);
});

test('lesson sequence advances through the curriculum and wraps after the last lesson', () => {
  assert.equal(getNextLessonId('c1s1'), 'c1s2');
  assert.equal(getNextLessonId('c6s3'), 'c1s1');
  assert.equal(getLesson('missing'), null);
});
