import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

function fakeStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
  };
}

function fakeRoot() {
  const listeners = {};
  return {
    innerHTML: '',
    addEventListener(type, handler) {
      listeners[type] = handler;
    },
    click(dataset) {
      listeners.click({ target: { closest: () => ({ dataset }) } });
    },
  };
}

test('app opens in the lesson catalog and enters knowledge organization before recall', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());

  assert.equal(app.getState().view, 'learn');
  assert.equal(app.getState().lessonScreen, 'catalog');

  root.click({ action: 'open-lesson', section: 'c1s1' });
  assert.equal(app.getState().selectedSectionId, 'c1s1');
  assert.equal(app.getState().lessonScreen, 'lesson');
  assert.equal(app.getState().lessonPhase, 'study');

  root.click({ action: 'start-recite' });
  assert.equal(app.getState().lessonPhase, 'recite');
  assert.equal(app.getState().answerRevealed, false);

  root.click({ action: 'reveal-answer' });
  assert.equal(app.getState().answerRevealed, true);
});

test('twelve honest recall marks lead to whole-lesson retell and completion', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });
  root.click({ action: 'start-recite' });

  for (let index = 0; index < 12; index += 1) {
    root.click({ action: 'reveal-answer' });
    root.click({ action: 'mark-recall', mark: index === 1 ? 'hard' : 'known' });
  }

  assert.equal(app.getState().lessonPhase, 'retell');
  assert.equal(Object.keys(app.getState().recallMarks).length, 12);
  assert.equal(app.getState().recallMarks['theory-content'], 'hard');

  root.click({ action: 'finish-lesson' });
  assert.equal(app.getState().lessonPhase, 'complete');
});

test('lesson completion starts chapter-specific framework checks without claiming mastery', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c2s3' });

  const masteryBefore = app.stats().overallMastery;
  root.click({ action: 'start-lesson-framework' });

  assert.equal(app.getState().view, 'build');
  assert.ok(app.getState().dailyTasks.length > 0);
  assert.ok(app.getState().dailyTasks.every((task) => task.chapterId === 'c2'));
  assert.equal(app.stats().overallMastery, masteryBefore);
});
