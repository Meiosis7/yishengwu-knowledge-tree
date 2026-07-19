# 细胞呼吸知识树原型 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 制作一个适配手机、可完整走通「首页 → 课程导入 → 辨认结构 → 主动回忆 → 整课复述 → 学习成果」的细胞呼吸知识树网页原型。

**Architecture:** 使用 Vite 驱动的原生 ES Modules 单页应用。课程内容、学习判定、进度状态和界面渲染分开；课程与学生进度都是普通对象，浏览器通过 `localStorage` 保存进度。首版复述评估使用本地关键词覆盖算法模拟 AI，保留语音/AI 不可用时的静默自检路径。

**Tech Stack:** HTML5、CSS3、JavaScript ES2022、Vite 7、Node.js 内置测试框架 `node:test`。

## Global Constraints

- 原型只实现高中生物「细胞呼吸」一课。
- 主路径必须包含六个页面：学习首页、课程导入、辨认结构、主动回忆、整课复述、学习成果。
- 选择或点击放置只用于理解结构；掌握判定必须包含无选项输入和整课复述。
- AI 只在最终复述环节出现，原型使用本地模拟评估，不接入真实外部服务。
- 语音不可用或不方便说话时，必须能切换文字输入或静默自检。
- 所有学习进度写入 `localStorage`，刷新后从最近一步恢复。
- 常见手机宽度 320–430px 不允许横向溢出，核心按钮触控高度不小于 44px。
- 不实现账号、支付、题库、通用答疑、社区、课程商城或教师后台。

---

## File Structure

- `package.json`：开发、测试和构建命令，仅依赖 Vite。
- `index.html`：应用入口、视口配置、字体预连接和挂载节点。
- `src/main.js`：创建应用并挂载。
- `src/data/cell-respiration.js`：课程树、练习、标准答案、同义表达、提示和复述概念组。
- `src/domain/evaluation.js`：答案归一化、作答判定、复述覆盖和掌握度计算。
- `src/domain/progress.js`：默认进度、状态迁移、保存、恢复与重置。
- `src/ui/icons.js`：内联 SVG 图标函数，避免外部图标依赖。
- `src/ui/knowledge-tree.js`：知识树的状态化 HTML 渲染。
- `src/ui/screens.js`：六个页面和两个底部导航占位页的纯 HTML 渲染。
- `src/app.js`：事件委托、页面跳转、练习提交、提示、复述和持久化。
- `src/styles.css`：移动端视觉系统、组件状态和响应式布局。
- `tests/evaluation.test.js`：同义答案、错误答案、复述覆盖和掌握度测试。
- `tests/progress.test.js`：恢复、作答记录、薄弱节点和重置测试。

---

### Task 1: Scaffold the mobile prototype and lesson contract

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `src/main.js`
- Create: `src/data/cell-respiration.js`
- Create: `src/styles.css`

**Interfaces:**
- Produces: `cellRespirationLesson` with `{ id, module, title, coreQuestion, nodes, structureTask, recallTasks, recapConcepts }`.
- Produces: DOM mount point `#app` and CSS tokens used by all later screens.

- [ ] **Step 1: Create the package and HTML entry**

`package.json`:

```json
{
  "name": "yishengwu-knowledge-tree",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "vite build",
    "test": "node --test tests/*.test.js"
  },
  "devDependencies": {
    "vite": "^7.0.0"
  }
}
```

