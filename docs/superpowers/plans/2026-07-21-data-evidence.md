# 图表证据台 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 制作一个通过光合作用曲线训练读图、取证、推理和表达的独立手机网页工具。

**Architecture:** SVG 曲线只负责展示，所有图表点、区间和判定来自结构化课程数据；无 SVG 时使用同一份数据渲染表格。纯函数计算步骤反馈和能力结果，页面状态写入独立本地键。

**Tech Stack:** HTML5、SVG、CSS3、JavaScript ES2022、Vite 7、Node.js `node:test`。

## Global Constraints

- 独立目录为 `bio-data-evidence/`。
- 首课为“光照强度与植物净光合速率”。
- 必须区分观察事实、证据和机制解释。
- 必须训练补偿点、饱和区、条件边界和净光合含义。
- 断网、无 SVG 和本地存储失败时均有退路。

---

### Task 1: 建立图表数据与判定

**Files:**
- Create: `bio-data-evidence/package.json`
- Create: `bio-data-evidence/index.html`
- Create: `bio-data-evidence/src/data.js`
- Create: `bio-data-evidence/src/domain.js`
- Test: `bio-data-evidence/tests/domain.test.js`

**Interfaces:**
- Produces: `lesson` with `{ meta, axes, points, compensationPoint, saturationRange, claims, evidence }`.
- Produces: `gradeAxes`, `gradeLandmark`, `gradeTrend`, `supportsClaim`, `detectReasoningErrors`, `computeResult`.

- [ ] **Step 1: Write tests asserting x=`light-intensity`, y=`net-photosynthesis`; point B is the compensation point; the trend has rise then plateau; only points C and D support the plateau claim; and “光越强光合速率永远越高” is flagged as `overgeneralization`.**
- [ ] **Step 2: Run `npm test`; verify missing-module failure.**
- [ ] **Step 3: Implement the exact point data `A(0,-2)`, `B(2,0)`, `C(6,8)`, `D(10,8.4)` and pure grading functions.**
- [ ] **Step 4: Run `npm test`; expect all tests pass.**
- [ ] **Step 5: Commit `feat: add data evidence domain`.**

### Task 2: 实现进度、提示与结果

**Files:**
- Create: `bio-data-evidence/src/progress.js`
- Test: `bio-data-evidence/tests/progress.test.js`

**Interfaces:**
- Produces: `createProgress`, `recordStep`, `requestHint`, `setStep`, `loadProgress`, `saveProgress`, `resetProgress` using `yishengwu:data-evidence:v1`.

- [ ] **Step 1: Write tests for initial state, hint cap, selected point persistence, corrupted JSON recovery and isolated reset.**
- [ ] **Step 2: Run tests and verify they fail for missing exports.**
- [ ] **Step 3: Implement immutable updates and storage guards.**
- [ ] **Step 4: Run all tests and expect 0 failures.**
- [ ] **Step 5: Commit `feat: add data evidence progress`.**

### Task 3: 制作 SVG 证据交互与文字退路

**Files:**
- Create: `bio-data-evidence/src/main.js`
- Create: `bio-data-evidence/src/app.js`
- Create: `bio-data-evidence/src/chart.js`
- Create: `bio-data-evidence/src/views.js`
- Create: `bio-data-evidence/src/styles.css`

**Interfaces:**
- Produces: `renderChart(points, selectedIds)`, `renderDataTable(points)`, `renderScreen(progress, lesson)`, `createApp(root, storage)`.

- [ ] **Step 1: Write view tests verifying every step (`intro`, `axes`, `trend`, `landmarks`, `evidence`, `mechanism`, `expression`, `result`) renders a heading and action; table output includes all four point labels and values.**
- [ ] **Step 2: Run tests and verify missing-view failure.**
- [ ] **Step 3: Implement accessible SVG buttons, data table fallback, point selection, evidence-to-claim matching, expression input, three-level hints and ability result.**
- [ ] **Step 4: Implement blue-violet visual tokens, patterns in addition to color, visible focus, reduced motion and 320px layout.**
- [ ] **Step 5: Run tests and build; expect exit 0.**
- [ ] **Step 6: Commit `feat: build chart evidence trainer`.**

### Task 4: 验收与说明

**Files:**
- Create: `bio-data-evidence/README.md`

- [ ] **Step 1: Document curriculum mapping, interpretation limits, commands and storage key.**
- [ ] **Step 2: Complete correct, overgeneralized and hinted paths in a mobile browser; refresh during landmark selection.**
- [ ] **Step 3: Disable SVG with the app fallback switch and finish from the data table.**
- [ ] **Step 4: Run `npm test && npm run build` and commit `docs: verify data evidence prototype`.**

