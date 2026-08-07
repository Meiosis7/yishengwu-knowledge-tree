# Preserve Confirmation Scroll Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Preserve the student's scroll position for in-page confirmations while still resetting to the top for real page, phase, and question transitions.

**Architecture:** Give each learning surface a deterministic page identity derived from the current state. `setState()` compares the previous and next identity and asks `render()` to reset scroll only when that identity changes; initial rendering also resets scroll.

**Tech Stack:** Vanilla JavaScript ES modules, Node built-in test runner, Vite 7.

## Global Constraints

- Confirmation, reveal, answer selection, and retry actions on the same item must preserve scroll.
- Entering a new view, lesson, phase, or indexed question must reset scroll.
- Existing scoring, progress, and mastery behavior must remain unchanged.

---

### Task 1: State-Aware Scroll Reset

**Files:**
- Modify: `compulsory-one-framework/src/app.js`
- Modify: `compulsory-one-framework/tests/learning-flow.test.js`

**Interfaces:**
- Consumes: framework application state before and after `setState(patch)`.
- Produces: `pageIdentity(state) -> string`; `render(resetScroll)` invokes the injected viewport only when `resetScroll` is true.

- [ ] **Step 1: Write the failing controller test**

Add a viewport spy as the optional third `createApp` argument. Assert initial render and `open-lesson` reset scroll, `reveal-answer` does not, and `mark-recall` resets because it advances to a new knowledge point. Add the same preservation assertion for framework answer selection and submission.

- [ ] **Step 2: Run the focused test and verify red**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js`

Expected: FAIL because `createApp` ignores the viewport spy and every existing render unconditionally targets `globalThis.scrollTo`.

- [ ] **Step 3: Implement page identity and conditional reset**

Add a `pageIdentity(state)` helper that includes:

```js
if (state.view === 'learn') return `learn:${state.lessonScreen}:${state.selectedSectionId}:${state.lessonPhase}:${state.lessonPhase === 'recite' ? state.reciteIndex : ''}`;
if (state.view === 'lesson-framework') return `lesson-framework:${state.selectedSectionId}:${state.lessonFrameworkPhase}:${state.lessonFrameworkIndex}`;
if (state.view === 'build') return `build:${state.activeTask?.id || ''}`;
return state.view;
```

Update `createApp(root, storage, viewport = globalThis)`, change `render(resetScroll = false)` to call `viewport.scrollTo` only when requested, compare identities inside `setState`, and call `render(true)` for the initial render.

- [ ] **Step 4: Run focused and full verification**

Run: `cd compulsory-one-framework && node --test tests/learning-flow.test.js`

Expected: all focused tests pass.

Run: `cd compulsory-one-framework && npm test && npm run build`

Expected: the full framework suite passes and the production build exits 0.

- [ ] **Step 5: Verify in the real browser**

Open a first-lesson recall point, scroll to the confirmation controls, reveal the answer, and verify `scrollY` remains unchanged. Advance to the next point and verify `scrollY` resets to 0.

- [ ] **Step 6: Commit**

```bash
git add compulsory-one-framework/src/app.js compulsory-one-framework/tests/learning-flow.test.js docs/superpowers/plans/2026-07-23-preserve-confirmation-scroll.md
git commit -m "fix: preserve scroll position for confirmations"
```
