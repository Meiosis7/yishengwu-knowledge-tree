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

test('app opens in the lesson catalog and lets the first lesson choose knowledge before recall', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());

  assert.equal(app.getState().view, 'learn');
  assert.equal(app.getState().lessonScreen, 'catalog');

  root.click({ action: 'open-lesson', section: 'c1s1' });
  assert.equal(app.getState().selectedSectionId, 'c1s1');
  assert.equal(app.getState().lessonScreen, 'lesson');
  assert.equal(app.getState().lessonPhase, 'menu');

  root.click({ action: 'select-lesson-activity', activity: 'study' });
  assert.equal(app.getState().lessonPhase, 'study');

  root.click({ action: 'start-recite' });
  assert.equal(app.getState().lessonPhase, 'recite');
  assert.equal(app.getState().answerRevealed, false);

  root.click({ action: 'reveal-answer' });
  assert.equal(app.getState().answerRevealed, true);
});

test('query view initializes only direct practice and mine destinations', () => {
  const originalLocation = globalThis.location;
  Object.defineProperty(globalThis, 'location', { configurable: true, value: { search: '?view=practice' } });
  const practiceApp = createApp(fakeRoot(), fakeStorage());
  assert.equal(practiceApp.getState().view, 'practice');

  Object.defineProperty(globalThis, 'location', { configurable: true, value: { search: '?view=mine' } });
  const mineApp = createApp(fakeRoot(), fakeStorage());
  assert.equal(mineApp.getState().view, 'mine');

  Object.defineProperty(globalThis, 'location', { configurable: true, value: { search: '?view=map' } });
  const defaultApp = createApp(fakeRoot(), fakeStorage());
  assert.equal(defaultApp.getState().view, 'learn');
  Object.defineProperty(globalThis, 'location', { configurable: true, value: originalLocation });
});

test('first lesson can start recall from any selected knowledge point', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });

  root.click({ action: 'select-lesson-activity', activity: 'recite-point', reciteIndex: '6' });

  assert.equal(app.getState().lessonPhase, 'recite');
  assert.equal(app.getState().reciteIndex, 6);
  assert.equal(app.getState().answerRevealed, false);
});

test('confirmations preserve scroll while new learning content resets it', () => {
  const root = fakeRoot();
  const scrollCalls = [];
  const viewport = { scrollTo: (options) => scrollCalls.push(options) };
  const app = createApp(root, fakeStorage(), viewport);

  assert.equal(scrollCalls.length, 1, 'initial render starts at the top');

  root.click({ action: 'open-lesson', section: 'c1s1' });
  root.click({ action: 'select-lesson-activity', activity: 'recite-point', reciteIndex: '6' });
  assert.equal(scrollCalls.length, 3, 'entering a lesson and a recall point resets scroll');

  root.click({ action: 'reveal-answer' });
  assert.equal(scrollCalls.length, 3, 'revealing the answer stays at the confirmation controls');

  root.click({ action: 'mark-recall', mark: 'known' });
  assert.equal(scrollCalls.length, 4, 'advancing to the next recall point resets scroll');

  root.click({ action: 'open-lesson-menu' });
  root.click({ action: 'select-lesson-activity', activity: 'framework-classify' });
  assert.equal(scrollCalls.length, 6, 'opening a different activity resets scroll');

  const item = app.getState().lessonFramework.classifyItems[0];
  root.click({ action: 'choose-framework-module', value: item.moduleId });
  root.click({ action: 'submit-framework-classify' });
  assert.equal(scrollCalls.length, 6, 'choosing and confirming on the same framework item preserve scroll');

  root.click({ action: 'next-framework-classify' });
  assert.equal(scrollCalls.length, 7, 'the next framework item resets scroll');
  assert.deepEqual(scrollCalls.at(-1), { top: 0, behavior: 'instant' });
});

test('first lesson menu keeps framework activities out of the student flow', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });
  assert.doesNotMatch(root.innerHTML, /data-activity="framework-/);
  assert.doesNotMatch(root.innerHTML, /框架/);
});

test('lessons without a detailed console still open in study mode', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());

  root.click({ action: 'open-lesson', section: 'c1s2' });

  assert.equal(app.getState().lessonPhase, 'study');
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

test('first lesson enters its own framework before chapter tasks', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });
  root.click({ action: 'finish-lesson' });
  root.click({ action: 'start-lesson-framework' });

  assert.equal(app.getState().view, 'lesson-framework');
  assert.equal(app.getState().lessonFrameworkPhase, 'overview');
  assert.equal(app.getState().lessonFramework.modules.length, 3);
  assert.equal(app.getState().activeTask, null);
});

test('section framework advances from twelve mappings to connection without changing mastery', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  const masteryBefore = app.stats().overallMastery;
  root.click({ action: 'open-lesson', section: 'c1s1' });
  root.click({ action: 'start-lesson-framework' });
  root.click({ action: 'start-framework-classify' });

  assert.equal(app.getState().lessonFrameworkPhase, 'classify');
  for (let index = 0; index < 12; index += 1) {
    const item = app.getState().lessonFramework.classifyItems[index];
    root.click({ action: 'choose-framework-module', value: item.moduleId });
    root.click({ action: 'submit-framework-classify' });
    assert.equal(app.getState().lessonFrameworkResult.passed, true);
    root.click({ action: 'next-framework-classify' });
  }

  assert.equal(app.getState().lessonFrameworkPhase, 'connect');
  assert.equal(app.getState().lessonFrameworkIndex, 0);
  assert.equal(app.stats().overallMastery, masteryBefore);
});

