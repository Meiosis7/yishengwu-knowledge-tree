# Study Before Test Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the compulsory-one framework app into a lesson-first product where students see organized knowledge, memorize it in chunks, then enter framework and memory checks.

**Architecture:** Add a small lesson model that derives a section, its four nodes, and three relationships from the existing framework dataset. Add a focused lesson view module for the study and recitation stages, then connect its actions to the existing app state without changing the task engine or long-term mastery calculation.

**Tech Stack:** Vanilla JavaScript ES modules, Vite 7, Node built-in test runner, existing CSS design system and browser localStorage.

## Global Constraints

- Keep all existing classify, connect, blank, retell, import, export, reset, and memory-lab features.
- Default flow is knowledge organization, chunked recitation, framework reconstruction, then memory checking.
- Cover exactly six chapters and nineteen sections using the existing seventy-six core nodes.
- Do not treat page views or “remembered” clicks as long-term mastery.
- Do not add accounts, cloud sync, AI explanations, voice recognition, or external runtime dependencies.
- Desktop and mobile layouts must not produce horizontal overflow.

---

### Task 1: Lesson Model

**Files:**
- Create: `compulsory-one-framework/src/lesson-model.js`
- Create: `compulsory-one-framework/tests/lesson-model.test.js`

**Interfaces:**
- Consumes: `frameworkChapters`, `frameworkSections`, `frameworkNodes`, `frameworkEdges` from `src/framework-data.js`.
- Produces: `getLesson(sectionId)`, `getFirstLesson()`, `getNextLessonId(sectionId)`, and `lessonCatalog()`.

- [ ] **Step 1: Write the failing lesson model tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { getFirstLesson, getLesson, lessonCatalog } from '../src/lesson-model.js';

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
```

- [ ] **Step 2: Run the test and verify the missing module failure**

Run: `cd compulsory-one-framework && node --test tests/lesson-model.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lesson-model.js`.

- [ ] **Step 3: Implement the derived lesson model**

```js
import { frameworkChapters, frameworkEdges, frameworkNodes, frameworkSections } from './framework-data.js';

export function getLesson(sectionId) {
  const section = frameworkSections.find((item) => item.id === sectionId);
  if (!section) return null;
  const chapter = frameworkChapters.find((item) => item.id === section.chapterId);
  const nodes = frameworkNodes.filter((item) => item.sectionId === sectionId);
  const nodeIds = new Set(nodes.map((node) => node.id));
  const relations = frameworkEdges.filter((edge) => nodeIds.has(edge.from) && nodeIds.has(edge.to));
  return { chapter, section, nodes, relations };
}

export function lessonCatalog() {
  return frameworkChapters.map((chapter) => ({
    ...chapter,
    lessons: frameworkSections.filter((section) => section.chapterId === chapter.id),
  }));
}

export function getFirstLesson() {
  return getLesson(frameworkSections[0].id);
}

export function getNextLessonId(sectionId) {
  const index = frameworkSections.findIndex((section) => section.id === sectionId);
  return frameworkSections[index + 1]?.id || frameworkSections[0].id;
}
```

- [ ] **Step 4: Run the lesson model tests**

Run: `cd compulsory-one-framework && node --test tests/lesson-model.test.js`

Expected: 2 tests pass.

- [ ] **Step 5: Commit the model**

```bash
git add compulsory-one-framework/src/lesson-model.js compulsory-one-framework/tests/lesson-model.test.js
git commit -m "feat: add structured lesson model"
```

### Task 2: Knowledge Organization and Recitation Views

**Files:**
- Create: `compulsory-one-framework/src/lesson-views.js`
- Create: `compulsory-one-framework/tests/lesson-views.test.js`
- Modify: `compulsory-one-framework/src/views.js`

**Interfaces:**
- Consumes: `state.selectedSectionId`, `state.lessonScreen`, `state.lessonPhase`, `state.reciteIndex`, `state.answerRevealed`, and `state.recallMarks`.
- Produces: `renderLearnView(state)` and action attributes `open-lesson`, `back-to-lessons`, `start-recite`, `reveal-answer`, `mark-recall`, `start-retell`, `finish-lesson`, and `start-lesson-framework`.

- [ ] **Step 1: Write failing render tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderLearnView } from '../src/lesson-views.js';

const base = { selectedSectionId: 'c1s1', lessonScreen: 'catalog', lessonPhase: 'study', reciteIndex: 0, answerRevealed: false, recallMarks: {} };

test('catalog presents learning as the primary action and lists nineteen lessons', () => {
  const html = renderLearnView(base);
  assert.match(html, /开始学习第一节/);
  assert.equal((html.match(/data-lesson-card/g) || []).length, 19);
  assert.ok(html.indexOf('知识梳理') < html.indexOf('框架检查'));
});

test('study page displays all four explained points before recitation', () => {
  const html = renderLearnView({ ...base, lessonScreen: 'lesson' });
  assert.equal((html.match(/data-knowledge-point/g) || []).length, 4);
  assert.match(html, /先看懂，再记住/);
  assert.match(html, /开始分段背诵/);
});

test('recitation hides the explanation until reveal', () => {
  const hidden = renderLearnView({ ...base, lessonScreen: 'lesson', lessonPhase: 'recite' });
  const revealed = renderLearnView({ ...base, lessonScreen: 'lesson', lessonPhase: 'recite', answerRevealed: true });
  assert.doesNotMatch(hidden, /data-recall-answer/);
  assert.match(revealed, /data-recall-answer/);
});
```

- [ ] **Step 2: Run the render tests and verify failure**

Run: `cd compulsory-one-framework && node --test tests/lesson-views.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lesson-views.js`.

- [ ] **Step 3: Implement lesson catalog, organized notes, chunk recitation, and whole-lesson retell**

