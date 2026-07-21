# 必修一记忆系统 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一套覆盖新人教版必修1六章十九节、以主动回忆和间隔复习为核心的移动端优先网页程序。

**Architecture:** 在独立Vite应用中分离内容数据、复习算法、进度持久化、统计、视图与控制器。所有核心行为由纯函数驱动并由Node内置测试覆盖，浏览器层只负责事件与渲染，本地存储实现无登录连续学习。

**Tech Stack:** Vite 7、原生ES Modules、HTML5、CSS3、Node.js内置测试运行器、localStorage。

## Global Constraints

- 覆盖六章十九节，知识卡不少于160张，每节至少包含基础、因果/过程和易错辨析。
- 主训练必须先隐藏答案；评分档位固定为`again | hard | good | easy`。
- 本地进度数据损坏时回退为空进度，不能阻塞内容浏览。
- 默认一轮12张，手机端不得横向溢出。
- 内容采用用户教师资料重新组织，不逐页复制教材。

---

### Task 1: 内容模型与完整必修一知识库

**Files:**
- Create: `compulsory-one-memory/package.json`
- Create: `compulsory-one-memory/index.html`
- Create: `compulsory-one-memory/src/content.js`
- Create: `compulsory-one-memory/src/content-validation.js`
- Test: `compulsory-one-memory/tests/content.test.js`

**Interfaces:**
- Produces: `chapters: Chapter[]`、`cards: ContentCard[]`、`validateContent(chapters, cards): string[]`、`getChapter(id)`、`getSection(id)`。

- [ ] **Step 1: 写内容完整性失败测试**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, cards } from '../src/content.js';
import { validateContent } from '../src/content-validation.js';

test('covers six chapters, nineteen sections and at least 160 cards', () => {
  assert.equal(chapters.length, 6);
  assert.equal(chapters.flatMap((chapter) => chapter.sections).length, 19);
  assert.ok(cards.length >= 160);
  assert.deepEqual(validateContent(chapters, cards), []);
});
```

- [ ] **Step 2: 运行测试并确认因模块缺失而失败**

Run: `npm test -- tests/content.test.js`
Expected: FAIL，提示`src/content.js`不存在。

- [ ] **Step 3: 实现内容结构与验证器**

```js
export function validateContent(chapters, cards) {
  const errors = [];
  const sectionIds = new Set(chapters.flatMap((chapter) => chapter.sections.map((section) => section.id)));
  if (chapters.length !== 6) errors.push('chapter-count');
  if (sectionIds.size !== 19) errors.push('section-count');
  if (cards.length < 160) errors.push('card-count');
  for (const card of cards) {
    if (!sectionIds.has(card.sectionId)) errors.push(`orphan:${card.id}`);
    if (!card.prompt || !card.answer || !card.keywords?.length) errors.push(`incomplete:${card.id}`);
  }
  return [...new Set(errors)];
}
```

内容以六章十九节定义，每张卡使用`id/chapterId/sectionId/type/prompt/answer/keywords/trap/tags/importance`完整字段。

- [ ] **Step 4: 运行内容测试并确认通过**

Run: `npm test -- tests/content.test.js`
Expected: PASS，六章、十九节、至少160卡且无孤立卡。

- [ ] **Step 5: 提交内容基础**

```bash
git add compulsory-one-memory
git commit -m "feat: add compulsory one knowledge base"
```

### Task 2: 间隔复习算法、队列与统计

**Files:**
- Create: `compulsory-one-memory/src/scheduler.js`
- Create: `compulsory-one-memory/src/stats.js`
- Test: `compulsory-one-memory/tests/scheduler.test.js`
- Test: `compulsory-one-memory/tests/stats.test.js`

**Interfaces:**
- Consumes: `ContentCard[]`。
- Produces: `reviewCard(progress, rating, now)`、`buildQueue(cards, progress, options)`、`chapterStats(chapters, cards, progress, now)`。

- [ ] **Step 1: 写评分间隔与队列失败测试**

```js
test('again schedules ten minutes and good advances intervals', () => {
  const now = Date.parse('2026-07-22T00:00:00Z');
  assert.equal(reviewCard({}, 'again', now).nextReviewAt, now + 10 * 60 * 1000);
  assert.equal(reviewCard({ streak: 1, level: 1 }, 'good', now).nextReviewAt, now + 7 * 86400000);
});

