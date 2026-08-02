import {
  buildTasks,
  frameworkChapters,
  frameworkEdges,
  frameworkNodes,
  frameworkSections,
  getChapter,
  getNode,
} from './framework-data.js';
import { frameworkStats } from './framework-stats.js';
import { renderLearnView } from './lesson-views.js';
import { renderLessonFrameworkView } from './lesson-framework-views.js';
import { renderPracticeView } from './practice-view.js';

const icons = {
  learn: '<path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H12v17H7.5A3.5 3.5 0 0 0 4 22zM20 5.5A3.5 3.5 0 0 0 16.5 2H12v17h4.5A3.5 3.5 0 0 1 20 22z"/>',
  overview: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  map: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="m7.5 11 9-4M7.5 13l9 4"/>',
  build: '<path d="M5 4h14v16H5zM8 8h8M8 12h5M8 16h7"/>',
  practice: '<path d="M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2zM9 3v3h6V3M8.5 11h7M8.5 15h4"/>',
  mine: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
}

function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function progressRing(value, label = '已稳定') {
  const safe = Math.max(0, Math.min(100, value));
  return `<div class="progress-ring" style="--progress:${safe}">
    <div class="progress-ring__inner"><strong>${safe}<small>%</small></strong><span>${label}</span></div>
  </div>`;
}

function shell(state, content) {
  const items = [
    ['learn', '学知识'], ['map', '知识地图'], ['practice', '做题'], ['mine', '我的学习'],
  ];
  return `<div class="app-shell">
    <header class="topbar">
      <button class="brand" data-action="go" data-view="learn" aria-label="回到学习首页">
        <span class="brand__mark"><i></i><i></i><i></i></span>
        <span><b>一生物</b><small>KNOWLEDGE LAB</small></span>
      </button>
      <div class="topbar__mode"><span></span> 必修一 · 分子与细胞</div>
      <a class="memory-link" href="../compulsory-one-memory/">记忆检查 <span>↗</span></a>
    </header>
    <div class="workspace">
      <aside class="sidebar" aria-label="主要导航">
        <nav>${items.map(([view, label]) => `<button class="nav-item ${state.view === view ? 'is-active' : ''}" data-action="go" data-view="${view}">${icon(view)}<span>${label}</span></button>`).join('')}</nav>
        <div class="sidebar__principle"><span>学习回路</span><b>梳理 → 背诵<br>→ 做题 → 回看</b></div>
      </aside>
      <main class="main" id="main-content">${content}</main>
    </div>
    <nav class="mobile-nav" aria-label="移动端导航">${items.map(([view, label]) => `<button class="nav-item ${state.view === view ? 'is-active' : ''}" data-action="go" data-view="${view}">${icon(view)}<span>${label}</span></button>`).join('')}</nav>
  </div>`;
}

function chapterSpine(stats) {
  return `<div class="spine" aria-label="必修一六章主线">
    ${frameworkChapters.map((chapter, index) => {
      const chapterStat = stats.chapters.find((item) => item.id === chapter.id);
      return `<button class="spine-node" data-spine-chapter data-action="open-map" data-chapter="${chapter.id}" style="--chapter:${chapter.color}">
        <span class="spine-node__number">${chapter.number}</span>
        <span class="spine-node__body"><small>${index === 0 ? '生命的起点' : index === 5 ? '生命的历程' : '建立在上一层之上'}</small><b>${chapter.title}</b><em>${chapter.question}</em></span>
        <span class="spine-node__mastery">${chapterStat.mastery}%<i style="--width:${chapterStat.mastery}%"></i></span>
      </button>`;
    }).join('<span class="spine-connector" aria-hidden="true">↓</span>')}
  </div>`;
}

