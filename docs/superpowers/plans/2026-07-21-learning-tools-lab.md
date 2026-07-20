# 一生物学习工具实验室入口 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为四款独立学习工具提供一个统一、手机适配的本地体验入口和整体验收命令。

**Architecture:** 根目录静态入口只负责说明和链接，不共享各工具学习状态。根 `package.json` 使用 npm workspaces 安装依赖并统一运行四款工具的测试和构建。

**Tech Stack:** HTML5、CSS3、npm workspaces、Vite 7。

## Global Constraints

- 四款工具仍能从各自目录独立运行。
- 实验室入口不读取或合并工具进度。
- 卡片必须说明每款工具训练的能力、课例和预计时长。

---

### Task 1: 建立统一工作区命令

**Files:**
- Create: `package.json`
- Create: `.gitignore`

- [ ] **Step 1: Configure private npm workspaces for the four `bio-*` directories and scripts `test:all` and `build:all` that execute the corresponding workspace scripts.**
- [ ] **Step 2: Ignore root and nested `node_modules`, `dist`, coverage and local environment files.**
- [ ] **Step 3: Run `npm install`, `npm run test:all` and `npm run build:all`; expect every workspace exits 0.**
- [ ] **Step 4: Commit `chore: configure learning tools workspace`.**

### Task 2: 制作实验室入口

**Files:**
- Create: `learning-tools-lab/index.html`
- Create: `learning-tools-lab/styles.css`

- [ ] **Step 1: Create a header explaining the ability matrix, four color-coded cards with relative links, curriculum-basis note and a link back to the existing knowledge-tree prototype documentation.**
- [ ] **Step 2: Add responsive styles for 320px single-column and 900px two-column layouts, visible focus and reduced motion.**
- [ ] **Step 3: Serve the repository root and verify all four relative links open their independent apps.**
- [ ] **Step 4: Commit `feat: add learning tools lab`.**

### Task 3: 组合验收

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Document the four folders, unified commands, local preview URL and curriculum basis.**
- [ ] **Step 2: Run `npm run test:all && npm run build:all`; expect exit 0 for all four apps.**
- [ ] **Step 3: Run a link check and browser smoke pass at 320px, 390px and 430px.**
- [ ] **Step 4: Commit `docs: verify biology learning tools suite`.**