test('connection, retell and three locations finish the section framework', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });
  root.click({ action: 'start-lesson-framework' });

  root.click({ action: 'start-framework-connect' });
  for (const transition of app.getState().lessonFramework.transitions) {
    root.click({ action: 'choose-framework-transition', transition: transition.id, value: transition.moduleId });
  }
  root.click({ action: 'submit-framework-connect' });
  assert.equal(app.getState().lessonFrameworkResult.passed, true);
  root.click({ action: 'start-framework-retell' });
  assert.equal(app.getState().lessonFrameworkPhase, 'retell');
  root.click({ action: 'finish-framework-retell' });
  assert.equal(app.getState().lessonFrameworkPhase, 'locate');

  for (let index = 0; index < 3; index += 1) {
    const scenario = app.getState().lessonFramework.locateScenarios[index];
    root.click({ action: 'choose-locate-module', value: scenario.moduleId });
    for (const pointId of scenario.pointIds) root.click({ action: 'toggle-locate-point', point: pointId });
    root.click({ action: 'submit-framework-locate' });
    assert.equal(app.getState().lessonFrameworkResult.passed, true);
    root.click({ action: 'next-framework-locate' });
  }

  assert.equal(app.getState().lessonFrameworkPhase, 'complete');
});

test('a wrong framework connection can be retried', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });
  root.click({ action: 'start-lesson-framework' });
  root.click({ action: 'start-framework-connect' });
  root.click({ action: 'submit-framework-connect' });

  assert.equal(app.getState().lessonFrameworkResult.passed, false);
  root.click({ action: 'retry-framework-connect' });
  assert.equal(app.getState().lessonFrameworkResult, null);
  assert.deepEqual(app.getState().lessonFrameworkResponse, { transitions: {} });
});

test('practice starts clean and records one answer only after submission', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());

  root.click({ action: 'start-practice' });
  assert.equal(app.getState().view, 'practice');
  assert.equal(app.getState().practiceIndex, 0);
  assert.equal(app.getState().practiceChoice, null);
  assert.deepEqual(app.getState().practiceAnswers, []);

  root.click({ action: 'submit-practice-answer' });
  assert.equal(app.getState().practiceResult, null);
  assert.deepEqual(app.getState().practiceAnswers, []);

  root.click({ action: 'choose-practice-answer', value: 'B' });
  root.click({ action: 'submit-practice-answer' });
  assert.equal(app.getState().practiceResult.passed, true);
  assert.equal(app.getState().practiceAnswers.length, 1);

  root.click({ action: 'submit-practice-answer' });
  assert.equal(app.getState().practiceAnswers.length, 1, 'duplicate submissions do not duplicate the score');
});

test('practice advances, clears the choice and can restart after its summary', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'start-practice' });

  const answers = ['B', 'D', 'A', 'A', 'C', 'B'];
  for (const answer of answers) {
    root.click({ action: 'choose-practice-answer', value: answer });
    root.click({ action: 'submit-practice-answer' });
    root.click({ action: 'next-practice-question' });
  }

  assert.equal(app.getState().practiceIndex, 6);
  assert.equal(app.getState().practiceChoice, null);
  assert.equal(app.getState().practiceResult, null);
  assert.equal(app.getState().practiceAnswers.length, 6);

  root.click({ action: 'restart-practice' });
  assert.equal(app.getState().practiceIndex, 0);
  assert.deepEqual(app.getState().practiceAnswers, []);
});

test('practice feedback can return to the exact lesson without changing mastery', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  const masteryBefore = app.stats().overallMastery;
  root.click({ action: 'start-practice' });
  root.click({ action: 'choose-practice-answer', value: 'A' });
  root.click({ action: 'submit-practice-answer' });
  root.click({ action: 'review-practice-knowledge' });

  assert.equal(app.getState().view, 'learn');
  assert.equal(app.getState().selectedSectionId, 'c1s1');
  assert.equal(app.getState().lessonScreen, 'lesson');
  assert.equal(app.getState().lessonPhase, 'study');
  assert.equal(app.stats().overallMastery, masteryBefore);
});

test('returning from knowledge review preserves the active practice session', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'start-practice' });
  root.click({ action: 'choose-practice-answer', value: 'A' });
  root.click({ action: 'submit-practice-answer' });
  root.click({ action: 'review-practice-knowledge' });

  root.click({ action: 'go', view: 'practice' });
  assert.equal(app.getState().practiceIndex, 0);
  assert.equal(app.getState().practiceAnswers.length, 1);
  assert.ok(app.getState().practiceResult, 'the submitted feedback is still available');

  root.click({ action: 'next-practice-question' });
  assert.equal(app.getState().practiceIndex, 1);
});

test('practice summary can open an exact weak lesson without changing the score', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'start-practice' });
  root.click({ action: 'choose-practice-answer', value: 'A' });
  root.click({ action: 'submit-practice-answer' });
  root.click({ action: 'next-practice-question' });

  root.click({ action: 'review-practice-section', section: 'c1s1' });
  assert.equal(app.getState().view, 'learn');
  assert.equal(app.getState().selectedSectionId, 'c1s1');
  assert.equal(app.getState().lessonPhase, 'study');
  assert.equal(app.getState().practiceAnswers.length, 1);
});
