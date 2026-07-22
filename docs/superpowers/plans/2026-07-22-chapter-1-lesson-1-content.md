# Chapter 1 Lesson 1 Clear Content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the shallow four-point treatment of “细胞是生命活动的基本单位” with a three-module, twelve-point lesson and a matching twelve-item recitation flow.

**Architecture:** Keep the generic nineteen-lesson framework data unchanged and add one isolated enrichment record for `c1s1`. The lesson model merges enrichment into the generic lesson interface, and the lesson view selects detailed components only when enrichment exists so the other eighteen lessons and all existing checks remain stable.

**Tech Stack:** Vanilla JavaScript ES modules, Node built-in test runner, Vite 7, existing CSS design system.

## Global Constraints

- Only enrich `c1s1`; do not expand the other eighteen lessons.
- Use the local 2019 PEP lesson guide, dictation sheet, and exam-error notes as content sources.
- Include exactly three modules and twelve recallable knowledge points.
- Do not count page reading or “remembered” clicks as long-term mastery.
- Keep the original framework check, memory lab, storage, import, export, and responsive behavior.
- Do not copy the source worksheets wholesale or add external dependencies.

---

### Task 1: First-Lesson Enrichment Data

**Files:**
- Create: `compulsory-one-framework/src/lesson-content.js`
- Create: `compulsory-one-framework/tests/lesson-content.test.js`

**Interfaces:**
- Produces: `lessonDetails.c1s1` and `getLessonDetail(sectionId)`.
- Each module has `id`, `title`, `question`, `conclusion`, `points`, `recitation`, and `traps`.
- Each point has `id`, `label`, `prompt`, `summary`, `memoryCue`, `trap`, and `tags`.

- [ ] **Step 1: Write failing content-structure tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { getLessonDetail } from '../src/lesson-content.js';

test('c1s1 has three modules and twelve complete points', () => {
  const detail = getLessonDetail('c1s1');
  assert.equal(detail.modules.length, 3);
  assert.equal(detail.modules.flatMap((module) => module.points).length, 12);
  assert.ok(detail.modules.flatMap((module) => module.points).every((point) =>
    point.prompt && point.summary && point.memoryCue && point.trap && point.tags.length));
});

test('c1s1 includes required evidence structures and common traps', () => {
  const detail = getLessonDetail('c1s1');
  assert.equal(detail.timeline.length, 4);
  assert.equal(detail.lifeEvidence.length, 3);
  assert.equal(detail.levelComparison.length, 3);
  assert.ok(detail.modules.flatMap((module) => module.traps).length >= 6);
  assert.equal(getLessonDetail('c1s2'), null);
});
```

- [ ] **Step 2: Run and observe the missing-module failure**

Run: `cd compulsory-one-framework && node --test tests/lesson-content.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lesson-content.js`.

- [ ] **Step 3: Implement the enrichment record**

Create these exact module and point IDs:

```js
export const lessonDetails = {
  c1s1: {
    coreQuestion: '为什么细胞是生命活动的基本单位？',
    reasoning: ['科学观察发现细胞', '形成细胞学说', '实例证明生命活动依赖细胞', '细胞逐级组织成生命系统'],
    modules: [
      { id: 'cell-theory', pointIds: ['theory-builders', 'theory-content', 'theory-history', 'theory-meaning'] },
      { id: 'cell-dependence', pointIds: ['virus-dependence', 'unicellular-life', 'multicellular-life', 'cell-conclusion'] },
      { id: 'system-levels', pointIds: ['eight-levels', 'inside-levels', 'above-levels', 'level-exceptions'] },
    ],
  },
};
```

Expand every module with the fields defined above. Populate `timeline` with 维萨里/比夏, 虎克/列文虎克, 施莱登/施旺, and 魏尔肖. Populate `lifeEvidence` with 病毒, 单细胞生物, and 多细胞生物. Populate `levelComparison` with 冷箭竹, 大熊猫, and 草履虫.

Export:

```js
export function getLessonDetail(sectionId) {
  return lessonDetails[sectionId] || null;
}
```

- [ ] **Step 4: Run the content tests**

Run: `cd compulsory-one-framework && node --test tests/lesson-content.test.js`

Expected: all content tests pass.

- [ ] **Step 5: Commit the content data**

```bash
git add compulsory-one-framework/src/lesson-content.js compulsory-one-framework/tests/lesson-content.test.js
git commit -m "feat: add complete first biology lesson"
```

### Task 2: Enriched Lesson Model and Clear Study Page

**Files:**
- Modify: `compulsory-one-framework/src/lesson-model.js`
- Modify: `compulsory-one-framework/src/lesson-views.js`
- Create: `compulsory-one-framework/tests/first-lesson-view.test.js`
- Modify: `compulsory-one-framework/tests/lesson-model.test.js`

**Interfaces:**
- `getLesson('c1s1')` adds `detail` and `studyItems` while retaining generic `nodes` and `relations`.
- `studyItems` normalizes the twelve point objects for recitation.
- `renderLearnView(state)` renders the detailed page only when `lesson.detail` is non-null.

- [ ] **Step 1: Write failing model and page tests**

```js
test('enriched first lesson exposes twelve study items without changing generic nodes', () => {
  const lesson = getLesson('c1s1');
  assert.equal(lesson.nodes.length, 4);
  assert.equal(lesson.studyItems.length, 12);
  assert.equal(getLesson('c1s2').studyItems.length, 4);
});

