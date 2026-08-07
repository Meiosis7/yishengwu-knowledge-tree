# Lesson Knowledge–Framework Bridge Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the abrupt jump from first-lesson study to generic chapter tasks with a section-specific framework flow that visibly compresses the same twelve knowledge points into three modules, supports whole-lesson retelling, and teaches question-to-knowledge location.

**Architecture:** Add a focused `lesson-framework-model.js` adapter that derives one framework from the existing `c1s1` lesson detail, without duplicating the lesson content. Add a separate `lesson-framework-views.js` renderer for overview, classify, connect, retell, locate, and complete phases; the existing controller owns the temporary session state and routes into the existing chapter framework only after the section framework is complete. Existing chapter tasks, progress persistence, import/export, and memory-lab links remain unchanged.

**Tech Stack:** Vanilla JavaScript ES modules, Node built-in test runner, Vite 7, existing CSS design system.

## Global Constraints

- Only add the detailed bridge for `c1s1`; other lessons keep the current chapter-framework fallback until their detailed content exists.
- The bridge must consume `getLesson('c1s1').detail` and its exact twelve point IDs; do not create a second content list.
- The section framework does not update long-term mastery; only existing chapter tasks continue to do that.
- Keep the existing chapter framework, memory lab, local storage, import, export, and responsive behavior.
- Use native buttons and controls; do not add dependencies or drag-and-drop.
- Desktop and mobile layouts must have no document-level horizontal overflow.

---

### Task 1: Lesson Framework Adapter

**Files:**
- Create: `compulsory-one-framework/src/lesson-framework-model.js`
- Create: `compulsory-one-framework/tests/lesson-framework-model.test.js`

**Interfaces:**
- Consumes: `getLesson(sectionId)` from `src/lesson-model.js`.
- Produces: `getLessonFramework(sectionId) -> LessonFramework | null`.
- `LessonFramework` contains `sectionId`, `title`, `coreQuestion`, `finalConclusion`, `modules`, `transitions`, `classifyItems`, and `locateScenarios`.

- [ ] **Step 1: Write failing adapter tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from '../src/lesson-model.js';
import { getLessonFramework } from '../src/lesson-framework-model.js';

test('first lesson framework reuses all three modules and twelve source points', () => {
  const lesson = getLesson('c1s1');
  const framework = getLessonFramework('c1s1');
  assert.equal(framework.modules.length, 3);
  assert.deepEqual(
    framework.modules.flatMap((module) => module.points.map((point) => point.id)),
    lesson.studyItems.map((point) => point.id),
  );
  assert.equal(framework.modules.flatMap((module) => module.points).length, 12);
});

test('framework explains module roles, transitions and exam locations', () => {
  const framework = getLessonFramework('c1s1');
  assert.deepEqual(framework.modules.map((module) => module.role), ['理论基础', '事实证据', '层次展开']);
  assert.equal(framework.transitions.length, 3);
  assert.equal(framework.locateScenarios.length, 3);
  assert.ok(framework.modules.every((module) => module.examCue && module.points.every((point) => point.support)));
  assert.equal(getLessonFramework('c1s2'), null);
});
```

- [ ] **Step 2: Run the tests and verify the missing-module failure**

Run: `cd compulsory-one-framework && node --test tests/lesson-framework-model.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lesson-framework-model.js`.

- [ ] **Step 3: Implement the adapter with exact framework metadata**

```js
import { getLesson } from './lesson-model.js';

const moduleMeta = {
  'cell-theory': {
    role: '理论基础',
    shortConclusion: '动植物具有统一的细胞基础',
    examCue: '看见科学家、细胞学说内容、统一性或科学史，先定位到这里。',
  },
  'cell-dependence': {
    role: '事实证据',
    shortConclusion: '细胞是生物体结构和功能的基本单位',
    examCue: '看见病毒、草履虫、受精卵或细胞分工合作，先定位到这里。',
  },
  'system-levels': {
    role: '层次展开',
    shortConclusion: '细胞是最基本的生命系统',
    examCue: '看见种群、群落、生态系统或不同生物的层次特例，先定位到这里。',
  },
};

