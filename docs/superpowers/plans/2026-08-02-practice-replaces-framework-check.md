# Practice Replaces Framework Check Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the primary “框架检查” destination with a real-question practice flow that explains knowledge and framework relationships only after submission.

**Architecture:** Add a focused practice data module and a pure practice renderer, then connect them to the existing controller through dedicated state and actions. Keep legacy framework builders intact for secondary paths, while the shell navigation, first-lesson console, and completion page point to practice.

**Tech Stack:** Vanilla JavaScript ES modules, Node built-in test runner, Vite 7, existing CSS design system.

## Global Constraints

- Practice questions must not reveal knowledge points or framework location before submission.
- Direct page visits must not claim mastery.
- Six representative questions cover all six compulsory-one chapters.
- The existing knowledge pages, knowledge map, detailed first lesson, and memory application remain available.
- Mobile layouts must remain single-column without document-level horizontal overflow.

---

### Task 1: Practice Data and Pure Renderer

**Files:**
- Create: `compulsory-one-framework/src/practice-data.js`
- Create: `compulsory-one-framework/src/practice-view.js`
- Create: `compulsory-one-framework/tests/practice-data.test.js`
- Create: `compulsory-one-framework/tests/practice-view.test.js`

**Interfaces:**
- Produces: `practiceQuestions`, `getPracticeQuestion(id)`, and `renderPracticeView(state)`.
- Consumes: `state.practiceIndex`, `state.practiceChoice`, `state.practiceResult`, and `state.practiceAnswers`.

- [ ] **Step 1: Write failing data and view tests**

Assert six unique questions, one for every chapter, four options per question, valid answers, nonempty explanations, traps, section IDs, and knowledge-point mappings. Assert the unanswered view contains the stem and four choices but not the explanation, knowledge labels, or framework relationship. Assert the submitted view contains all feedback fields and review/next actions.

- [ ] **Step 2: Verify the tests fail for missing modules**

Run: `cd compulsory-one-framework && node --test tests/practice-data.test.js tests/practice-view.test.js`

Expected: FAIL because both practice modules are missing.

- [ ] **Step 3: Implement the six-question bank and renderer**

Use IDs `practice-c1` through `practice-c6`. Each question contains `chapterId`, `sectionId`, `stem`, four `{ id, label }` options, `answer`, `explanation`, `trap`, `knowledgePoints`, and `frameworkRelation`. Render a summary when `practiceIndex >= practiceQuestions.length`.

- [ ] **Step 4: Verify focused tests pass**

Run: `cd compulsory-one-framework && node --test tests/practice-data.test.js tests/practice-view.test.js`

Expected: all focused tests pass.

- [ ] **Step 5: Commit**

```bash
git add compulsory-one-framework/src/practice-data.js compulsory-one-framework/src/practice-view.js compulsory-one-framework/tests/practice-data.test.js compulsory-one-framework/tests/practice-view.test.js
git commit -m "feat: add exam-style biology practice"
```

### Task 2: Practice Controller Flow

**Files:**
- Modify: `compulsory-one-framework/src/app.js`
- Modify: `compulsory-one-framework/tests/learning-flow.test.js`

**Interfaces:**
- Produces actions: `start-practice`, `choose-practice-answer`, `submit-practice-answer`, `next-practice-question`, `restart-practice`, and `review-practice-knowledge`.
- Consumes: `practiceQuestions` and the practice state fields defined in the design.

- [ ] **Step 1: Write failing flow tests**

Verify that starting practice resets the session, submitting without a choice does nothing, submitting a choice records one immutable result, next advances and clears local response, final next opens the summary, restart clears answers, and review opens the mapped lesson without changing mastery.

- [ ] **Step 2: Verify controller tests fail**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js`

Expected: FAIL because practice actions and state do not exist.

- [ ] **Step 3: Implement deterministic practice transitions**

Add the four practice state fields, include the practice index in `pageIdentity`, and implement the six actions with guards against missing questions, missing choices, and repeated submissions.

- [ ] **Step 4: Verify focused controller tests pass**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js`

Expected: all focused tests pass.

- [ ] **Step 5: Commit**

```bash
git add compulsory-one-framework/src/app.js compulsory-one-framework/tests/learning-flow.test.js
git commit -m "feat: add practice session flow"
```

### Task 3: Replace Primary Framework Check Entry

**Files:**
- Modify: `compulsory-one-framework/src/views.js`
- Modify: `compulsory-one-framework/src/lesson-menu-view.js`
- Modify: `compulsory-one-framework/src/lesson-views.js`
- Modify: `compulsory-one-framework/src/styles.css`
- Modify: `compulsory-one-framework/tests/views.test.js`
- Modify: `compulsory-one-framework/tests/lesson-menu-view.test.js`
- Modify: `compulsory-one-framework/tests/lesson-views.test.js`
- Modify: `compulsory-one-framework/tests/lesson-styles.test.js`

**Interfaces:**
- The shell routes `practice` to `renderPracticeView(state)` and labels the third primary navigation item `做题`.
- The first-lesson menu activity `practice` triggers `start-practice` through the existing activity selector.

- [ ] **Step 1: Write failing navigation, copy, and style tests**

Assert the shell contains `做题` and no primary `框架检查`, the practice view renders through the shell, the first-lesson control console replaces exam location with a practice activity, the completion page action is `start-practice`, and the practice CSS has desktop and mobile selectors.

- [ ] **Step 2: Verify view tests fail**

Run: `cd compulsory-one-framework && node --test tests/views.test.js tests/lesson-menu-view.test.js tests/lesson-views.test.js tests/lesson-styles.test.js`

Expected: FAIL for the old navigation and missing practice visual system.

- [ ] **Step 3: Wire the practice view and update entries**

Add a `practice` icon and shell item, route `state.view === 'practice'`, replace the lesson-console activity with `practice`, and change the completion CTA and explanatory copy to real-question practice. Add `.practice-page`, `.practice-question`, `.practice-option`, `.practice-feedback`, and `.practice-summary` styles plus mobile rules.

- [ ] **Step 4: Verify focused and full tests**

Run: `cd compulsory-one-framework && node --test tests/views.test.js tests/lesson-menu-view.test.js tests/lesson-views.test.js tests/lesson-styles.test.js tests/learning-flow.test.js`

Expected: focused tests pass.

Run: `cd compulsory-one-framework && npm test && npm run build`

Expected: the full framework suite passes and the production build exits 0.

- [ ] **Step 5: Browser acceptance**

Verify the primary nav label, hidden pre-submit feedback, answer selection, post-submit explanation, review-knowledge action, next-question transition, summary, and mobile overflow in the real page.

- [ ] **Step 6: Commit**

```bash
git add compulsory-one-framework/src/views.js compulsory-one-framework/src/lesson-menu-view.js compulsory-one-framework/src/lesson-views.js compulsory-one-framework/src/styles.css compulsory-one-framework/tests
git commit -m "feat: replace framework check with practice"
```
