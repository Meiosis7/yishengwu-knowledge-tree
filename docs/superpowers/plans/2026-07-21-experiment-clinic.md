# 实验设计诊所 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 制作一个可在手机上完整训练酵母菌呼吸实验设计的独立网页工具。

**Architecture:** 课程数据、训练判定、本地进度、纯 HTML 视图和事件控制分离。应用使用单页步骤状态机，核心得分与恢复逻辑可在 Node.js 中独立测试。

**Tech Stack:** HTML5、CSS3、JavaScript ES2022、Vite 7、Node.js `node:test`。

## Global Constraints

- 独立目录为 `bio-experiment-clinic/`，可独立运行、测试和构建。
- 首课只实现“探究酵母菌的呼吸方式”。
- 主流程必须覆盖变量、对照、步骤、证据、找茬和实验报告。
- 答错提供三级提示，查看答案后仍可继续。
- 进度只保存在本地，不依赖网络、账号、AI、语音或摄像头。
- 320–430px 无横向溢出，核心触控高度不小于 44px。

---

### Task 1: 建立课程数据与实验判定

**Files:**
- Create: `bio-experiment-clinic/package.json`
- Create: `bio-experiment-clinic/index.html`
- Create: `bio-experiment-clinic/src/data.js`
- Create: `bio-experiment-clinic/src/domain.js`
- Test: `bio-experiment-clinic/tests/domain.test.js`

**Interfaces:**
- Produces: `lesson` with `{ id, meta, variables, stepOrder, evidence, diagnosis }`.
- Produces: `sameSet(actual, expected)`, `gradeVariables(selection)`, `gradeOrder(order)`, `gradeEvidence(selection)`, `computeResult(progress)`.

- [ ] **Step 1: Write failing domain tests**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeVariables, gradeOrder, gradeEvidence, computeResult } from '../src/domain.js';

test('grades all variable roles independently', () => {
  assert.deepEqual(gradeVariables({ independent: ['oxygen'], dependent: ['products'], controlled: ['temperature', 'yeast'] }), { independent: true, dependent: true, controlled: true });
});

test('rejects a step order that tests products before culture', () => {
  assert.equal(gradeOrder(['prepare', 'detect', 'culture', 'compare']), false);
});

test('connects limewater turbidity with carbon dioxide evidence', () => {
  assert.equal(gradeEvidence({ reagent: 'limewater', observation: 'turbid', conclusion: 'carbon-dioxide' }), true);
});

test('marks revealed dimensions for review', () => {
  const result = computeResult({ correct: ['variables', 'steps'], revealed: ['control'], completed: true });
  assert.deepEqual(result.review, ['control']);
  assert.equal(result.score, 40);
});
```

- [ ] **Step 2: Run `npm test` and verify failure because `src/domain.js` is missing.**
- [ ] **Step 3: Implement the exact lesson ids and pure functions required by the tests. `computeResult` awards 20 points for each of `variables`, `control`, `steps`, `evidence`, `diagnosis`; revealed dimensions award 0.**
- [ ] **Step 4: Run `npm test`; expect 4 tests and 0 failures.**
- [ ] **Step 5: Commit `feat: add experiment clinic domain`.**

### Task 2: 实现可恢复的分步状态

**Files:**
- Create: `bio-experiment-clinic/src/progress.js`
- Test: `bio-experiment-clinic/tests/progress.test.js`

**Interfaces:**
- Produces: `createProgress()`, `recordAnswer(progress, dimension, correct)`, `requestHint(progress, taskId)`, `setStep(progress, step)`, `loadProgress(storage)`, `saveProgress(storage, progress)`, `resetProgress(storage)`.

- [ ] **Step 1: Write tests proving initial step is `intro`, hints cap at 3, a wrong answer is retained, storage round-trips, and reset removes only `yishengwu:experiment-clinic:v1`.**
- [ ] **Step 2: Run `npm test`; verify the progress tests fail because exports are missing.**
- [ ] **Step 3: Implement immutable state updates and guarded JSON parsing. Storage failure returns an in-memory progress object with `storageAvailable: false`.**
- [ ] **Step 4: Run `npm test`; expect all domain and progress tests to pass.**
- [ ] **Step 5: Commit `feat: add experiment clinic progress`.**

### Task 3: 制作完整手机交互

**Files:**
- Create: `bio-experiment-clinic/src/main.js`
- Create: `bio-experiment-clinic/src/app.js`
- Create: `bio-experiment-clinic/src/views.js`
- Create: `bio-experiment-clinic/src/styles.css`

**Interfaces:**
- Consumes: `lesson`, domain functions, and progress functions.
- Produces: `createApp(root, storage)` and pure `renderScreen(progress, lesson)`.

- [ ] **Step 1: Add a view test that calls `renderScreen` for every step id (`intro`, `question`, `variables`, `control`, `steps`, `evidence`, `diagnosis`, `report`, `result`) and asserts a heading plus a primary action is present.**
- [ ] **Step 2: Run `npm test`; verify failure because `views.js` is missing.**
- [ ] **Step 3: Implement semantic HTML screens, click-to-select alternatives for every drag interaction, three-level hint copy, result dimensions, reset, and local persistence through event delegation.**
- [ ] **Step 4: Implement the green clinic visual system, visible focus, reduced-motion mode, and 320px responsive rules.**
- [ ] **Step 5: Run `npm test` and `npm run build`; both must exit 0.**
- [ ] **Step 6: Commit `feat: build experiment design clinic`.**

### Task 4: 验收说明与浏览器检查

**Files:**
- Create: `bio-experiment-clinic/README.md`

- [ ] **Step 1: Document the course basis, learning objective, commands, storage key, limitations and teacher-review warning.**
- [ ] **Step 2: In a mobile browser, complete one correct path and one path using the level-three hint; refresh midway and confirm recovery.**
- [ ] **Step 3: Verify 320px and 430px widths, keyboard focus and offline completion.**
- [ ] **Step 4: Run `npm test && npm run build` and commit `docs: verify experiment clinic prototype`.**