const transitionSeeds = [
  { id: 'theory-role', moduleId: 'cell-theory', label: '在理论上揭示动植物的统一性' },
  { id: 'evidence-role', moduleId: 'cell-dependence', label: '在事实上证明生命活动依赖细胞' },
  { id: 'levels-role', moduleId: 'system-levels', label: '把细胞放入逐级组织的生命系统' },
];
```

Map every source point to `{ ...point, support: `它是“${shortConclusion}”的一个知识支点。` }`. Add three scenarios with exact module and point IDs:

```js
const locateScenarios = [
  { id: 'history', stem: '魏尔肖提出“细胞通过分裂产生新细胞”，这一资料应回到框架的哪里？', cue: '魏尔肖、修正学说', moduleId: 'cell-theory', pointIds: ['theory-content', 'theory-history'] },
  { id: 'virus', stem: '某病毒离开宿主细胞无法独立增殖，这一资料应调用哪些知识？', cue: '病毒、宿主细胞、无法独立增殖', moduleId: 'cell-dependence', pointIds: ['virus-dependence', 'cell-conclusion'] },
  { id: 'pond', stem: '“一个池塘中的所有鱼”为什么通常既不是种群也不是群落？', cue: '所有鱼、是否同种、是否包含全部生物', moduleId: 'system-levels', pointIds: ['above-levels', 'level-exceptions'] },
];
```

Return `null` when `lesson.detail` is absent.

- [ ] **Step 4: Run adapter tests and verify green**

Run: `cd compulsory-one-framework && node --test tests/lesson-framework-model.test.js`

Expected: 2 tests pass.

- [ ] **Step 5: Commit the adapter**

```bash
git add compulsory-one-framework/src/lesson-framework-model.js compulsory-one-framework/tests/lesson-framework-model.test.js
git commit -m "feat: map lesson knowledge into a framework"
```

### Task 2: Framework Overview and Explicit Knowledge Mapping

**Files:**
- Create: `compulsory-one-framework/src/lesson-framework-views.js`
- Create: `compulsory-one-framework/tests/lesson-framework-views.test.js`
- Modify: `compulsory-one-framework/src/views.js`

**Interfaces:**
- Consumes: `getLessonFramework(state.selectedSectionId)` and state fields from the design.
- Produces: `renderLessonFrameworkView(state)` and stable actions `focus-framework-module`, `focus-framework-point`, and `start-framework-classify`.

- [ ] **Step 1: Write failing overview tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { renderLessonFrameworkView } from '../src/lesson-framework-views.js';

const state = {
  selectedSectionId: 'c1s1', lessonFrameworkPhase: 'overview', lessonFrameworkIndex: 0,
  lessonFrameworkResponse: {}, lessonFrameworkResult: null, lessonFrameworkFocus: 'cell-theory',
};

test('overview visibly compresses twelve learned points into three modules and one conclusion', () => {
  const html = renderLessonFrameworkView(state);
  assert.equal((html.match(/data-bridge-module/g) || []).length, 3);
  assert.equal((html.match(/data-bridge-point/g) || []).length, 12);
  assert.match(html, /框架不是新知识/);
  assert.match(html, /为什么细胞是生命活动的基本单位/);
  assert.match(html, /理论基础/);
  assert.match(html, /事实证据/);
  assert.match(html, /层次展开/);
  assert.match(html, /开始知识归位/);
});

test('focused source point explains its module, conclusion and exact boundary', () => {
  const html = renderLessonFrameworkView({ ...state, lessonFrameworkFocus: 'theory-builders' });
  assert.match(html, /建立者与研究对象/);
  assert.match(html, /动植物具有统一的细胞基础/);
  assert.match(html, /罗伯特·虎克/);
});
```

- [ ] **Step 2: Run and verify the missing-view failure**

Run: `cd compulsory-one-framework && node --test tests/lesson-framework-views.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement shared bridge header and overview renderer**

The overview markup must include:

```html
<section class="page lesson-framework-page">
  <header class="bridge-head">...</header>
  <ol class="bridge-steps">...</ol>
  <aside class="bridge-explainer">框架不是新知识，而是对刚才 12 个知识点的压缩。</aside>
  <div class="framework-bridge">
    <div class="bridge-source">十二个知识支点</div>
    <div class="bridge-modules">三个模块</div>
    <div class="bridge-conclusion">一个核心回答</div>
  </div>