function overview(state) {
  const stats = frameworkStats(frameworkChapters, frameworkNodes, buildTasks, state.progress);
  const nextTask = state.dailyTasks[0] || buildTasks[0];
  const nextChapter = getChapter(nextTask.chapterId);
  return `<section class="page overview-page">
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="eyebrow"><span></span> FRAMEWORK BUILDER · 01</div>
        <h1>不是背下知识点，<br><em>是把它们连成生命。</em></h1>
        <p>先搭框架，再练记忆。用归类、连接、空图与复述，亲手建立《分子与细胞》的完整知识系统。</p>
        <div class="hero-actions">
          <button class="button button--primary" data-action="start-daily"><span>开始搭建今日框架</span><b>→</b></button>
          <button class="button button--ghost" data-action="go" data-view="map">先看全书主线</button>
        </div>
        <div class="hero-meta"><span><i>06</i> 章节</span><span><i>19</i> 节课</span><span><i>${frameworkNodes.length}</i> 核心节点</span></div>
      </div>
      <aside class="today-card" style="--chapter:${nextChapter.color}">
        <div class="today-card__top"><span>今日 · ${state.dailyTasks.length} 项</span><i>主动建构</i></div>
        <div class="cell-orbit" aria-hidden="true"><i></i><i></i><i></i><b>${nextChapter.number}</b></div>
        <small>下一项</small><h2>${nextTask.title}</h2><p>${nextChapter.title} · ${nextTask.prompt}</p>
        <div class="today-card__bottom"><span>${stats.dueCount ? `${stats.dueCount} 项到期重建` : '从全书主线开始'}</span><b>${stats.overallMastery}%</b></div>
      </aside>
    </div>
    <div class="section-heading"><div><span>THE WHOLE BOOK</span><h2>一条主线，串起六章</h2></div><p>每一章都回答一个核心问题；往下走，不是换话题，而是在补全“细胞如何成为生命系统”。</p></div>
    <div class="overview-lower">
      ${chapterSpine(stats)}
      <aside class="method-card">
        <span class="method-card__index">04</span><small>认知建构法</small><h3>四步形成<br>真正的框架</h3>
        <ol><li><b>归类</b><span>先找概念的位置</span></li><li><b>连接</b><span>再说清彼此关系</span></li><li><b>空图</b><span>撤掉提示主动重建</span></li><li><b>复述</b><span>用自己的话讲成系统</span></li></ol>
      </aside>
    </div>
  </section>`;
}

function mapChapter(chapter, state) {
  const sections = frameworkSections.filter((section) => section.chapterId === chapter.id);
  const chapterNodes = frameworkNodes.filter((node) => node.chapterId === chapter.id);
  const weakIds = new Set(Object.entries(state.progress.weakNodes).filter(([, count]) => count > 0).map(([id]) => id));
  return `<article class="chapter-map ${state.selectedChapterId === chapter.id ? 'is-selected' : ''}" style="--chapter:${chapter.color}">
    <button class="chapter-map__head" data-action="select-map-chapter" data-chapter="${chapter.id}">
      <span>${chapter.number}</span><div><small>核心问题</small><h3>${chapter.title}</h3><p>${chapter.question}</p></div><b>${state.selectedChapterId === chapter.id ? '−' : '+'}</b>
    </button>
    ${state.selectedChapterId === chapter.id ? `<div class="chapter-map__content">
      <div class="module-rail" aria-label="章内模块">${chapter.modules.map((module) => `<div><i></i><b>${module.title}</b><span>${module.cue}</span></div>`).join('')}</div>
      <div class="section-grid">${sections.map((section) => {
        const nodes = chapterNodes.filter((node) => node.sectionId === section.id);
        return `<section class="map-section" data-map-section>
          <header><span>${section.id.replace(/c\d+s/, '§')}</span><h4>${section.title}</h4></header>
          <div class="node-flow">${nodes.map((node, index) => {
            const hidden = state.mapMode === 'skeleton' && index > 0;
            const filtered = state.mapMode === 'weak' && !weakIds.has(node.id);
            return `<div class="concept-node ${hidden ? 'is-skeleton' : ''} ${filtered ? 'is-muted' : ''}" title="${esc(node.summary)}"><small>${node.kind}</small><b>${hidden ? '？' : esc(node.label)}</b>${hidden ? '<span>主动回忆这个节点</span>' : `<span>${esc(node.memoryCue)}</span>`}</div>${index < nodes.length - 1 ? `<div class="relation"><i></i><span>${frameworkEdges.find((edge) => edge.from === node.id)?.relation || '支持'}</span></div>` : ''}`;
          }).join('')}</div>
        </section>`;
      }).join('')}</div>
    </div>` : ''}
  </article>`;
}

function mapView(state) {
  return `<section class="page map-page">
    <div class="page-head"><div><div class="eyebrow"><span></span> KNOWLEDGE ATLAS</div><h1>全书知识地图</h1><p>从全书主线进入章内模块，再下钻到每节课的概念节点与关系。</p></div>
      <div class="segmented" aria-label="地图显示模式">${[['complete', '完整图'], ['skeleton', '骨架图'], ['weak', '薄弱点']].map(([mode, label]) => `<button data-action="map-mode" data-mode="${mode}" class="${state.mapMode === mode ? 'is-active' : ''}">${label}</button>`).join('')}</div>
    </div>
    <div class="layer-legend"><span><i>1</i><b>全书主线</b>六个核心问题</span><em>→</em><span><i>2</i><b>章内模块</b>三块认知结构</span><em>→</em><span><i>3</i><b>概念节点</b>关系与边界</span></div>
    <div class="map-stack">${frameworkChapters.map((chapter) => mapChapter(chapter, state)).join('')}</div>
    <div hidden>${frameworkSections.filter((section) => section.chapterId !== state.selectedChapterId).map(() => '<i data-map-section></i>').join('')}</div>
  </section>`;
}

