# First Lesson Learning Console Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let students enter the first lesson through a free-choice learning console and directly open any knowledge, recall, framework, or exam-location activity without falsely advancing mastery.

**Architecture:** Add one focused console renderer that derives its point picker from the existing detailed lesson data. Extend the existing controller with two navigation actions that initialize each destination deterministically, and reuse all existing study/framework views rather than duplicating task logic. Add a shared menu button to every first-lesson screen.

**Tech Stack:** Vanilla JavaScript ES modules, Node built-in test runner, Vite 7, existing CSS design system.

## Global Constraints

- Apply the learning console only to `c1s1`; the other eighteen lessons retain their current behavior.
- Show a recommended order but never lock an activity.
- Allow direct selection of any of the twelve recall points.
- Direct navigation must not update long-term framework mastery.
- Direct framework entry must reset that activity's index, response, and result.
- All first-lesson study and lesson-framework pages must offer `open-lesson-menu`.
- Desktop and mobile layouts must not create document-level horizontal overflow.

---

### Task 1: Learning Console Renderer

**Files:**
- Create: `compulsory-one-framework/src/lesson-menu-view.js`
- Create: `compulsory-one-framework/tests/lesson-menu-view.test.js`
- Modify: `compulsory-one-framework/src/lesson-views.js`

**Interfaces:**
- Consumes: `lesson` from `getLesson('c1s1')`, `state.recallMarks`.
- Produces: `renderLessonMenu(state, lesson) -> string` with eight `data-lesson-activity` cards and twelve `data-recall-point` buttons.

- [ ] **Step 1: Write failing renderer tests**

```js
test('first lesson menu exposes eight unlocked activities in three learning groups', () => {
  const html = renderLearnView({ ...state, lessonPhase: 'menu' });
  assert.equal((html.match(/data-lesson-activity/g) || []).length, 8);
  assert.match(html, /先建立知识/);
  assert.match(html, /再形成框架/);
  assert.match(html, /最后调用知识/);
  assert.doesNotMatch(html, /disabled|已锁定/);
});

test('menu lets the learner choose any of twelve recall points', () => {
  const html = renderLearnView({ ...state, lessonPhase: 'menu' });
  assert.equal((html.match(/data-recall-point/g) || []).length, 12);
  assert.match(html, /data-recite-index="6"/);
});
```

- [ ] **Step 2: Run renderer tests and verify red**

Run: `cd compulsory-one-framework && node --test tests/lesson-menu-view.test.js`

Expected: FAIL because `lessonPhase: 'menu'` still renders the study page and contains no activity cards.

- [ ] **Step 3: Implement the focused console renderer**

Create `lesson-menu-view.js` with three groups and eight activities:

```js
const groups = [
  { id: 'knowledge', number: '01', title: '先建立知识', activities: ['study', 'recite', 'lesson-retell'] },
  { id: 'framework', number: '02', title: '再形成框架', activities: ['framework-overview', 'framework-classify', 'framework-connect'] },
  { id: 'use', number: '03', title: '最后调用知识', activities: ['framework-locate', 'memory'] },
];

export function renderLessonMenu(state, lesson) {
  // Render native buttons for internal activities and a native link for memory.
  // Build recall point buttons by iterating lesson.detail.modules and module.points.
}
```

Every internal card uses `data-action="select-lesson-activity" data-activity="..."`; each point uses `data-action="select-lesson-activity" data-activity="recite-point" data-recite-index="..."`.

- [ ] **Step 4: Route `lessonPhase: 'menu'` through `renderLessonMenu`**

```js
import { renderLessonMenu } from './lesson-menu-view.js';

if (state.lessonPhase === 'menu' && lesson.detail) return renderLessonMenu(state, lesson);
```

- [ ] **Step 5: Run renderer tests and existing lesson view tests**

