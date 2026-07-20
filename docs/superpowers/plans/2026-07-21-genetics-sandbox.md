# 遗传推理沙盘 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 制作一个让学生亲手完成一对相对性状遗传推理路径的独立手机网页工具。

**Architecture:** 基因型、配子和组合格由纯函数生成，界面只呈现和记录学生的推理选择。最终概率从组合格计算，不保存为可直接猜测的固定答案；状态写入独立本地键。

**Tech Stack:** HTML5、CSS3、JavaScript ES2022、Vite 7、Node.js `node:test`。

## Global Constraints

- 独立目录为 `bio-genetics-sandbox/`。
- 首课为豌豆高茎与矮茎的一对相对性状，`D` 显性、`d` 隐性，杂交为 `Dd × Dd`。
- 必须显式经过显隐性、亲本、配子、组合、统计和解释。
- 错误反馈定位到推理步骤，禁止只判断最终 3:1。
- 每个拖放动作必须有点击选择替代。

---

### Task 1: 建立遗传模型与推理判定

**Files:**
- Create: `bio-genetics-sandbox/package.json`
- Create: `bio-genetics-sandbox/index.html`
- Create: `bio-genetics-sandbox/src/data.js`
- Create: `bio-genetics-sandbox/src/domain.js`
- Test: `bio-genetics-sandbox/tests/domain.test.js`

**Interfaces:**
- Produces: `lesson`, `normalizeGenotype`, `gametesFor`, `cross`, `countGenotypes`, `countPhenotypes`, `locateReasoningError`, `computeResult`.

- [ ] **Step 1: Write tests proving `normalizeGenotype('dD') === 'Dd'`; `gametesFor('Dd')` returns `['D','d']`; `cross('Dd','Dd')` returns `['DD','Dd','Dd','dd']`; genotype ratio is 1:2:1; phenotype ratio is 3:1; a wrong gamete list is located at `gametes`.**
- [ ] **Step 2: Run `npm test` and verify missing-module failure.**
- [ ] **Step 3: Implement the minimal Mendelian model for one locus only, rejecting alleles outside `D` and `d`.**
- [ ] **Step 4: Run tests; expect all pass.**
- [ ] **Step 5: Commit `feat: add genetics reasoning domain`.**

### Task 2: 实现推理轨迹与恢复

**Files:**
- Create: `bio-genetics-sandbox/src/progress.js`
- Test: `bio-genetics-sandbox/tests/progress.test.js`

**Interfaces:**
- Produces: `createProgress`, `recordReasoningStep`, `requestHint`, `setStep`, `loadProgress`, `saveProgress`, `resetProgress` using `yishengwu:genetics-sandbox:v1`.

- [ ] **Step 1: Write tests for empty reasoning trail, chronological trail recording, hint cap, storage round-trip, corrupted JSON recovery and isolated reset.**
- [ ] **Step 2: Run tests and verify failures for missing exports.**
- [ ] **Step 3: Implement immutable progress with `{ step, answers, trail, hints, completed, storageAvailable }`.**
- [ ] **Step 4: Run all tests; expect 0 failures.**
- [ ] **Step 5: Commit `feat: add genetics reasoning progress`.**

### Task 3: 制作基因卡与组合格界面

**Files:**
- Create: `bio-genetics-sandbox/src/main.js`
- Create: `bio-genetics-sandbox/src/app.js`
- Create: `bio-genetics-sandbox/src/views.js`
- Create: `bio-genetics-sandbox/src/styles.css`

**Interfaces:**
- Produces: `renderPunnettGrid(parentA, parentB, studentCells)`, `renderScreen(progress, lesson)`, `createApp(root, storage)`.

- [ ] **Step 1: Write view tests asserting every step (`intro`, `traits`, `dominance`, `parents`, `gametes`, `cross`, `ratio`, `explain`, `result`) renders; the completed grid contains DD, Dd, Dd and dd with row and column headers.**
- [ ] **Step 2: Run tests and verify missing-view failure.**
- [ ] **Step 3: Implement clickable allele cards, accessible drag enhancement, gamete separation, four-cell combination grid, ratio calculation, explanation input, hints and step-specific error feedback.**
- [ ] **Step 4: Implement orange-red visual tokens, allele shape markers in addition to color, focus styles, reduced motion and mobile layout.**
- [ ] **Step 5: Run tests and build; expect exit 0.**
- [ ] **Step 6: Commit `feat: build genetics reasoning sandbox`.**

### Task 4: 验收与说明

**Files:**
- Create: `bio-genetics-sandbox/README.md`

- [ ] **Step 1: Document one-locus scope, course mapping, commands, storage key and non-coverage of linkage or sex linkage.**
- [ ] **Step 2: Complete a correct path and a path with an incorrect parent assumption; verify error locations differ.**
- [ ] **Step 3: Refresh during the combination grid and finish using click-only controls at 320px width.**
- [ ] **Step 4: Run `npm test && npm run build` and commit `docs: verify genetics sandbox prototype`.**