function taskProgress(state) {
  const index = Math.max(0, state.dailyTasks.findIndex((task) => task.id === state.activeTask?.id));
  return `<div class="task-progress"><span>今日建构</span><div><i style="--width:${((index + (state.result ? 1 : 0)) / Math.max(1, state.dailyTasks.length)) * 100}%"></i></div><b>${Math.min(index + 1, state.dailyTasks.length)} / ${state.dailyTasks.length}</b></div>`;
}

function classifyTask(task, state) {
  return `<div class="classify-workspace">
    <div class="concept-tray"><small>待归类概念</small>${task.itemIds.map((id) => { const node = getNode(id); return `<article><span>${node.kind}</span><h3>${node.label}</h3><p>${node.memoryCue}</p><div class="module-options">${task.options.map((option) => `<button data-action="answer-classify" data-node="${id}" data-value="${option.id}" class="${state.response[id] === option.id ? 'is-selected' : ''}">${option.label}</button>`).join('')}</div></article>`; }).join('')}</div>
  </div>`;
}

function connectTask(task, state) {
  const from = getNode(task.nodeIds[0]);
  const to = getNode(task.nodeIds[1]);
  return `<div class="connect-workspace">
    <div class="connect-node"><small>${from.kind}</small><b>${from.label}</b><span>${from.memoryCue}</span></div>
    <div class="relation-picker"><span>它们是什么关系？</span><div>${task.relationOptions.map((relation) => `<button data-action="answer-connect" data-value="${relation}" class="${state.response.relation === relation ? 'is-selected' : ''}">${relation}</button>`).join('')}</div><i>→</i></div>
    <div class="connect-node"><small>${to.kind}</small><b>${to.label}</b><span>${to.memoryCue}</span></div>
  </div>`;
}

function blankTask(task, state) {
  return `<div class="blank-workspace"><div class="blank-path">${task.blankIds.map((blankId, index) => `<label><small>支点 ${index + 1}</small><select data-action="answer-blank" data-blank="${blankId}"><option value="">选择缺失节点</option>${task.choices.map((choice) => `<option value="${choice.id}" ${state.response[blankId] === choice.id ? 'selected' : ''}>${choice.label}</option>`).join('')}</select></label>${index < task.blankIds.length - 1 ? '<span>支持下一层 ↓</span>' : ''}`).join('')}</div><p class="task-tip">别急着试选：先在脑中说出这三个节点怎样连成一条解释链。</p></div>`;
}

function retellTask(task, state) {
  const selected = new Set(Array.isArray(state.response) ? state.response : []);
  return `<div class="retell-workspace"><div class="retell-prompt"><span class="record-dot"></span><small>60 SECOND RETELL</small><h3>${task.prompt}</h3><p>先关掉笔记讲一遍，再按真实情况勾选你讲到的结构点。勾选不是答案，是诚实的自我监测。</p><div class="retell-timer">01:00</div></div><div class="coverage-list"><small>复述覆盖点</small>${task.coverage.map((item) => `<label><input type="checkbox" data-action="answer-retell" data-node="${item.nodeId}" ${selected.has(item.nodeId) ? 'checked' : ''}><span></span><b>${item.label}</b></label>`).join('')}</div></div>`;
}

function feedback(task, result) {
  const connection = task.type === 'connect' ? `${getNode(task.answer.from).label} <b>${task.answer.relation}</b> ${getNode(task.answer.to).label}` : '';
  return `<aside class="feedback ${result.passed ? 'is-pass' : 'is-rebuild'}">
    <div class="feedback__score"><span>${result.passed ? '✓' : '↻'}</span><div><small>${result.passed ? '框架已形成' : '建议立刻重建'}</small><strong>${result.accuracy}%</strong></div></div>
    <div class="feedback__copy"><h3>${result.passed ? '这部分已经连起来了' : '还差一条关键连接'}</h3><p>${result.passed ? '很好。不是“看懂”，而是你已经主动把结构搭了出来。系统会在合适的时间让你再次重建。' : '错误不是扣分，它标出了下一次最值得加固的位置。先看清关系，再用自己的话说一遍。'}</p>${connection ? `<div class="correct-link"><small>查看这条关系 · 正确框架</small>${connection}</div>` : ''}</div>
  </aside>`;
}