Run: `cd compulsory-one-framework && node --test tests/lesson-menu-view.test.js tests/lesson-views.test.js tests/first-lesson-view.test.js`

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add compulsory-one-framework/src/lesson-menu-view.js compulsory-one-framework/src/lesson-views.js compulsory-one-framework/tests/lesson-menu-view.test.js
git commit -m "feat: add first lesson learning console"
```

### Task 2: Deterministic Free-Choice Navigation

**Files:**
- Modify: `compulsory-one-framework/src/app.js`
- Modify: `compulsory-one-framework/tests/learning-flow.test.js`

**Interfaces:**
- Consumes: `open-lesson-menu`, `select-lesson-activity`, `target.dataset.activity`, and optional `target.dataset.reciteIndex`.
- Produces: deterministic state transitions into existing learning and lesson-framework phases.

- [ ] **Step 1: Write failing controller tests**

```js
test('first lesson opens in its free-choice console and can select the seventh recall point', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });
  assert.equal(app.getState().lessonPhase, 'menu');
  root.click({ action: 'select-lesson-activity', activity: 'recite-point', reciteIndex: '6' });
  assert.equal(app.getState().lessonPhase, 'recite');
  assert.equal(app.getState().reciteIndex, 6);
});

test('each framework activity can be opened directly without changing mastery', () => {
  for (const [activity, phase] of [['framework-overview','overview'],['framework-classify','classify'],['framework-connect','connect'],['framework-locate','locate']]) {
    root.click({ action: 'select-lesson-activity', activity });
    assert.equal(app.getState().view, 'lesson-framework');
    assert.equal(app.getState().lessonFrameworkPhase, phase);
    assert.equal(app.stats().overallMastery, masteryBefore);
    root.click({ action: 'open-lesson-menu' });
  }
});
```

Add a separate assertion that opening `c1s2` still produces `lessonPhase: 'study'`.

- [ ] **Step 2: Run controller tests and verify red**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js`

Expected: FAIL because `c1s1` opens in `study` and the new actions are not handled.

- [ ] **Step 3: Add activity initialization helpers**

```js
function openLessonFrameworkPhase(phase) {
  const lessonFramework = getLessonFramework(state.selectedSectionId);
  if (!lessonFramework) return startChapterFramework(getLesson(state.selectedSectionId).chapter.id);
  const response = phase === 'connect' ? { transitions: {} }
    : phase === 'locate' ? { moduleId: null, pointIds: [] }
      : {};
  setState({
    view: 'lesson-framework', lessonFramework, lessonFrameworkPhase: phase,
    lessonFrameworkIndex: 0, lessonFrameworkResponse: response,
    lessonFrameworkResult: null, lessonFrameworkFocus: lessonFramework.modules[0].id,
    activeTask: null,
  });
}
```

Open `c1s1` with `lessonPhase: 'menu'`; keep other lessons on `study`.

- [ ] **Step 4: Implement menu and activity actions**

```js
if (action === 'open-lesson-menu') setState({ view: 'learn', lessonScreen: 'lesson', lessonPhase: 'menu', answerRevealed: false });
if (action === 'select-lesson-activity') {
  const activity = target.dataset.activity;
  if (activity === 'study') setState({ view: 'learn', lessonPhase: 'study' });
  if (activity === 'recite') setState({ view: 'learn', lessonPhase: 'recite', reciteIndex: 0, answerRevealed: false });
  if (activity === 'recite-point') setState({ view: 'learn', lessonPhase: 'recite', reciteIndex: Number(target.dataset.reciteIndex), answerRevealed: false });
  if (activity === 'lesson-retell') setState({ view: 'learn', lessonPhase: 'retell', answerRevealed: false });
  if (activity.startsWith('framework-')) openLessonFrameworkPhase(activity.replace('framework-', ''));
}
```

Ignore unknown activities and keep the menu visible.

- [ ] **Step 5: Run controller tests and full framework tests**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js && npm test`

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add compulsory-one-framework/src/app.js compulsory-one-framework/tests/learning-flow.test.js
git commit -m "feat: allow direct first lesson activity navigation"
```

### Task 3: Shared Menu Access From Every First-Lesson Screen

**Files:**
- Modify: `compulsory-one-framework/src/lesson-views.js`
- Modify: `compulsory-one-framework/src/lesson-framework-views.js`
- Modify: `compulsory-one-framework/tests/lesson-views.test.js`
- Modify: `compulsory-one-framework/tests/lesson-framework-views.test.js`

**Interfaces:**
- Produces: one `data-action="open-lesson-menu"` button on every first-lesson learning and framework screen.

- [ ] **Step 1: Write failing navigation tests**