test('first lesson visibly teaches all required structures', () => {
  const html = renderLearnView({ ...base, lessonScreen: 'lesson' });
  assert.equal((html.match(/data-deep-module/g) || []).length, 3);
  assert.equal((html.match(/data-deep-point/g) || []).length, 12);
  assert.match(html, /细胞是一个有机体/);
  assert.match(html, /维萨里/);
  assert.match(html, /病毒/);
  assert.match(html, /细胞、组织、器官、系统、个体、种群、群落、生态系统/);
  assert.match(html, /冷箭竹/);
  assert.match(html, /大熊猫/);
  assert.match(html, /草履虫/);
  assert.match(html, /开始背诵12个知识点/);
});
```

- [ ] **Step 2: Run tests and observe failure on missing detail/studyItems**

Run: `cd compulsory-one-framework && node --test tests/lesson-model.test.js tests/first-lesson-view.test.js`

Expected: FAIL because `studyItems` and detailed module markup do not exist.

- [ ] **Step 3: Merge enrichment into the lesson model**

```js
const detail = getLessonDetail(sectionId);
const studyItems = detail
  ? detail.modules.flatMap((module) => module.points)
  : nodes.map((node) => ({ ...node, prompt: `请准确解释：${node.label}`, trap: '' }));

return { chapter, section, module, nodes, relations, detail, studyItems };
```

- [ ] **Step 4: Implement the dedicated detailed renderer**

Add `renderDetailedStudy(lesson)` and select it before the generic study renderer:

```js
if (state.lessonPhase === 'study' && lesson.detail) return renderDetailedStudy(state, lesson);
```

The renderer must contain:

- `.lesson-thesis` with three module anchors and the four-step reasoning chain;
- three `[data-deep-module]` sections;
- twelve `[data-deep-point]` articles;
- `.science-timeline`, `.life-evidence`, and `.level-comparison` components;
- one `.recitation-script` and `.trap-list` inside each module;
- button text `开始背诵12个知识点`.

- [ ] **Step 5: Run detailed page and existing view tests**

Run: `cd compulsory-one-framework && node --test tests/lesson-model.test.js tests/first-lesson-view.test.js tests/lesson-views.test.js tests/views.test.js`

Expected: all tests pass and generic `c1s2` rendering remains available.

- [ ] **Step 6: Commit the detailed study page**

```bash
git add compulsory-one-framework/src/lesson-model.js compulsory-one-framework/src/lesson-views.js compulsory-one-framework/tests
git commit -m "feat: teach first lesson with clear modules"
```

### Task 3: Twelve-Point Recitation Flow

**Files:**
- Modify: `compulsory-one-framework/src/lesson-views.js`
- Modify: `compulsory-one-framework/src/app.js`
- Modify: `compulsory-one-framework/tests/learning-flow.test.js`
- Modify: `compulsory-one-framework/tests/lesson-views.test.js`

**Interfaces:**
- Recitation reads `lesson.studyItems` instead of `lesson.nodes`.
- Each recall screen displays `prompt`, `memoryCue`, hidden `summary`, and revealed `trap`.
- Whole-lesson retell displays three module titles and twelve keywords for detailed lessons.

- [ ] **Step 1: Write failing twelve-step recitation tests**

```js
test('first lesson recitation uses twelve precise questions', () => {
  const html = renderLearnView({ ...base, lessonScreen: 'lesson', lessonPhase: 'recite' });
  assert.match(html, /1 \/ 12/);
  assert.match(html, /细胞学说主要由谁建立/);
  assert.doesNotMatch(html, /data-recall-answer/);
});