test('queue puts due cards before unseen cards', () => {
  const queue = buildQueue(cards, progress, { now, limit: 12 });
  assert.equal(queue[0].id, 'due-card');
});
```

- [ ] **Step 2: 运行测试确认函数缺失失败**

Run: `npm test -- tests/scheduler.test.js tests/stats.test.js`
Expected: FAIL，提示导出不存在。

- [ ] **Step 3: 实现纯函数算法**

```js
const DAY = 86_400_000;
const GOOD_DAYS = [1, 3, 7, 14, 30, 60];

export function reviewCard(previous = {}, rating, now = Date.now()) {
  const streak = rating === 'again' ? 0 : (previous.streak || 0) + 1;
  const days = rating === 'hard' ? 1 : rating === 'easy'
    ? [...GOOD_DAYS, 90][Math.min(streak + 1, GOOD_DAYS.length)]
    : GOOD_DAYS[Math.min(streak, GOOD_DAYS.length - 1)];
  return {
    ...previous,
    streak,
    reviews: (previous.reviews || 0) + 1,
    lapses: (previous.lapses || 0) + (rating === 'again' ? 1 : 0),
    level: Math.max(0, Math.min(5, (previous.level || 0) + ({ again: -1, hard: 0.3, good: 0.8, easy: 1.2 }[rating]))),
    lastRating: rating,
    lastReviewedAt: now,
    nextReviewAt: rating === 'again' ? now + 600000 : now + days * DAY,
  };
}
```

`buildQueue`按到期时间、重要度、未学核心卡排序并交错章节；`chapterStats`聚合已学、到期、收藏和平均等级。

- [ ] **Step 4: 运行算法测试确认通过**

Run: `npm test -- tests/scheduler.test.js tests/stats.test.js`
Expected: PASS。

- [ ] **Step 5: 提交复习引擎**

```bash
git add compulsory-one-memory/src compulsory-one-memory/tests
git commit -m "feat: add adaptive review engine"
```

### Task 3: 进度持久化、搜索与导入导出

**Files:**
- Create: `compulsory-one-memory/src/progress.js`
- Create: `compulsory-one-memory/src/search.js`
- Test: `compulsory-one-memory/tests/progress.test.js`
- Test: `compulsory-one-memory/tests/search.test.js`

**Interfaces:**
- Produces: `createProgress()`、`loadProgress(storage)`、`saveProgress(storage, progress)`、`exportProgress(progress)`、`importProgress(text)`、`searchCards(cards, query, filters)`。

- [ ] **Step 1: 写损坏数据恢复和全文搜索失败测试**

```js
test('corrupted storage recovers to empty progress', () => {
  const storage = { getItem: () => '{bad json' };
  assert.deepEqual(loadProgress(storage), createProgress());
});

test('searches prompts answers tags and traps', () => {
  assert.ok(searchCards(cards, '质壁分离', {}).length > 0);
  assert.ok(searchCards(cards, '核膜', {}).some((card) => card.sectionId === '1-2'));
});
```

- [ ] **Step 2: 运行测试并确认缺失实现失败**

Run: `npm test -- tests/progress.test.js tests/search.test.js`
Expected: FAIL。

- [ ] **Step 3: 实现数据版本、恢复、校验与检索**

```js
export const STORAGE_KEY = 'yishengwu.compulsory-one-memory.v1';
export function loadProgress(storage = localStorage) {
  try {
    const value = JSON.parse(storage.getItem(STORAGE_KEY));
    return value?.version === 1 && value.cards && value.settings ? value : createProgress();
  } catch {
    return createProgress();
  }
}