```js
for (const phase of ['study', 'recite', 'retell', 'complete']) {
  const html = renderLearnView({ ...state, lessonPhase: phase });
  assert.match(html, /data-action="open-lesson-menu"/);
}

for (const phase of ['overview', 'classify', 'connect', 'retell', 'locate', 'complete']) {
  const html = renderLessonFrameworkView({ ...state, lessonFrameworkPhase: phase });
  assert.match(html, /data-action="open-lesson-menu"/);
}
```

- [ ] **Step 2: Run view tests and verify red**

Run: `cd compulsory-one-framework && node --test tests/lesson-views.test.js tests/lesson-framework-views.test.js`

Expected: FAIL because no shared menu button exists.

- [ ] **Step 3: Add the menu button to shared headers**

In `lessonHeader`, add the button only when `lesson.detail` is present:

```html
<button class="lesson-menu-trigger" data-action="open-lesson-menu">选择学习内容</button>
```

In `bridgeHead`, replace the existing back-only area with:

```html
<div class="bridge-head__nav">
  <button data-action="open-lesson-menu">← 选择学习内容</button>
  <button data-action="back-to-lesson-complete">回到本节完成页</button>
</div>
```

- [ ] **Step 4: Run view and controller tests**

Run: `cd compulsory-one-framework && node --test tests/lesson-views.test.js tests/lesson-framework-views.test.js tests/learning-flow.test.js`

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add compulsory-one-framework/src/lesson-views.js compulsory-one-framework/src/lesson-framework-views.js compulsory-one-framework/tests/lesson-views.test.js compulsory-one-framework/tests/lesson-framework-views.test.js
git commit -m "feat: make the lesson menu available everywhere"
```

### Task 4: Responsive Visual System, Documentation, and Acceptance

**Files:**
- Modify: `compulsory-one-framework/src/styles.css`
- Modify: `compulsory-one-framework/tests/lesson-styles.test.js`
- Modify: `compulsory-one-framework/README.md`

**Interfaces:**
- Produces: `.lesson-console`, `.console-route`, `.console-activity`, `.console-recall-picker`, `.lesson-menu-trigger`, and mobile single-column rules.

- [ ] **Step 1: Write failing style tests**

```js
for (const selector of ['.lesson-console','.console-route','.console-activity','.console-recall-picker','.lesson-menu-trigger']) {
  assert.match(styles, new RegExp(`\\${selector}\\s*\\{`));
}
const mobile = styles.slice(styles.indexOf('@media (max-width: 760px)'));
assert.match(mobile, /\.console-route\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
assert.match(mobile, /\.console-recall-picker\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
```

- [ ] **Step 2: Run style tests and verify red**

Run: `cd compulsory-one-framework && node --test tests/lesson-styles.test.js`

Expected: FAIL for the missing console selectors.

- [ ] **Step 3: Implement the console visual hierarchy and responsive rules**

Use a three-stage vertical route with group number, purpose, cards, and connector. Use acid green only for the recommended start and active record states. At `max-width: 760px`, use one-column groups/cards and a one-column recall picker; ensure all children use `min-width: 0`.

- [ ] **Step 4: Update README usage order**

Document that the first lesson opens in a free-choice console, every task is unlocked, and direct entry does not equal mastery.

- [ ] **Step 5: Run complete automated verification**

Run: `cd compulsory-one-framework && npm test && npm run build`

Expected: all framework tests pass and Vite production build exits 0.

Run: `cd compulsory-one-memory && npm test && npm run build`

Expected: all memory tests pass and Vite production build exits 0.

- [ ] **Step 6: Browser acceptance**

Verify at `http://127.0.0.1:3003/compulsory-one-framework/`:

- first lesson opens directly to the console;
- all eight activity cards are available;
- point 7 opens recall item `7 / 12`;
- study, retell, overview, classify, connect, and locate open directly;
- every destination returns to the console;
- desktop and 390 px mobile viewport have no document-level horizontal overflow.

- [ ] **Step 7: Commit**

```bash
git add compulsory-one-framework/src/styles.css compulsory-one-framework/tests/lesson-styles.test.js compulsory-one-framework/README.md
git commit -m "style: design the free-choice learning console"
```