`index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#f5f7f2" />
    <title>一生物·知识树</title>
  </head>
  <body>
    <main id="app" aria-live="polite"></main>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

- [ ] **Step 2: Add the exact lesson data contract**

Create `src/data/cell-respiration.js` with these exported fields and content:

```js
export const cellRespirationLesson = {
  id: 'cellular-respiration',
  module: '必修 1 · 分子与细胞',
  lessonNumber: 12,
  title: '细胞呼吸',
  duration: '5–10 分钟',
  coreQuestion: '细胞如何通过呼吸作用释放能量？',
  nodes: [
    { id: 'root', label: '细胞呼吸', parentId: null, level: 0 },
    { id: 'aerobic', label: '有氧呼吸', parentId: 'root', level: 1 },
    { id: 'anaerobic', label: '无氧呼吸', parentId: 'root', level: 1 },
    { id: 'stage1', label: '第一阶段：细胞质基质', parentId: 'aerobic', level: 2 },
    { id: 'stage2', label: '第二阶段：线粒体基质', parentId: 'aerobic', level: 2 },
    { id: 'stage3', label: '第三阶段：线粒体内膜', parentId: 'aerobic', level: 2 },
    { id: 'lactate', label: '乳酸', parentId: 'anaerobic', level: 2 },
    { id: 'alcohol', label: '酒精和 CO₂', parentId: 'anaerobic', level: 2 }
  ],
  structureTask: {
    id: 'structure-stage1',
    prompt: '第一阶段发生在哪里？',
    targetNodeId: 'stage1',
    options: ['细胞质基质', '线粒体基质', '线粒体内膜'],
    correct: '细胞质基质'
  },
  recallTasks: [
    {
      id: 'recall-stage2',
      nodeId: 'stage2',
      prompt: '有氧呼吸第二阶段发生在哪里？',
      answers: ['线粒体基质', '线粒体的基质'],
      hints: ['这一阶段在线粒体内部，但不在膜上。', '答案属于线粒体的“基质”部分。', '答案：线粒体基质。']
    },
    {
      id: 'recall-stage3',
      nodeId: 'stage3',
      prompt: '有氧呼吸第三阶段发生在哪里？',
      answers: ['线粒体内膜', '线粒体的内膜'],
      hints: ['这一阶段需要膜上的酶。', '位置是线粒体的“内膜”。', '答案：线粒体内膜。']
    },
    {
      id: 'recall-products',
      nodeId: 'alcohol',
      prompt: '酵母菌无氧呼吸的主要产物是什么？',
      answers: ['酒精和二氧化碳', '酒精和co2', '酒精与二氧化碳'],
      hints: ['一种产物使面包蓬松，另一种可用于酿酒。', '答案包含酒精和一种气体。', '答案：酒精和二氧化碳。']
    }
  ],
  recapConcepts: [
    { id: 'types', label: '两种呼吸方式', keywords: ['有氧呼吸', '无氧呼吸'] },
    { id: 'stages', label: '有氧呼吸三个阶段', keywords: ['第一阶段', '第二阶段', '第三阶段'] },
    { id: 'places', label: '三个阶段的场所', keywords: ['细胞质基质', '线粒体基质', '线粒体内膜'] },
    { id: 'products', label: '无氧呼吸产物差异', keywords: ['乳酸', '酒精', '二氧化碳'] }
  ]
};
```

- [ ] **Step 3: Add a minimal mount and visual tokens**

Create `src/main.js`:

```js
import './styles.css';
import { createApp } from './app.js';