</section>
```

Render every module with `data-bridge-module` and every source point with `data-bridge-point`. The focused detail panel must use the source point's existing `summary`, `trap`, and derived `support`.

- [ ] **Step 4: Wire the new view into the application page map**

Import `renderLessonFrameworkView` in `views.js` and add:

```js
const pages = {
  learn: renderLearnView,
  'lesson-framework': renderLessonFrameworkView,
  overview,
  map: mapView,
  build: buildView,
  mine: mineView,
};
```

- [ ] **Step 5: Run overview and existing view tests**

Run: `cd compulsory-one-framework && node --test tests/lesson-framework-views.test.js tests/views.test.js tests/first-lesson-view.test.js`

Expected: all tests pass.

- [ ] **Step 6: Commit the overview**

```bash
git add compulsory-one-framework/src/lesson-framework-views.js compulsory-one-framework/src/views.js compulsory-one-framework/tests/lesson-framework-views.test.js
git commit -m "feat: show how knowledge becomes a framework"
```

### Task 3: Section Framework Flow and Controller

**Files:**
- Modify: `compulsory-one-framework/src/app.js`
- Modify: `compulsory-one-framework/src/lesson-framework-views.js`
- Modify: `compulsory-one-framework/tests/lesson-framework-views.test.js`
- Modify: `compulsory-one-framework/tests/learning-flow.test.js`

**Interfaces:**
- Consumes: framework adapter and stable actions from Task 2.
- Produces: deterministic transitions `overview -> classify -> connect -> retell -> locate -> complete` and `start-chapter-framework` fallback.

- [ ] **Step 1: Write failing flow tests**

Add to `learning-flow.test.js`:

```js
test('first lesson enters its own framework before chapter tasks', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });
  root.click({ action: 'finish-lesson' });
  root.click({ action: 'start-lesson-framework' });
  assert.equal(app.getState().view, 'lesson-framework');
  assert.equal(app.getState().lessonFrameworkPhase, 'overview');
  assert.equal(app.getState().activeTask, null);
});

test('section framework advances through mapping, connection, retell and location', () => {
  const root = fakeRoot();
  const app = createApp(root, fakeStorage());
  root.click({ action: 'open-lesson', section: 'c1s1' });
  root.click({ action: 'start-lesson-framework' });
  root.click({ action: 'start-framework-classify' });
  assert.equal(app.getState().lessonFrameworkPhase, 'classify');
  for (let index = 0; index < 12; index += 1) {
    const item = app.getState().lessonFramework.classifyItems[index];
    root.click({ action: 'choose-framework-module', value: item.moduleId });
    root.click({ action: 'submit-framework-classify' });
    root.click({ action: 'next-framework-classify' });
  }
  assert.equal(app.getState().lessonFrameworkPhase, 'connect');
});
```

Keep the existing test that starting `c2s3` uses chapter tasks; it proves the fallback remains intact.

- [ ] **Step 2: Run and verify the routing failure**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js`

Expected: FAIL because `start-lesson-framework` still sets `view` to `build`.

- [ ] **Step 3: Add section-framework state and routing**

Initialize:

```js
lessonFramework: null,
lessonFrameworkPhase: 'overview',
lessonFrameworkIndex: 0,
lessonFrameworkResponse: {},
lessonFrameworkResult: null,
lessonFrameworkFocus: null,
```

Change `start-lesson-framework`:

```js
const lessonFramework = getLessonFramework(state.selectedSectionId);
if (lessonFramework) {
  setState({
    view: 'lesson-framework', lessonFramework, lessonFrameworkPhase: 'overview',
    lessonFrameworkIndex: 0, lessonFrameworkResponse: {}, lessonFrameworkResult: null,
    lessonFrameworkFocus: lessonFramework.modules[0].id, activeTask: null,
  });
} else {
  startChapterFramework(getLesson(state.selectedSectionId).chapter.id);
}
```

Extract the existing chapter queue into `startChapterFramework(chapterId)` and call it from `start-chapter-framework`.

- [ ] **Step 4: Implement classify, connect, retell, locate, and complete renderers**

Add one phase renderer per responsibility:

```js
const phaseRenderers = {
  overview: renderBridgeOverview,
  classify: renderBridgeClassify,
  connect: renderBridgeConnect,
  retell: renderBridgeRetell,
  locate: renderBridgeLocate,
  complete: renderBridgeComplete,
};
```

Required visible contracts:

- Classify: `data-framework-module-choice`, point label, three module choices, support explanation after submit.
- Connect: three module cards, three transition choices, and finished sentence `理论基础 → 事实证据 → 层次展开 → 核心结论` after success.
- Retell: three `data-framework-retell-module` sections and twelve `data-framework-retell-point` keywords; no source `summary` text.
- Locate: scenario, three module choices, twelve point choices grouped by module, and cue-to-location explanation after submit.
- Complete: final three-layer framework plus buttons `继续搭建第一章框架` and `进入记忆检查`.

- [ ] **Step 5: Add controller actions with result gates**

Implement stable actions:

```text
focus-framework-module
focus-framework-point
start-framework-classify
choose-framework-module
submit-framework-classify
next-framework-classify
choose-framework-transition
submit-framework-connect
start-framework-retell
finish-framework-retell
choose-locate-module
toggle-locate-point
submit-framework-locate
next-framework-locate
start-chapter-framework
```

Classify and locate only advance after a submitted result. Compare point selections as sets. None of these actions call `persist()`.

- [ ] **Step 6: Run focused and full framework tests**

