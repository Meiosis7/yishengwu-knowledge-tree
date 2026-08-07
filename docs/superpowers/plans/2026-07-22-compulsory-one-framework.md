# 必修一知识框架搭建器 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 新建一个保留现有记忆检测器、通过归类、连接、空图和复述帮助学生建立必修一完整知识框架的独立网页程序。

**Architecture:** 新应用位于`compulsory-one-framework/`，以纯数据定义六章模块、框架节点、关系和任务。任务评分、复建计划与进度保存由纯函数实现，浏览器视图负责总览、地图、搭建与个人框架；两个应用仅通过普通链接互跳。

**Tech Stack:** Vite 7、原生ES Modules、HTML5、CSS3、内联SVG、Node.js内置测试、localStorage。

## Global Constraints

- 不删除或重写`compulsory-one-memory/`现有功能。
- 六章十九节都有节点；节点不得孤立。
- 每章至少包含归类、连接、空图和复述任务。
- 主要任务不得依赖精细拖拽，手机端可用点击完成。
- 完成度基于正确搭建和复述，不按页面浏览计算。
- 核心功能离线可用，不需要登录。

---

### Task 1: 框架图谱与任务数据

**Files:**
- Create: `compulsory-one-framework/package.json`
- Create: `compulsory-one-framework/src/framework-data.js`
- Create: `compulsory-one-framework/src/framework-validation.js`
- Test: `compulsory-one-framework/tests/framework-data.test.js`

**Interfaces:**
- Produces: `frameworkChapters`、`frameworkNodes`、`frameworkEdges`、`buildTasks`、`validateFramework(data): string[]`、`getNode(id)`。

- [ ] **Step 1: 写图谱完整性失败测试**

```js
test('covers six chapters and nineteen sections without isolated nodes', () => {
  assert.equal(frameworkChapters.length, 6);
  assert.equal(new Set(frameworkNodes.map((node) => node.sectionId)).size, 19);
  assert.ok(frameworkNodes.length >= 60);
  assert.ok(frameworkEdges.length >= 70);
  assert.deepEqual(validateFramework({ frameworkChapters, frameworkNodes, frameworkEdges, buildTasks }), []);
});

test('every chapter has classify, connect, blank and retell tasks', () => {
  for (const chapter of frameworkChapters) {
    const types = new Set(buildTasks.filter((task) => task.chapterId === chapter.id).map((task) => task.type));
    assert.deepEqual([...types].sort(), ['blank', 'classify', 'connect', 'retell'].sort());
  }
});
```

- [ ] **Step 2: 运行测试并确认模块缺失失败**

Run: `npm test -- tests/framework-data.test.js`
Expected: FAIL，提示`framework-data.js`不存在。

- [ ] **Step 3: 实现六章三层图谱**

`FrameworkNode`字段固定为`id/chapterId/sectionId/moduleId/label/summary/kind/memoryCue/tags`；`FrameworkEdge`字段为`id/from/to/relation`，关系只允许`组成、导致、发生于、需要、产生、调节、区别于、支持`。

```js
export function getNode(id) {
  return frameworkNodes.find((node) => node.id === id);
}
```

- [ ] **Step 4: 实现数据验证器并运行测试**

Run: `npm test -- tests/framework-data.test.js`
Expected: PASS，六章十九节均覆盖且无孤立节点。

- [ ] **Step 5: 提交框架数据**

```bash
git add compulsory-one-framework
git commit -m "feat: add compulsory one framework graph"
```

### Task 2: 搭建评分、复建计划与进度

**Files:**
- Create: `compulsory-one-framework/src/task-engine.js`
- Create: `compulsory-one-framework/src/progress.js`
- Create: `compulsory-one-framework/src/framework-stats.js`
- Test: `compulsory-one-framework/tests/task-engine.test.js`
- Test: `compulsory-one-framework/tests/progress.test.js`

**Interfaces:**
- Consumes: `BuildTask`、节点和边。
- Produces: `gradeTask(task, response)`、`applyTaskResult(progress, task, result, now)`、`buildDailyTasks(tasks, progress, options)`、`frameworkStats(chapters, nodes, tasks, progress, now)`。

- [ ] **Step 1: 写归类、连接与空图失败测试**

```js
test('classify grades every item independently', () => {
  const result = gradeTask(task, { water: 'molecules', mitochondrion: 'structures' });
  assert.equal(result.correct, 2);
  assert.equal(result.total, 2);
  assert.deepEqual(result.weakNodeIds, []);
});

test('connect requires both endpoints and relation', () => {
  assert.equal(gradeTask(connectTask, { from: 'enzyme', relation: '降低', to: 'activation-energy' }).passed, true);
});
```

- [ ] **Step 2: 运行测试并确认函数缺失失败**

Run: `npm test -- tests/task-engine.test.js tests/progress.test.js`
Expected: FAIL。

- [ ] **Step 3: 实现任务评分与节点稳定度**

