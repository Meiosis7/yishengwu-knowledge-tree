# 情境答题训练器 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 制作一个训练学生从血糖调节材料中取信息、连概念并组织规范答案的独立手机网页工具。

**Architecture:** 材料句子、证据标签、概念关系和评分维度均为结构化课程数据。首版本地规则只检查概念覆盖与因果顺序，不声称模拟正式阅卷；状态和学生答案保存在独立本地键。

**Tech Stack:** HTML5、CSS3、JavaScript ES2022、Vite 7、Node.js `node:test`。

## Global Constraints

- 独立目录为 `bio-context-answer/`。
- 首课为进食后胰岛素参与血糖调节。
- 必须区分材料事实、教材概念和推导结论。
- 答案反馈必须覆盖结论、依据、机制、术语四项。
- 首次提交不展示整段标准答案。

---

### Task 1: 建立情境数据与本地评分规则

**Files:**
- Create: `bio-context-answer/package.json`
- Create: `bio-context-answer/index.html`
- Create: `bio-context-answer/src/data.js`
- Create: `bio-context-answer/src/domain.js`
- Test: `bio-context-answer/tests/domain.test.js`

**Interfaces:**
- Produces: `lesson`, `normalizeText`, `gradeHighlights`, `gradeConceptLinks`, `evaluateAnswer`, `computeResult`.

- [ ] **Step 1: Write tests proving sentences about post-meal glucose rise and insulin rise are relevant; a distractor about meal color is irrelevant; valid links connect `blood-glucose-rise → insulin-secretion → uptake-and-storage → blood-glucose-fall`; an answer covering insulin secretion, cell uptake/use and glycogen synthesis covers mechanism but an answer saying only “胰岛素降低血糖” does not.**
- [ ] **Step 2: Run `npm test`; verify missing-module failure.**
- [ ] **Step 3: Implement punctuation-insensitive normalization, required keyword groups, ordered causal links and four-dimension result rules.**
- [ ] **Step 4: Run tests; expect all pass.**
- [ ] **Step 5: Commit `feat: add context answer domain`.**

### Task 2: 实现答案草稿与恢复

**Files:**
- Create: `bio-context-answer/src/progress.js`
- Test: `bio-context-answer/tests/progress.test.js`

**Interfaces:**
- Produces: `createProgress`, `updateDraft`, `recordStep`, `requestHint`, `setStep`, `loadProgress`, `saveProgress`, `resetProgress` using `yishengwu:context-answer:v1`.

- [ ] **Step 1: Write tests for draft preservation, selected sentence persistence, hint cap, corrupted JSON recovery and isolated reset.**
- [ ] **Step 2: Run tests and verify missing-export failures.**
- [ ] **Step 3: Implement immutable state and storage guards, retaining draft on evaluation.**
- [ ] **Step 4: Run all tests; expect 0 failures.**
- [ ] **Step 5: Commit `feat: add context answer progress`.**

### Task 3: 制作材料高亮与答案骨架界面

**Files:**
- Create: `bio-context-answer/src/main.js`
- Create: `bio-context-answer/src/app.js`
- Create: `bio-context-answer/src/views.js`
- Create: `bio-context-answer/src/styles.css`

**Interfaces:**
- Produces: `renderMaterial(sentences, selectedIds)`, `renderScreen(progress, lesson)`, `createApp(root, storage)`.

- [ ] **Step 1: Write view tests asserting every step (`intro`, `material`, `question`, `concepts`, `skeleton`, `write`, `feedback`, `result`) renders; selected sentences expose `aria-pressed=true`; feedback contains the four scoring dimensions without a full model answer.**
- [ ] **Step 2: Run tests and verify missing-view failure.**
- [ ] **Step 3: Implement sentence highlighting, question-task classification, ordered concept-chain builder, conclusion-evidence-mechanism skeleton, autosaved textarea, staged feedback, hints and result.**
- [ ] **Step 4: Implement indigo visual tokens, underlines/icons in addition to color, focus styles, reduced motion and mobile layout.**
- [ ] **Step 5: Run tests and build; expect exit 0.**
- [ ] **Step 6: Commit `feat: build context answer trainer`.**

### Task 4: 验收与说明

**Files:**
- Create: `bio-context-answer/README.md`

- [ ] **Step 1: Document curriculum mapping, local-rule limitation, commands, storage key and teacher-review warning.**
- [ ] **Step 2: Complete a strong answer and a conclusion-only answer; verify feedback differs without revealing a full model answer after first submission.**
- [ ] **Step 3: Refresh with a half-written draft and finish using keyboard controls at 320px.**
- [ ] **Step 4: Run `npm test && npm run build` and commit `docs: verify context answer prototype`.**