createApp(document.querySelector('#app'));
```

Create `src/styles.css` with the global tokens and shell that later tasks extend:

```css
:root {
  font-family: Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  color: #183024;
  background: #edf1eb;
  font-synthesis: none;
  --ink: #183024;
  --muted: #728077;
  --paper: #fbfcf8;
  --line: #dfe7df;
  --green: #236646;
  --green-2: #38825c;
  --mint: #e0f1e6;
  --yellow: #f2c95c;
  --danger: #b84e3a;
  --radius: 22px;
}
* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; min-height: 100vh; background: radial-gradient(circle at top, #f8faf5 0, #edf1eb 55%); }
button, input, textarea { font: inherit; }
button { min-height: 44px; cursor: pointer; }
#app { min-height: 100vh; }
.app-shell { width: min(100%, 430px); min-height: 100vh; margin: 0 auto; background: var(--paper); position: relative; overflow-x: hidden; box-shadow: 0 0 45px rgba(29, 52, 37, .12); }
.screen { padding: 22px 20px 104px; }
.eyebrow { color: var(--green-2); font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
h1, h2, h3, p { margin-top: 0; }
h1 { font-size: 30px; line-height: 1.15; letter-spacing: -.04em; }
h2 { font-size: 24px; line-height: 1.2; letter-spacing: -.03em; }
.muted { color: var(--muted); line-height: 1.65; }
.primary { width: 100%; border: 0; border-radius: 14px; background: var(--green); color: white; padding: 13px 16px; font-weight: 800; }
.secondary { width: 100%; border: 1px solid #bfd0c3; border-radius: 14px; background: white; color: var(--green); padding: 12px 16px; font-weight: 750; }
.card { border: 1px solid var(--line); background: white; border-radius: var(--radius); padding: 18px; }
```

- [ ] **Step 4: Install and verify the scaffold builds**

Run: `npm install`

Expected: dependencies install without audit-blocking errors.

Run: `npm run build`

Expected: Vite exits with code 0 and writes `dist/index.html`.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json index.html src/main.js src/data/cell-respiration.js src/styles.css
git commit -m "chore: scaffold knowledge tree prototype"
```

---

### Task 2: Implement answer evaluation and durable progress

**Files:**
- Create: `src/domain/evaluation.js`
- Create: `src/domain/progress.js`
- Create: `tests/evaluation.test.js`
- Create: `tests/progress.test.js`

**Interfaces:**
- Consumes: `recallTasks` and `recapConcepts` from `cellRespirationLesson`.
- Produces: `normalizeText(value)`, `isAcceptedAnswer(input, answers)`, `evaluateRecap(text, concepts)`, `computeMastery(progress, lesson)`.
- Produces: `createInitialProgress()`, `recordAttempt(progress, taskId, correct)`, `advanceHint(progress, taskId)`, `setScreen(progress, screen)`, `loadProgress(storage)`, `saveProgress(storage, progress)`, `resetProgress(storage)`.

- [ ] **Step 1: Write failing evaluation tests**

Create `tests/evaluation.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeText, isAcceptedAnswer, evaluateRecap, computeMastery } from '../src/domain/evaluation.js';
import { cellRespirationLesson } from '../src/data/cell-respiration.js';

test('normalizes punctuation, spaces, case, and carbon dioxide notation', () => {
  assert.equal(normalizeText(' 酒精 与 CO₂。'), '酒精和co2');
});

test('accepts configured equivalent answers and rejects wrong locations', () => {
  assert.equal(isAcceptedAnswer('线粒体的基质', ['线粒体基质', '线粒体的基质']), true);
  assert.equal(isAcceptedAnswer('线粒体内膜', ['线粒体基质', '线粒体的基质']), false);
});

test('evaluates recap by complete concept groups', () => {
  const text = '细胞呼吸包括有氧呼吸和无氧呼吸。有氧呼吸有第一阶段、第二阶段和第三阶段。';
  const result = evaluateRecap(text, cellRespirationLesson.recapConcepts);
  assert.deepEqual(result.coveredIds, ['types', 'stages']);
  assert.deepEqual(result.missingIds, ['places', 'products']);
});

test('mastery rewards unprompted recall and recap coverage', () => {
  const progress = {
    answers: {
      'recall-stage2': { correct: true, hintLevel: 0 },
      'recall-stage3': { correct: true, hintLevel: 1 },
      'recall-products': { correct: false, hintLevel: 3 }
    },
    recap: { coveredIds: ['types', 'stages', 'places'] },
    structureComplete: true
  };
  assert.equal(computeMastery(progress, cellRespirationLesson), 68);
});
```

- [ ] **Step 2: Run the evaluation tests and verify failure**

Run: `npm test -- --test-name-pattern="normalizes|accepts|evaluates|mastery"`

Expected: FAIL because `src/domain/evaluation.js` does not exist.

- [ ] **Step 3: Implement evaluation**

Create `src/domain/evaluation.js`:

```js
export function normalizeText(value = '') {
  return value
    .toLowerCase()
    .replaceAll('co₂', 'co2')
    .replaceAll('二氧化碳', 'co2')
    .replace(/[，。！？、,.!?\s]/g, '')
    .replaceAll('与', '和')
    .replaceAll('的', '');
}

export function isAcceptedAnswer(input, answers) {
  const normalized = normalizeText(input);
  return answers.some((answer) => normalizeText(answer) === normalized);
}

export function evaluateRecap(text, concepts) {
  const normalized = normalizeText(text);
  const coveredIds = concepts
    .filter((concept) => concept.keywords.every((keyword) => normalized.includes(normalizeText(keyword))))
    .map((concept) => concept.id);
  return {
    coveredIds,
    missingIds: concepts.filter((concept) => !coveredIds.includes(concept.id)).map((concept) => concept.id)
  };
}

export function computeMastery(progress, lesson) {
  const structureScore = progress.structureComplete ? 15 : 0;
  const recallUnit = 60 / lesson.recallTasks.length;
  const recallScore = lesson.recallTasks.reduce((sum, task) => {
    const answer = progress.answers[task.id];
    if (!answer?.correct) return sum;
    return sum + recallUnit * Math.max(0.4, 1 - answer.hintLevel * 0.3);
  }, 0);
  const recapScore = 25 * ((progress.recap?.coveredIds.length ?? 0) / lesson.recapConcepts.length);
  return Math.round(structureScore + recallScore + recapScore);
}
```

- [ ] **Step 4: Write failing progress tests**

Create `tests/progress.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEY, createInitialProgress, recordAttempt, advanceHint,
  setScreen, loadProgress, saveProgress, resetProgress
} from '../src/domain/progress.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key)
  };
}

test('records attempts without mutating the previous object', () => {
  const start = createInitialProgress();
  const next = recordAttempt(start, 'recall-stage2', false);
  assert.equal(start.answers['recall-stage2'], undefined);
  assert.equal(next.answers['recall-stage2'].attempts, 1);
  assert.deepEqual(next.weakNodeIds, ['stage2']);
});

test('caps hint level at three', () => {
  let progress = createInitialProgress();
  for (let index = 0; index < 5; index += 1) progress = advanceHint(progress, 'recall-stage2');
  assert.equal(progress.answers['recall-stage2'].hintLevel, 3);
});

test('saves, restores, and resets progress', () => {
  const storage = memoryStorage();
  const changed = setScreen(createInitialProgress(), 'recall');
  saveProgress(storage, changed);
  assert.equal(loadProgress(storage).screen, 'recall');
  resetProgress(storage);
  assert.equal(storage.getItem(STORAGE_KEY), null);
});
```

- [ ] **Step 5: Run progress tests and verify failure**

Run: `npm test -- --test-name-pattern="records|caps|saves"`

Expected: FAIL because `src/domain/progress.js` does not exist.

- [ ] **Step 6: Implement immutable progress transitions**

Create `src/domain/progress.js`:

```js
export const STORAGE_KEY = 'yishengwu:cellular-respiration:v1';

export function createInitialProgress() {
  return {
    screen: 'home',
    structureComplete: false,
    recallIndex: 0,
    answers: {},
    weakNodeIds: [],
    unlockedNodeIds: ['root'],
    recap: { mode: 'voice', transcript: '', coveredIds: [], missingIds: [] },
    completed: false
  };
}

const taskNode = (taskId) => ({
  'recall-stage2': 'stage2',
  'recall-stage3': 'stage3',
  'recall-products': 'alcohol'
}[taskId]);

export function recordAttempt(progress, taskId, correct) {
  const previous = progress.answers[taskId] ?? { attempts: 0, hintLevel: 0, correct: false };
  const nodeId = taskNode(taskId);
  const weakNodeIds = correct || !nodeId || progress.weakNodeIds.includes(nodeId)
    ? progress.weakNodeIds
    : [...progress.weakNodeIds, nodeId];
  return {
    ...progress,
    answers: { ...progress.answers, [taskId]: { ...previous, attempts: previous.attempts + 1, correct } },
    weakNodeIds
  };
}

export function advanceHint(progress, taskId) {
  const previous = progress.answers[taskId] ?? { attempts: 0, hintLevel: 0, correct: false };
  return {
    ...progress,
    answers: {
      ...progress.answers,
      [taskId]: { ...previous, hintLevel: Math.min(3, previous.hintLevel + 1) }
    }
  };
}

export const setScreen = (progress, screen) => ({ ...progress, screen });

export function loadProgress(storage = globalThis.localStorage) {
  try {
    const saved = storage.getItem(STORAGE_KEY);
    return saved ? { ...createInitialProgress(), ...JSON.parse(saved) } : createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(storage, progress) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(progress)); return true; }
  catch { return false; }
}

export function resetProgress(storage = globalThis.localStorage) {
  try { storage.removeItem(STORAGE_KEY); return true; }
  catch { return false; }
}
```

- [ ] **Step 7: Run all domain tests**

Run: `npm test`

Expected: 7 tests pass, 0 fail.

- [ ] **Step 8: Commit**

```bash
git add src/domain tests
git commit -m "feat: add lesson evaluation and progress model"
```

---

### Task 3: Build the six-screen learning flow

**Files:**
- Create: `src/ui/icons.js`
- Create: `src/ui/knowledge-tree.js`
- Create: `src/ui/screens.js`
- Create: `src/app.js`
- Modify: `src/styles.css`
- Test: `tests/progress.test.js`

**Interfaces:**
- Consumes: `cellRespirationLesson`, all progress transitions, `isAcceptedAnswer`, `evaluateRecap`, `computeMastery`.
- Produces: `renderTree(nodes, unlockedNodeIds, weakNodeIds)`, `renderScreen(lesson, progress)`, `createApp(root)`.

- [ ] **Step 1: Add a failing screen-transition test**

Append to `tests/progress.test.js`:

```js
test('supports the exact six-screen path', () => {
  const screens = ['home', 'intro', 'structure', 'recall', 'recap', 'result'];
  let progress = createInitialProgress();
  for (const screen of screens) progress = setScreen(progress, screen);
  assert.equal(progress.screen, 'result');
});
```

Run: `npm test -- --test-name-pattern="six-screen"`

Expected: PASS, confirming the existing transition contract before UI wiring.

- [ ] **Step 2: Implement icons and tree rendering**

Create `src/ui/icons.js`:

```js
export const icon = (name) => ({
  leaf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C12 4 5 8 5 15c0 2 1 4 3 5 1-5 4-8 9-11-4 4-6 7-7 11 7 0 11-6 10-16Z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'
}[name] ?? '');
```

Create `src/ui/knowledge-tree.js`:

```js
export function renderTree(nodes, unlockedNodeIds = [], weakNodeIds = []) {
  const visible = nodes.filter((node) => node.level <= 1 || unlockedNodeIds.includes(node.id));
  return `<div class="knowledge-tree" role="img" aria-label="细胞呼吸知识树">
    ${visible.map((node) => {
      const state = weakNodeIds.includes(node.id) ? 'weak' : unlockedNodeIds.includes(node.id) ? 'unlocked' : 'locked';
      return `<div class="tree-node level-${node.level} ${state}" data-node="${node.id}">${node.label}</div>`;
    }).join('')}
  </div>`;
}
```

- [ ] **Step 3: Implement the screen renderer**

Create `src/ui/screens.js` exporting `renderScreen(lesson, progress)`. Use a `switch` on `progress.screen` and return these required controls:

```js
import { renderTree } from './knowledge-tree.js';
import { computeMastery } from '../domain/evaluation.js';

const layout = (body, step = '', showNav = false) => `<div class="app-shell">
  <section class="screen">${step ? `<div class="topline"><span>${step}</span><button data-action="home" aria-label="返回首页">×</button></div>` : ''}${body}</section>
  ${showNav ? '<nav class="bottom-nav"><button class="active" data-nav="home">学习</button><button data-nav="courses">课程</button><button data-nav="profile">我的</button></nav>' : ''}
</div>`;

export function renderScreen(lesson, progress) {
  if (progress.screen === 'home') return layout(`
    <header class="brand"><span class="brand-mark">一</span><span>一生物·知识树</span></header>
    <p class="eyebrow">晚上好</p><h1>今天讲清一节课</h1>
    <article class="hero-card"><span>${lesson.module}</span><h2>第 ${lesson.lessonNumber} 课 · ${lesson.title}</h2>
      <p>知识树已点亮 ${progress.unlockedNodeIds.length} / ${lesson.nodes.length} 个节点</p>
      <button class="primary" data-action="start">${progress.unlockedNodeIds.length > 1 ? '继续还原知识树' : '开始学习'}</button></article>
    <div class="home-row"><div><b>需要再想一次</b><small>${progress.weakNodeIds.length} 个薄弱节点</small></div><span>${progress.weakNodeIds.length}</span></div>
    <div class="book-position"><b>整本书的位置</b><p>必修 1 · 第 ${lesson.lessonNumber} 课</p></div>`, '', true);

  if (progress.screen === 'intro') return layout(`
    <p class="eyebrow">本课核心问题</p><h1>${lesson.coreQuestion}</h1><p class="muted">先看见主干，再亲手让知识树长出来。</p>
    ${renderTree(lesson.nodes, progress.unlockedNodeIds, progress.weakNodeIds)}
    <button class="primary sticky-action" data-action="to-structure">开始还原</button>`, '01 / 05');

  if (progress.screen === 'structure') return layout(`
    <p class="eyebrow">辨认结构</p><h2>${lesson.structureTask.prompt}</h2><p class="muted">点选答案，把它放回知识树。</p>
    <div class="option-grid">${lesson.structureTask.options.map((value) => `<button class="choice" data-structure-answer="${value}">${value}</button>`).join('')}</div>
    <div id="feedback"></div>${renderTree(lesson.nodes, progress.unlockedNodeIds, progress.weakNodeIds)}`, '02 / 05');

  if (progress.screen === 'recall') {
    const task = lesson.recallTasks[progress.recallIndex];
    const answer = progress.answers[task.id];
    return layout(`<p class="eyebrow">主动回忆 · ${progress.recallIndex + 1}/${lesson.recallTasks.length}</p><h2>${task.prompt}</h2>
      <p class="muted">没有选项，从记忆里把答案找出来。</p><form data-form="recall"><input name="answer" autocomplete="off" placeholder="输入你的答案" aria-label="答案" required>
      <button class="primary" type="submit">提交答案</button></form>
      <button class="text-button" data-action="hint">给我一点提示</button>
      <div class="hint-box">${answer?.hintLevel ? task.hints[answer.hintLevel - 1] : ''}</div>
      <div id="feedback"></div>${renderTree(lesson.nodes, progress.unlockedNodeIds, progress.weakNodeIds)}`, '03 / 05');
  }

  if (progress.screen === 'recap') return layout(`
    <p class="eyebrow">最终挑战</p><h2>只看主干，把细胞呼吸讲清楚</h2>${renderTree(lesson.nodes.filter((node) => node.level <= 1), ['root'], progress.weakNodeIds)}
    <div class="mode-tabs"><button class="${progress.recap.mode === 'voice' ? 'active' : ''}" data-mode="voice">语音复述</button><button class="${progress.recap.mode === 'silent' ? 'active' : ''}" data-mode="silent">静默模式</button></div>
    ${progress.recap.mode === 'voice' ? '<button class="record-button" data-action="simulate-voice">按住开始复述</button><textarea id="transcript" placeholder="也可以直接输入复述内容"></textarea><button class="primary" data-action="evaluate-recap">评估我的复述</button>' : `<div class="silent-list">${lesson.recapConcepts.map((concept) => `<label><input type="checkbox" value="${concept.id}" data-silent-concept> ${concept.label}</label>`).join('')}</div><button class="primary" data-action="finish-silent">完成自检</button>`}`, '04 / 05');

  if (progress.screen === 'result') {
    const score = computeMastery(progress, lesson);
    const covered = lesson.recapConcepts.filter((item) => progress.recap.coveredIds.includes(item.id));
    const missing = lesson.recapConcepts.filter((item) => progress.recap.missingIds.includes(item.id));
    return layout(`<p class="eyebrow">本课完成</p><h1>你已经能讲清这节课</h1><div class="score-ring"><b>${score}%</b><span>结构掌握</span></div>
      <div class="result-card"><h3>复述覆盖</h3>${covered.map((item) => `<p class="covered">✓ ${item.label}</p>`).join('')}${missing.map((item) => `<p class="missing">○ ${item.label}</p>`).join('')}</div>
      ${renderTree(lesson.nodes, lesson.nodes.map((node) => node.id), progress.weakNodeIds)}
      <button class="secondary" data-action="reset">重新体验</button>`, '05 / 05');
  }

  if (progress.screen === 'courses') return layout('<h1>课程</h1><div class="card"><b>必修 1 · 分子与细胞</b><p class="muted">当前开放：细胞呼吸</p><button class="primary" data-action="start">进入课程</button></div>', '', true);
  return layout('<h1>我的学习</h1><div class="card"><b>本地体验模式</b><p class="muted">首版不需要注册账号，学习进度保存在当前设备。</p></div>', '', true);
}
```

- [ ] **Step 4: Wire app events and persistence**

Create `src/app.js` with the complete event and persistence boundary:

```js
import { cellRespirationLesson as lesson } from './data/cell-respiration.js';
import { isAcceptedAnswer, evaluateRecap } from './domain/evaluation.js';
import {
  createInitialProgress, recordAttempt, advanceHint,
  setScreen, loadProgress, saveProgress, resetProgress
} from './domain/progress.js';
import { renderScreen } from './ui/screens.js';

const sampleTranscript = '细胞呼吸包括有氧呼吸和无氧呼吸。有氧呼吸分为第一阶段、第二阶段和第三阶段，场所依次是细胞质基质、线粒体基质和线粒体内膜。无氧呼吸可以产生乳酸，也可以产生酒精和二氧化碳。';

export function createApp(root) {
  let progress = loadProgress(globalThis.localStorage);
  let uiMessage = '';

  const render = () => {
    root.innerHTML = renderScreen(lesson, progress);
    if (uiMessage) {
      const target = root.querySelector('#feedback');
      if (target) target.innerHTML = `<div class="feedback">${uiMessage}</div>`;
    }
  };

  const commit = (next, message = '') => {
    progress = next;
    uiMessage = message;
    const saved = saveProgress(globalThis.localStorage, progress);
    render();
    if (!saved) root.insertAdjacentHTML('beforeend', '<div class="toast">当前进度无法保存，本次仍可继续体验。</div>');
  };

  root.addEventListener('submit', (event) => {
    if (!event.target.matches('[data-form="recall"]')) return;
    event.preventDefault();
    const task = lesson.recallTasks[progress.recallIndex];
    const answer = new FormData(event.target).get('answer');
    const correct = isAcceptedAnswer(answer, task.answers);
    let next = recordAttempt(progress, task.id, correct);
    if (!correct) {
      commit(next, '还不对。先回到知识树的关系想一想，也可以请求提示。');
      return;
    }
    next = { ...next, unlockedNodeIds: [...new Set([...next.unlockedNodeIds, task.nodeId])] };
    next = progress.recallIndex < lesson.recallTasks.length - 1
      ? { ...next, recallIndex: progress.recallIndex + 1 }
      : setScreen(next, 'recap');
    commit(next, '这个节点已经点亮。');
  });

  root.addEventListener('click', (event) => {
    const control = event.target.closest('button');
    if (!control) return;
    const action = control.dataset.action;
    const nav = control.dataset.nav;
    const mode = control.dataset.mode;
    const structureAnswer = control.dataset.structureAnswer;

    if (nav) { commit(setScreen(progress, nav)); return; }
    if (mode) { commit({ ...progress, recap: { ...progress.recap, mode } }); return; }
    if (action === 'home') { commit(setScreen(progress, 'home')); return; }
    if (action === 'start') { commit(setScreen(progress, 'intro')); return; }
    if (action === 'to-structure') { commit(setScreen(progress, 'structure')); return; }

    if (structureAnswer) {
      if (structureAnswer !== lesson.structureTask.correct) {
        commit(progress, '这个场所不属于第一阶段，再看看三个阶段的位置关系。');
        return;
      }
      const next = {
        ...progress,
        structureComplete: true,
        unlockedNodeIds: [...new Set([...progress.unlockedNodeIds, 'aerobic', 'anaerobic', 'stage1'])]
      };
      commit(next, '正确，第一阶段发生在细胞质基质。');
      globalThis.setTimeout(() => commit(setScreen(next, 'recall')), 450);
      return;
    }

    if (action === 'hint') {
      const task = lesson.recallTasks[progress.recallIndex];
      commit(advanceHint(progress, task.id));
      return;
    }

    if (action === 'simulate-voice') {
      const textarea = root.querySelector('#transcript');
      textarea.value = sampleTranscript;
      control.textContent = '复述已转成文字';
      return;
    }

    if (action === 'evaluate-recap') {
      const transcript = root.querySelector('#transcript').value.trim();
      if (!transcript) { uiMessage = '请先复述或输入一段内容。'; render(); return; }
      const result = evaluateRecap(transcript, lesson.recapConcepts);
      commit({ ...progress, recap: { ...progress.recap, transcript, ...result }, completed: true, screen: 'result' });
      return;
    }

    if (action === 'finish-silent') {
      const coveredIds = [...root.querySelectorAll('[data-silent-concept]:checked')].map((input) => input.value);
      const missingIds = lesson.recapConcepts.filter((item) => !coveredIds.includes(item.id)).map((item) => item.id);
      commit({ ...progress, recap: { ...progress.recap, coveredIds, missingIds }, completed: true, screen: 'result' });
      return;
    }

    if (action === 'reset') {
      resetProgress(globalThis.localStorage);
      progress = createInitialProgress();
      uiMessage = '';
      render();
    }
  });

  render();
}
```

- [ ] **Step 5: Extend styles for every required state**

Append this exact component CSS to `src/styles.css`:

```css
.topline, .brand, .home-row, .mode-tabs { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.topline { margin-bottom: 28px; color: var(--muted); font-size: 12px; font-weight: 750; }
.topline button { width: 44px; border: 0; border-radius: 50%; background: #eef2ed; color: var(--ink); font-size: 20px; }
.brand { justify-content: flex-start; margin-bottom: 52px; font-weight: 800; }
.brand-mark { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px; background: var(--green); color: white; }
.hero-card { margin-top: 28px; padding: 22px; border-radius: 24px; background: linear-gradient(145deg, #1c4e35, #2f7652); color: white; box-shadow: 0 20px 40px rgba(28, 78, 53, .22); }
.hero-card > span, .hero-card p { color: #d6e9dc; font-size: 12px; }
.hero-card h2 { margin: 24px 0 8px; }
.hero-card .primary { margin-top: 20px; background: white; color: var(--green); }
.home-row, .book-position { margin-top: 16px; padding: 16px; border: 1px solid var(--line); border-radius: 17px; background: white; }
.home-row b, .home-row small { display: block; }
.home-row small { margin-top: 5px; color: var(--muted); }
.home-row > span { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; background: var(--yellow); font-weight: 900; }
.book-position { margin-top: 24px; }
.book-position p { margin: 7px 0 0; color: var(--muted); }
.bottom-nav { position: fixed; z-index: 5; bottom: 0; left: 50%; transform: translateX(-50%); width: min(100%, 430px); display: grid; grid-template-columns: repeat(3, 1fr); padding: 10px 14px calc(10px + env(safe-area-inset-bottom)); border-top: 1px solid var(--line); background: rgba(251, 252, 248, .94); backdrop-filter: blur(18px); }
.bottom-nav button { border: 0; background: transparent; color: var(--muted); font-size: 12px; }
.bottom-nav .active { color: var(--green); font-weight: 900; }
.knowledge-tree { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 28px 0; padding: 18px 12px; border-radius: 22px; background: #f0f4ef; }
.tree-node { min-height: 48px; display: grid; place-items: center; padding: 9px; border: 1px solid #c8d5cb; border-radius: 13px; background: white; text-align: center; font-size: 12px; transition: transform .2s ease, background .2s ease; }
.tree-node.level-0 { grid-column: 1 / -1; width: 58%; justify-self: center; background: var(--green); border-color: var(--green); color: white; font-weight: 850; }
.tree-node.level-2 { font-size: 11px; }
.tree-node.locked { border-style: dashed; background: #f8faf7; color: #8b968e; }
.tree-node.unlocked { background: var(--mint); border-color: #74a889; color: #205d3e; }
.tree-node.weak { background: #fff1cb; border-color: #d1a743; color: #6a4a00; }
.option-grid { display: grid; gap: 12px; margin: 24px 0; }
.choice { width: 100%; padding: 14px; border: 1px solid #bfd0c3; border-radius: 14px; background: white; color: var(--ink); text-align: left; }
form[data-form="recall"] { display: grid; gap: 12px; margin-top: 24px; }
input, textarea { width: 100%; border: 1px solid #bdcbbf; border-radius: 14px; background: white; color: var(--ink); padding: 14px; }
textarea { min-height: 130px; margin: 14px 0; resize: vertical; line-height: 1.65; }
.choice:focus-visible, input:focus-visible, textarea:focus-visible, .mode-tabs button:focus-visible, button:focus-visible { outline: 3px solid rgba(35, 102, 70, .22); outline-offset: 2px; }
.text-button { width: 100%; margin-top: 10px; border: 0; background: transparent; color: var(--green); font-weight: 750; }
.hint-box:empty, #feedback:empty { display: none; }
.hint-box, .feedback { margin-top: 14px; padding: 13px; border-radius: 13px; background: #fff2cf; color: #654900; font-size: 13px; line-height: 1.55; }
.sticky-action { position: sticky; bottom: 18px; box-shadow: 0 12px 28px rgba(28, 78, 53, .22); }
.mode-tabs { margin: 20px 0; padding: 4px; border-radius: 14px; background: #edf1ec; }
.mode-tabs button { flex: 1; border: 0; border-radius: 11px; background: transparent; color: var(--muted); }
.mode-tabs .active { background: white; color: var(--green); box-shadow: 0 4px 12px rgba(29, 52, 37, .08); font-weight: 800; }
.record-button { width: 100%; min-height: 86px; border: 0; border-radius: 22px; background: var(--mint); color: var(--green); font-weight: 850; }
.silent-list { display: grid; gap: 10px; margin: 22px 0; }
.silent-list label { display: flex; gap: 10px; align-items: center; padding: 13px; border: 1px solid var(--line); border-radius: 13px; background: white; }
.silent-list input { width: 20px; height: 20px; }
.score-ring { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 128px; height: 128px; margin: 26px auto; border-radius: 50%; background: var(--green); color: white; box-shadow: 0 15px 30px rgba(35, 102, 70, .22); }
.score-ring b { font-size: 30px; }
.score-ring span { font-size: 11px; color: #d6e9dc; }
.result-card { margin: 20px 0; padding: 18px; border: 1px solid var(--line); border-radius: 18px; background: white; }
.result-card p { margin: 9px 0; }
.covered { color: var(--green); }
.missing { color: #9b6a13; }
.toast { position: fixed; z-index: 20; left: 50%; bottom: 86px; transform: translateX(-50%); width: min(calc(100% - 32px), 390px); padding: 12px 14px; border-radius: 12px; background: #322f2b; color: white; text-align: center; font-size: 12px; }
@media (max-width: 360px) {
  .screen { padding-inline: 16px; }
  h1 { font-size: 26px; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { scroll-behavior: auto !important; transition: none !important; animation: none !important; }
}
```

- [ ] **Step 6: Run domain tests and production build**

Run: `npm test && npm run build`

Expected: 8 tests pass; Vite build exits with code 0.

- [ ] **Step 7: Commit**

```bash
git add src tests
git commit -m "feat: build cellular respiration learning flow"
```

---

### Task 4: Verify mobile behavior, fallback paths, and visual polish

**Files:**
- Modify: `src/styles.css`
- Modify: `src/app.js`
- Create: `README.md`

**Interfaces:**
- Consumes: the complete browser flow from Task 3.
- Produces: a verified, locally runnable prototype and handoff instructions.

- [ ] **Step 1: Start the prototype and inspect at mobile width**

Run: `npm run dev`

Expected: Vite prints a local URL without compile errors.

Open the local URL at 390×844 and verify:

- No horizontal scrollbar exists.
- All primary controls are at least 44px tall.
- The bottom navigation does not cover page content.
- The knowledge tree remains legible at 320px width.
- Focus indicators are visible when navigating with Tab.

- [ ] **Step 2: Exercise the successful path**

Perform this exact sequence:

1. Start the lesson from home.
2. Select `细胞质基质` in the structure task.
3. Enter `线粒体的基质`, `线粒体内膜`, and `酒精与二氧化碳` in the three recall tasks.
4. On recap, run the simulated voice response.
5. Confirm the result page covers all four concept groups and shows a nonzero mastery score.
6. Reload on the result page and confirm the result is restored.

- [ ] **Step 3: Exercise error and fallback paths**

Perform this exact sequence after reset:

1. Submit `细胞质基质` for the second-stage question and confirm it does not advance.
2. Request hints three times and confirm the third hint reveals `线粒体基质`.
3. Continue to recap and switch to static mode.
4. Check only `两种呼吸方式` and `有氧呼吸三个阶段`.
5. Confirm the result page marks the other two concept groups as missing.
6. Disable storage in the browser and confirm the warning toast appears without blocking the flow.

- [ ] **Step 4: Add concise handoff instructions**

Create `README.md`:

````markdown
# 一生物·知识树原型

高中生物「细胞呼吸」单课知识树学习原型。

## 本地运行

```bash
npm install
npm run dev
```

## 验证

```bash
npm test
npm run build
```

学习进度保存在浏览器本地。结果页点击“重新体验”可清空进度。
````

- [ ] **Step 5: Run final verification**

Run: `npm test && npm run build && git status --short`

Expected: all tests pass, build exits with code 0, and only intended README/CSS/app changes are uncommitted.

- [ ] **Step 6: Commit**

```bash
git add README.md src/app.js src/styles.css
git commit -m "docs: polish and verify mobile prototype"
```
