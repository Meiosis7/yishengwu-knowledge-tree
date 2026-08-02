# Four Primary Learning Tabs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify both student tools around `学知识 / 背诵 / 做题 / 我的` and remove framework concepts from every normal student path.

**Architecture:** Keep the existing knowledge and memory apps as sibling static sites. Render a shared four-label navigation pattern in each app, use relative links for cross-app movement, and add query-driven initial views to the knowledge app for direct `做题` and `我的` links. Retain legacy framework modules as unreachable internal code.

**Tech Stack:** Vanilla JavaScript ES modules, HTML-string views, CSS, Node test runner, Vite.

## Global Constraints

- Both apps must show exactly `学知识 / 背诵 / 做题 / 我的` in that order.
- Normal student paths must not expose `知识地图`, `框架检查`, `我的框架`, or `框架关系`.
- Legacy framework code and stored data remain intact but have no student navigation entry.
- Cross-app links remain relative so local sibling hosting and GitHub Pages both work.

---

### Task 1: Simplify the knowledge app

**Files:**
- Modify: `compulsory-one-framework/src/views.js`
- Modify: `compulsory-one-framework/src/app.js`
- Modify: `compulsory-one-framework/src/lesson-menu-view.js`
- Modify: `compulsory-one-framework/src/lesson-views.js`
- Modify: `compulsory-one-framework/src/practice-view.js`
- Modify: `compulsory-one-framework/tests/views.test.js`
- Modify: `compulsory-one-framework/tests/lesson-menu-view.test.js`
- Modify: `compulsory-one-framework/tests/learning-flow.test.js`
- Modify: `compulsory-one-framework/tests/practice-view.test.js`

**Interfaces:**
- Consumes: existing `renderFrameworkApp(state)` and `createApp(root, storage, viewport)`.
- Produces: four-item shell navigation and query-driven initial `state.view`.

- [ ] **Step 1: Write failing navigation and copy tests**

Assert the rendered shell contains the four labels in order, has no `data-view="map"` or `data-view="build"` navigation item, the lesson menu has five visible activities without a framework activity, practice feedback says `知识关系`, and the mine view says `我的学习` without `我的框架`.

- [ ] **Step 2: Run focused tests and verify RED**

Run: `node --test tests/views.test.js tests/lesson-menu-view.test.js tests/practice-view.test.js tests/learning-flow.test.js`

Expected: failures show the old map navigation, framework menu group, framework feedback label, and missing query-view initialization.

- [ ] **Step 3: Implement the minimal knowledge-app changes**

Render navigation as:

```js
const items = [
  { id: 'learn', label: '学知识', kind: 'view' },
  { id: 'memory', label: '背诵', kind: 'link', href: '../compulsory-one-memory/' },
  { id: 'practice', label: '做题', kind: 'view' },
  { id: 'mine', label: '我的', kind: 'view' },
];
```

Initialize `view` from `new URLSearchParams(globalThis.location?.search || '').get('view')` only when it equals `practice` or `mine`. Replace the lesson menu with five activities: study, recite, lesson-retell, practice, memory. Rebuild mine as a practice/learning overview and rename practice feedback to `知识关系`.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run the focused command from Step 2. Expected: all focused tests pass.

- [ ] **Step 5: Commit**

```bash
git add compulsory-one-framework/src compulsory-one-framework/tests
git commit -m "feat: simplify student learning navigation"
```

### Task 2: Unify the memory app navigation

**Files:**
- Modify: `compulsory-one-memory/src/views.js`
- Modify: `compulsory-one-memory/src/styles.css`
- Modify: `compulsory-one-memory/tests/views.test.js`
- Modify: `compulsory-one-memory/tests/deployment.test.js`

**Interfaces:**
- Consumes: existing memory `nav(view)` rendering.
- Produces: relative cross-app links to knowledge, practice, and mine while keeping memory’s internal review state.

- [ ] **Step 1: Write the failing memory-navigation test**

Assert the navigation labels equal `['学知识', '背诵', '做题', '我的']`, `学知识` links to `../compulsory-one-framework/`, `做题` links to `../compulsory-one-framework/?view=practice`, and `我的` links to `../compulsory-one-framework/?view=mine`.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test tests/views.test.js tests/deployment.test.js`

Expected: failure shows the old `今日 / 章节 / 知识 / 我的` labels.

- [ ] **Step 3: Implement the four-item navigation**

Keep the `背诵` item as an internal button with `data-view="today"` and render the other three as relative anchors. Remove the visible “知识框架搭建器” bridge from the memory homepage and replace it with a neutral “回到知识学习” link.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run the command from Step 2. Expected: all focused tests pass.

- [ ] **Step 5: Commit**

```bash
git add compulsory-one-memory/src compulsory-one-memory/tests
git commit -m "feat: unify memory navigation"
```

### Task 3: Verify and publish both tools

**Files:**
- Verify: `compulsory-one-framework/`
- Verify: `compulsory-one-memory/`

- [ ] **Step 1: Run complete suites and builds**

Run `npm test && npm run build` in each app. Expected: zero failures and successful Vite builds.

- [ ] **Step 2: Perform desktop and mobile browser acceptance**

Verify all four navigation labels, cross-app transitions, direct practice/mine query entry, no horizontal overflow, and absence of framework labels in normal student paths.

- [ ] **Step 3: Push and update GitHub Pages**

Push the feature branch, replace both published app directories on `gh-pages` with their fresh `dist` folders, and wait for Pages status `built`.

- [ ] **Step 4: Verify published assets**

Confirm the published bundles contain all four labels and the Pages build commit matches the deployment commit.