function buildView(state) {
  const task = state.activeTask || state.dailyTasks[0] || buildTasks[0];
  const chapter = getChapter(task.chapterId);
  const renderers = { classify: classifyTask, connect: connectTask, blank: blankTask, retell: retellTask };
  return `<section class="page build-page" style="--chapter:${chapter.color}">
    ${taskProgress({ ...state, activeTask: task })}
    <div class="build-head"><div><span>${chapter.number} · ${chapter.title}</span><h1>${task.title}</h1><p>${task.prompt}</p></div><button class="button button--ghost button--small" data-action="go" data-view="map">查看本章骨架</button></div>
    <div class="task-stage">${renderers[task.type](task, state)}</div>
    ${state.result ? feedback(task, state.result) : ''}
    <div class="task-actions"><button class="button button--ghost" data-action="skip-task">稍后再做</button>${state.result ? '<button class="button button--primary" data-action="next-task"><span>下一项</span><b>→</b></button>' : '<button class="button button--primary" data-action="submit-task"><span>提交我的框架</span><b>→</b></button>'}</div>
  </section>`;
}

function mineView(state) {
  const stats = frameworkStats(frameworkChapters, frameworkNodes, buildTasks, state.progress);
  const weakNodes = frameworkNodes.filter((node) => (state.progress.weakNodes[node.id] || 0) > 0).sort((a, b) => state.progress.weakNodes[b.id] - state.progress.weakNodes[a.id]);
  return `<section class="page mine-page">
    <div class="page-head"><div><div class="eyebrow"><span></span> MY KNOWLEDGE SYSTEM</div><h1>我的框架</h1><p>这里记录的不是“看过多少”，而是你能独立搭回多少。</p></div><button class="button button--primary" data-action="start-daily"><span>继续今日建构</span><b>→</b></button></div>
    <div class="dashboard-grid">
      <article class="mastery-card">${progressRing(stats.overallMastery)}<div><small>全书框架稳定度</small><h2>${stats.completedTasks} / ${stats.totalTasks} 项建构通过</h2><p>完成归类、连接、空图与复述后，章节才会被点亮。</p></div></article>
      <article class="metric-card"><span>RETELL</span><strong>${stats.retellCount}</strong><p>次完整复述</p></article>
      <article class="metric-card metric-card--alert"><span>REBUILD</span><strong>${stats.weakNodeCount}</strong><p>个节点待加固</p></article>
    </div>
    <div class="mine-columns"><section class="chapter-mastery"><header><div><small>CHAPTER STABILITY</small><h2>六章稳定度</h2></div><span>通过四类建构 = 100%</span></header>${stats.chapters.map((chapter, index) => `<button data-action="start-chapter" data-chapter="${chapter.id}" style="--chapter:${frameworkChapters[index].color}"><span>${frameworkChapters[index].number}</span><b>${chapter.title}</b><div><i style="--width:${chapter.mastery}%"></i></div><em>${chapter.mastery}%</em></button>`).join('')}</section>
      <section class="weak-list"><header><div><small>WEAK LINKS</small><h2>待加固节点</h2></div><button data-action="open-weak-map">在地图中看</button></header>${weakNodes.length ? weakNodes.slice(0, 6).map((node) => `<article><i style="--chapter:${getChapter(node.chapterId).color}"></i><div><small>${node.sectionTitle}</small><b>${node.label}</b><span>${node.memoryCue}</span></div><em>×${state.progress.weakNodes[node.id]}</em></article>`).join('') : '<div class="empty-state"><span>◎</span><b>还没有薄弱记录</b><p>完成一次搭建后，这里会把最需要重建的关系挑出来。</p></div>'}</section></div>
    <section class="data-card"><div><small>LEARNING LOOP</small><h2>框架和记忆，缺一不可</h2><p>框架搭建器负责“梳理与建立”，记忆检查负责“提取与巩固”。建议先搭一章，再进入记忆检查。</p></div><a class="button button--coral" href="../compulsory-one-memory/">进入记忆检查 <b>↗</b></a><div class="data-actions"><button data-action="export-progress">导出进度</button><label>导入进度<input type="file" data-action="import-progress" accept="application/json"></label><button data-action="reset-progress">重置</button></div></section>
  </section>`;
}

export function renderFrameworkApp(state) {
  const pages = { learn: renderLearnView, 'lesson-framework': renderLessonFrameworkView, overview, map: mapView, build: buildView, practice: renderPracticeView, mine: mineView };
  const render = pages[state.view] || renderLearnView;
  return shell(state, render(state));
}