test('twelve recall marks lead to a three-module whole-lesson retell', () => {
  for (let index = 0; index < 12; index += 1) {
    root.click({ action: 'reveal-answer' });
    root.click({ action: 'mark-recall', mark: 'known' });
  }
  assert.equal(app.getState().lessonPhase, 'retell');
  assert.equal(Object.keys(app.getState().recallMarks).length, 12);
});
```

- [ ] **Step 2: Run and observe failure at four items**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js tests/lesson-views.test.js`

Expected: FAIL because the current recitation stops after four generic nodes.

- [ ] **Step 3: Switch view and interaction logic to studyItems**

In `renderRecite`, select:

```js
const items = lesson.studyItems;
const item = items[Math.min(state.reciteIndex, items.length - 1)];
```

In the click handler, replace `lesson.nodes[state.reciteIndex]` with `lesson.studyItems[state.reciteIndex]` and compare against `lesson.studyItems.length - 1`.

- [ ] **Step 4: Render precise prompts, revealed traps, and detailed retell**

Show `item.prompt` as the recall heading, `item.label` as its topic, and include `item.trap` only inside the revealed answer. For a detailed lesson, render the three module titles and all point labels in the retell outline.

- [ ] **Step 5: Run recitation and full framework tests**

Run: `cd compulsory-one-framework && npm test`

Expected: all framework tests pass.

- [ ] **Step 6: Commit the twelve-point recall flow**

```bash
git add compulsory-one-framework/src/app.js compulsory-one-framework/src/lesson-views.js compulsory-one-framework/tests
git commit -m "feat: add twelve-point first lesson recall"
```

### Task 4: Detailed Lesson Visual System and Verification

**Files:**
- Modify: `compulsory-one-framework/src/styles.css`
- Modify: `compulsory-one-framework/README.md`
- Modify: `compulsory-one-framework/tests/lesson-styles.test.js`

**Interfaces:**
- Styles the detailed semantic classes without changing existing generic lesson layouts.

- [ ] **Step 1: Add failing selector and mobile-layout assertions**

```js
for (const selector of ['.lesson-thesis', '.deep-module', '.science-timeline', '.life-evidence', '.level-comparison', '.recitation-script', '.trap-list']) {
  assert.match(styles, new RegExp(`\\${selector}\\s*\\{`));
}
assert.match(mobile, /\.level-comparison\s*\{[^}]*overflow-x\s*:\s*auto/s);
```

- [ ] **Step 2: Run and observe missing-style failures**

Run: `cd compulsory-one-framework && node --test tests/lesson-styles.test.js`

Expected: FAIL on `.lesson-thesis`.

- [ ] **Step 3: Style the detailed lesson**

Add dedicated desktop layouts for the three-module thesis, twelve point cards, horizontal science timeline, three-column evidence row, and level comparison. At `max-width: 760px`, stack point/evidence cards and make the comparison horizontally scrollable inside its own container so the document itself does not overflow.

- [ ] **Step 4: Update README**

Document that `c1s1` is the first fully developed course with three modules, twelve points, and twelve-step recitation; label the remaining lessons as framework-level content awaiting the same depth.

- [ ] **Step 5: Run final automated verification**

```bash
cd compulsory-one-framework && npm test && npm run build
cd ../compulsory-one-memory && npm test && npm run build
git diff --check
```

Expected: all tests pass, both builds succeed, and no whitespace errors appear.

- [ ] **Step 6: Verify the real browser flow**

Check first lesson study → twelve-point recitation → three-module retell → framework check at desktop and narrow width. Confirm the page displays the required content and `scrollWidth <= clientWidth`.

- [ ] **Step 7: Commit the completed first lesson**

```bash
git add compulsory-one-framework
git commit -m "feat: finish clear first biology lesson"
```