Run: `cd compulsory-one-framework && node --test tests/lesson-framework-views.test.js tests/learning-flow.test.js`

Expected: focused tests pass.

Run: `cd compulsory-one-framework && npm test`

Expected: all framework tests pass.

- [ ] **Step 7: Commit the full flow**

```bash
git add compulsory-one-framework/src/app.js compulsory-one-framework/src/lesson-framework-views.js compulsory-one-framework/tests
git commit -m "feat: add lesson-specific framework flow"
```

### Task 4: Visual Hierarchy, Responsive Layout, and Delivery Verification

**Files:**
- Modify: `compulsory-one-framework/src/styles.css`
- Modify: `compulsory-one-framework/tests/lesson-styles.test.js`
- Modify: `compulsory-one-framework/README.md`

**Interfaces:**
- Consumes: semantic class names emitted by Tasks 2 and 3.
- Produces: visually distinct source, module, transition, and conclusion layers on desktop and a one-column mobile reading order.

- [ ] **Step 1: Write failing style-contract tests**

```js
test('lesson framework bridge has visual contracts for every semantic layer', () => {
  for (const selector of [
    '.bridge-head', '.bridge-steps', '.bridge-explainer', '.framework-bridge',
    '.bridge-source', '.bridge-modules', '.bridge-conclusion', '.bridge-transition',
    '.framework-classify', '.framework-connect', '.framework-locate',
  ]) assert.match(styles, new RegExp(`\\${selector}\\s*\\{`), `missing ${selector}`);
});

test('mobile bridge becomes one column without document overflow', () => {
  const mobile = styles.slice(styles.indexOf('@media (max-width: 760px)'));
  assert.match(mobile, /\.framework-bridge\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
  assert.match(mobile, /\.bridge-module\s*\{[^}]*grid-template-columns\s*:\s*1fr/s);
});
```

- [ ] **Step 2: Run and verify the missing-selector failure**

Run: `cd compulsory-one-framework && node --test tests/lesson-styles.test.js`

Expected: FAIL on `.bridge-head`.

- [ ] **Step 3: Add the visual system**

Use these layer signals:

- Source points: compact dark cards with `12 KNOWLEDGE POINTS` label and thin neutral borders.
- Module nodes: three large chapter-colored cards numbered `01`, `02`, `03`; each has role, conclusion, exam cue, and four incoming point links.
- Transitions: visible labeled connectors, never unlabeled lines.
- Core conclusion: high-contrast acid card containing the core question and three-part answer.
- Task views: one centered active decision card plus a persistent mini-map showing where the task belongs in the three-layer structure.
- Focused module and its source points share a border and glow, while non-focused layers remain readable rather than disappearing.

At `max-width: 760px`, set `.framework-bridge`, `.bridge-module`, `.framework-classify`, `.framework-connect`, and `.framework-locate` to one column. Allow only internal chip rows to scroll; keep `documentElement.scrollWidth <= clientWidth`.

- [ ] **Step 4: Update the README**

Document the first-lesson sequence as:

```text
3 modules / 12 knowledge points -> see compression -> classify knowledge -> connect the main line -> retell -> locate exam questions -> chapter framework -> memory check
```

State that the section-specific framework is complete for `c1s1`, while the other eighteen lessons retain the generic framework path.

- [ ] **Step 5: Run all automated verification**

```bash
cd compulsory-one-framework && npm test && npm run build
cd ../compulsory-one-memory && npm test && npm run build
git diff --check
```

Expected: zero failures, both Vite builds succeed, and `git diff --check` is silent.

- [ ] **Step 6: Verify the complete browser flow**

Open `http://127.0.0.1:3003/compulsory-one-framework/` and verify:

1. First lesson complete page enters `lesson-framework`, not a chapter classify task.
2. Overview contains 3 modules, 12 source points, 3 transitions, one core question, and no document overflow.
3. Module focus highlights exactly four source points and point focus reveals source explanation, boundary, and support direction.
4. Twelve classify responses advance to connect and each result explains why the point belongs there.
5. Connect success displays `理论基础 → 事实证据 → 层次展开 → 核心结论`.
6. Retell contains 3 modules and 12 keywords but no full explanations.
7. All 3 locate scenarios require module and point selection and produce cue-to-framework feedback.
8. Complete page offers chapter framework and memory check.
9. Repeat the overview and one task at a viewport no wider than 760px; confirm no document overflow.
10. Browser console contains no errors.

- [ ] **Step 7: Commit styling and documentation**

```bash
git add compulsory-one-framework/src/styles.css compulsory-one-framework/tests/lesson-styles.test.js compulsory-one-framework/README.md
git commit -m "feat: finish the knowledge framework bridge"
```