export function searchCards(cards, query, filters = {}) {
  const needle = query.trim().toLocaleLowerCase('zh-CN');
  return cards.filter((card) => {
    const text = [card.prompt, card.answer, card.trap, ...card.tags].join(' ').toLocaleLowerCase('zh-CN');
    return (!needle || text.includes(needle)) && (!filters.chapterId || card.chapterId === filters.chapterId);
  });
}
```

- [ ] **Step 4: 运行持久化和搜索测试确认通过**

Run: `npm test -- tests/progress.test.js tests/search.test.js`
Expected: PASS。

- [ ] **Step 5: 提交数据能力**

```bash
git add compulsory-one-memory/src compulsory-one-memory/tests
git commit -m "feat: persist and search memory progress"
```

### Task 4: 今日、章节、知识库与统计界面

**Files:**
- Create: `compulsory-one-memory/src/views.js`
- Create: `compulsory-one-memory/src/app.js`
- Create: `compulsory-one-memory/src/main.js`
- Create: `compulsory-one-memory/src/styles.css`
- Test: `compulsory-one-memory/tests/views.test.js`

**Interfaces:**
- Consumes: 内容、队列、统计、搜索和进度模块。
- Produces: `renderApp(state)`与浏览器交互入口。

- [ ] **Step 1: 写关键页面失败测试**

```js
test('home renders one primary review action and six chapter summaries', () => {
  const html = renderApp(homeState);
  assert.match(html, /开始今日复习/);
  assert.equal((html.match(/data-chapter-card/g) || []).length, 6);
});

test('review hides answer before reveal', () => {
  const html = renderApp(reviewState);
  assert.match(html, /想好了吗？查看答案/);
  assert.doesNotMatch(html, /data-rating="good"/);
});
```

- [ ] **Step 2: 运行视图测试并确认失败**

Run: `npm test -- tests/views.test.js`
Expected: FAIL。

- [ ] **Step 3: 实现应用状态与五个主页面**

`app.js`维护`view/selectedChapter/selectedSection/session/sessionIndex/revealed/search/filters/progress`；所有评分后立即调用`saveProgress`。`views.js`提供今日、章节、复习、知识库、我的五种视图，复习答案揭示前不渲染评分按钮。

- [ ] **Step 4: 实现“深海细胞档案馆”视觉**

CSS定义墨蓝、暖白、荧光绿、珊瑚橙及六章辅助色；桌面三栏、移动端底部导航；卡片翻面、进度环和显微镜圆窗使用CSS绘制，并为减少动画偏好关闭过渡。

- [ ] **Step 5: 运行视图与全部测试**

Run: `npm test`
Expected: PASS，全部页面和核心交互测试通过。

- [ ] **Step 6: 提交完整界面**

```bash
git add compulsory-one-memory
git commit -m "feat: build compulsory one memory experience"
```

### Task 5: 真实浏览器验收与交付入口

**Files:**
- Create: `compulsory-one-memory/README.md`
- Modify: `compulsory-one-memory/src/app.js`
- Modify: `compulsory-one-memory/src/styles.css`
- Test: `compulsory-one-memory/tests/views.test.js`

**Interfaces:**
- Produces: 可直接访问的本机预览地址和使用说明。

- [ ] **Step 1: 启动本地预览**

Run: `npm run dev -- --host 127.0.0.1`
Expected: Vite返回可访问URL。

- [ ] **Step 2: 真实浏览器走查核心流程**

依次验证首页六章、开始复习、答案隐藏、四级评分、章节专项、搜索“质壁分离”、收藏、刷新后进度恢复与统计变化。

- [ ] **Step 3: 验证移动端与无障碍状态**

使用390×844视口检查无横向溢出、底部导航、44px以上主要点击区、键盘焦点与减少动画偏好。

- [ ] **Step 4: 针对浏览器发现的问题写失败测试再修复**

Run: `npm test`
Expected: 新回归测试先因实际问题失败，修复后全部通过。

- [ ] **Step 5: 完成最终验证**

Run: `npm test && npm run build && git diff --check && git status --short --branch`
Expected: 测试0失败、Vite构建成功、无空白错误、工作区干净。

- [ ] **Step 6: 提交验收修正和说明**

```bash
git add compulsory-one-memory
git commit -m "fix: polish compulsory one memory experience"
```