Use `getLesson()` and `lessonCatalog()` to render:

```js
export function renderLearnView(state) {
  if (state.lessonScreen === 'catalog') return renderCatalog(state);
  if (state.lessonPhase === 'study') return renderStudy(state);
  if (state.lessonPhase === 'recite') return renderRecite(state);
  if (state.lessonPhase === 'retell') return renderRetell(state);
  return renderComplete(state);
}
```

The study renderer must output one `data-knowledge-point` article for each node and relation labels between adjacent nodes. The recite renderer must omit the `node.summary` string until `answerRevealed` is true. The complete renderer must put “进入框架检查” before the memory-lab link.

- [ ] **Step 4: Make the framework shell lesson-first**

Change the nav entries in `src/views.js` to:

```js
[['learn', '学知识'], ['map', '知识地图'], ['build', '框架检查'], ['mine', '我的学习']]
```

Import `renderLearnView`, include it in the page map, and keep the old `overview` renderer only as an internal helper if needed by the learning catalog.

- [ ] **Step 5: Run render and existing view tests**

Run: `cd compulsory-one-framework && node --test tests/lesson-views.test.js tests/views.test.js`

Expected: all tests pass, with existing task pages still rendered.

- [ ] **Step 6: Commit the learning views**

```bash
git add compulsory-one-framework/src/lesson-views.js compulsory-one-framework/src/views.js compulsory-one-framework/tests/lesson-views.test.js compulsory-one-framework/tests/views.test.js
git commit -m "feat: present knowledge before recall"
```

### Task 3: Learning Flow State and Interaction

**Files:**
- Modify: `compulsory-one-framework/src/app.js`
- Create: `compulsory-one-framework/tests/learning-flow.test.js`

**Interfaces:**
- Consumes: lesson action attributes from `renderLearnView(state)`.
- Produces: deterministic transitions from catalog to study, recite, retell, complete, and chapter-specific framework checks.

- [ ] **Step 1: Write failing state transition tests**

Create a minimal fake root and storage matching the patterns in existing tests, then assert:

```js
assert.equal(app.getState().view, 'learn');
root.click('[data-action="open-lesson"]');
assert.equal(app.getState().lessonPhase, 'study');
root.click('[data-action="start-recite"]');
assert.equal(app.getState().lessonPhase, 'recite');
root.click('[data-action="reveal-answer"]');
assert.equal(app.getState().answerRevealed, true);
```

- [ ] **Step 2: Run the interaction test and verify it fails on the old overview state**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js`

Expected: FAIL because the initial view is `overview` and lesson actions are not handled.

- [ ] **Step 3: Add lesson state and handlers**

Initialize:

```js
view: 'learn',
selectedSectionId: 'c1s1',
lessonScreen: 'catalog',
lessonPhase: 'study',
reciteIndex: 0,
answerRevealed: false,
recallMarks: {},
```

Implement action handlers so `mark-recall` stores only session state, advances after each mark, and changes to `retell` after the fourth point. `finish-lesson` changes to `complete`. `start-lesson-framework` filters `buildTasks` by the selected lesson's chapter and calls the existing `startQueue()`.

- [ ] **Step 4: Run interaction and complete app tests**

Run: `cd compulsory-one-framework && npm test`

Expected: all framework tests pass.

- [ ] **Step 5: Commit flow state**

```bash
git add compulsory-one-framework/src/app.js compulsory-one-framework/tests/learning-flow.test.js
git commit -m "feat: connect lesson learning flow"
```

### Task 4: Distinctive Responsive Learning Layout and Final Verification

**Files:**
- Modify: `compulsory-one-framework/src/styles.css`
- Modify: `compulsory-one-framework/README.md`
- Test: all tests in `compulsory-one-framework/tests/` and `compulsory-one-memory/tests/`.

**Interfaces:**
- Consumes: semantic class names emitted by `lesson-views.js`.
- Produces: desktop and mobile lesson reading layouts with no horizontal overflow.

- [ ] **Step 1: Add semantic assertions for the new layout hooks**

Extend `tests/lesson-views.test.js` to assert the catalog, lesson breadcrumb, knowledge chain, recall card, and completion actions each render a dedicated class.

- [ ] **Step 2: Run the layout assertion and verify it fails before CSS-oriented markup is complete**

Run: `cd compulsory-one-framework && node --test tests/lesson-views.test.js`

Expected: FAIL on a missing class such as `knowledge-chain`.

- [ ] **Step 3: Style the learning experience**

Add focused styles for `.learn-hero`, `.lesson-catalog`, `.lesson-card`, `.lesson-reader`, `.knowledge-chain`, `.knowledge-point`, `.recall-stage`, `.recall-answer`, `.lesson-retell`, and `.lesson-complete`. At `max-width: 760px`, collapse grids to one column, keep actions full-width, and allow all content containers to shrink with `min-width: 0`.

- [ ] **Step 4: Update product documentation**

Update `README.md` so the first described flow is “知识梳理 → 分段背诵 → 框架检查 → 记忆实验室”, followed by the retained map and progress features.

- [ ] **Step 5: Run automated verification**

Run:

```bash
cd compulsory-one-framework && npm test && npm run build
cd ../compulsory-one-memory && npm test && npm run build
git diff --check
```

Expected: all tests pass, both Vite builds complete, and `git diff --check` returns no output.

- [ ] **Step 6: Verify the real browser flow**

In the in-app browser, verify catalog → first lesson → recite hidden → reveal → four marks → retell → complete → framework check. Repeat at a narrow viewport and assert `scrollWidth <= clientWidth`.

- [ ] **Step 7: Commit the verified learning loop**

```bash
git add compulsory-one-framework
git commit -m "feat: make learning precede testing"
```