```js
export function applyTaskResult(progress, task, result, now = Date.now()) {
  const previous = progress.tasks[task.id] || { attempts: 0, streak: 0 };
  const streak = result.passed ? previous.streak + 1 : 0;
  const days = [1, 3, 7, 14][Math.min(streak, 3)];
  return {
    ...progress,
    tasks: { ...progress.tasks, [task.id]: { attempts: previous.attempts + 1, streak, passed: result.passed, nextBuildAt: now + days * 86400000 } },
  };
}
```

- [ ] **Step 4: 实现localStorage恢复、每日队列与统计**

损坏JSON返回`createFrameworkProgress()`；每日队列按到期空图、未完成任务、薄弱节点任务排序。

- [ ] **Step 5: 运行全部引擎测试并提交**

Run: `npm test`
Expected: PASS。

```bash
git add compulsory-one-framework/src compulsory-one-framework/tests
git commit -m "feat: add framework building engine"
```

### Task 3: 总览、地图、搭建任务与个人框架界面

**Files:**
- Create: `compulsory-one-framework/index.html`
- Create: `compulsory-one-framework/src/views.js`
- Create: `compulsory-one-framework/src/app.js`
- Create: `compulsory-one-framework/src/main.js`
- Create: `compulsory-one-framework/src/styles.css`
- Test: `compulsory-one-framework/tests/views.test.js`

**Interfaces:**
- Consumes: 图谱、任务引擎、进度和统计模块。
- Produces: `renderFrameworkApp(state)`和完整交互应用。

- [ ] **Step 1: 写五个主状态失败测试**

```js
test('overview renders the six chapter spine and one primary build action', () => {
  const html = renderFrameworkApp(state({ view: 'overview' }));
  assert.equal((html.match(/data-spine-chapter/g) || []).length, 6);
  assert.match(html, /开始搭建今日框架/);
});

test('task does not reveal the finished framework before submission', () => {
  const html = renderFrameworkApp(state({ view: 'build', task: buildTasks[0] }));
  assert.doesNotMatch(html, /完整框架/);
});
```

- [ ] **Step 2: 运行视图测试并确认失败**

Run: `npm test -- tests/views.test.js`
Expected: FAIL。

- [ ] **Step 3: 实现四个页面和任务控件**

- 总览：六章主线、继续上次、完成度和今日任务。
- 地图：全书脊柱、章内模块、节点与关系标签，支持完整、骨架、薄弱三种状态。
- 搭建：归类使用目标按钮，连接使用有限关系列表，空图使用选项或输入，复述使用覆盖点清单。
- 我的框架：章节稳定度、待巩固节点、复述次数、进度导入导出和跳转记忆实验室。

- [ ] **Step 4: 实现“细胞网络地图”视觉**

使用SVG连线、CSS发光节点、章节脊柱和网格背景；桌面双栏、手机逐层路径；所有按钮至少44px，支持`prefers-reduced-motion`。

- [ ] **Step 5: 运行视图与全部测试并构建**

Run: `npm test && npm run build`
Expected: PASS，Vite构建成功。

- [ ] **Step 6: 提交完整应用**

```bash
git add compulsory-one-framework
git commit -m "feat: build compulsory one framework builder"
```

### Task 4: 双工具入口与真实浏览器验收

**Files:**
- Create: `compulsory-one-framework/README.md`
- Modify: `compulsory-one-memory/src/views.js`
- Modify: `compulsory-one-memory/src/styles.css`
- Test: `compulsory-one-memory/tests/views.test.js`
- Test: `compulsory-one-framework/tests/views.test.js`

**Interfaces:**
- Produces: 框架工具与记忆工具的双向链接、本机预览页面和使用说明。

- [ ] **Step 1: 写双向入口失败测试**

```js
test('memory home links to the framework builder without replacing review', () => {
  const html = renderApp(memoryState);
  assert.match(html, /进入知识框架搭建器/);
  assert.match(html, /开始今日复习/);
});
```

- [ ] **Step 2: 运行测试并确认入口缺失失败**

Run: `npm test -- tests/views.test.js`
Expected: FAIL。

- [ ] **Step 3: 添加双向链接和说明**

记忆首页新增次级入口`../compulsory-one-framework/`；框架总览与我的框架新增`../compulsory-one-memory/`，不改变原主行动。

- [ ] **Step 4: 真实浏览器走查**

验证总览六章、地图三层、归类反馈、连接反馈、空图、复述、刷新恢复、手机无溢出和双向跳转。

- [ ] **Step 5: 对实际问题先补失败测试再修复**

Run: `npm test`
Expected: 回归测试由失败变为通过。

- [ ] **Step 6: 最终验证并提交**

Run: `npm test && npm run build && git diff --check && git status --short --branch`
Expected: 两个应用测试0失败、构建成功、工作区干净。

```bash
git add compulsory-one-framework compulsory-one-memory
git commit -m "fix: connect and polish biology learning loop"
```
