import { getLessonFramework } from './lesson-framework-model.js';

const esc = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

function bridgeSteps(active = 1) {
  const steps = [
    ['01', '看见框架', '知道知识怎样被压缩'],
    ['02', '知识归位', '把支点放回所属模块'],
    ['03', '主线连接', '说清三个模块的逻辑'],
    ['04', '复述与定位', '用框架讲课并找题'],
  ];
  return `<ol class="bridge-steps">${steps.map(([number, title, note], index) => `
    <li class="${index + 1 === active ? 'is-active' : ''} ${index + 1 < active ? 'is-done' : ''}"><span>${number}</span><div><b>${title}</b><small>${note}</small></div></li>
  `).join('')}</ol>`;
}

function bridgeHead(framework, label, title, copy) {
  return `<header class="bridge-head">
    <button data-action="back-to-lesson-complete">← 回到本节</button>
    <div><small>${esc(label)}</small><h1>${esc(title)}</h1><p>${esc(copy)}</p></div>
    <aside><small>本节核心问题</small><b>${esc(framework.coreQuestion)}</b></aside>
  </header>`;
}

function findFocus(framework, focusId) {
  const point = framework.modules.flatMap((module) => module.points).find((item) => item.id === focusId);
  if (point) return { type: 'point', point, module: framework.modules.find((item) => item.id === point.moduleId) };
  const module = framework.modules.find((item) => item.id === focusId) || framework.modules[0];
  return { type: 'module', module };
}

function focusPanel(framework, focusId) {
  const focus = findFocus(framework, focusId);
  if (focus.type === 'point') {
    return `<aside class="bridge-focus bridge-focus--point">
      <div><small>这个知识点放在哪里？</small><h3>${esc(focus.point.label)}</h3><p>${esc(focus.point.summary)}</p></div>
      <section><small>所属模块</small><b>${esc(focus.module.title)} · ${esc(focus.module.role)}</b><p>${esc(focus.point.support)}</p></section>
      <section class="bridge-focus__trap"><small>易错边界</small><p>${esc(focus.point.trap)}</p></section>
    </aside>`;
  }
  return `<aside class="bridge-focus bridge-focus--module">
    <div><small>模块在整课中的作用</small><h3>${esc(focus.module.role)} · ${esc(focus.module.title)}</h3><p>${esc(focus.module.conclusion)}</p></div>
    <section><small>它压缩了哪些知识？</small><p>${focus.module.points.map((point) => esc(point.label)).join(' · ')}</p></section>
    <section><small>做题时怎么找它？</small><p>${esc(focus.module.examCue)}</p></section>
  </aside>`;
}

function bridgeMap(framework, focusId, { compact = false } = {}) {
  const focus = findFocus(framework, focusId);
  const focusModuleId = focus.module.id;
  return `<div class="framework-bridge ${compact ? 'is-compact' : ''}">
    <section class="bridge-source"><header><small>INPUT</small><h2>12 个知识支点</h2><p>学习页的原始知识</p></header><div>
      ${framework.modules.map((module) => `<section class="bridge-source-group ${focusModuleId === module.id ? 'is-focused' : ''}"><small>${esc(module.number)} · ${esc(module.title)}</small>${module.points.map((point) => `<button data-bridge-point data-action="focus-framework-point" data-point="${point.id}" class="${focus.type === 'point' && focus.point.id === point.id ? 'is-focused' : ''}"><b>${esc(point.label)}</b><span>${esc(point.memoryCue)}</span></button>`).join('')}</section>`).join('')}
    </div></section>
    <div class="bridge-transition"><span>归类与提炼</span><i>→</i></div>
    <section class="bridge-modules"><header><small>STRUCTURE</small><h2>3 个模块节点</h2><p>每组知识共同回答一个小问题</p></header><div>
      ${framework.modules.map((module) => `<button data-bridge-module data-action="focus-framework-module" data-module="${module.id}" class="bridge-module ${focusModuleId === module.id ? 'is-focused' : ''}"><span>${esc(module.number)}</span><small>${esc(module.role)}</small><h3>${esc(module.title)}</h3><p>${esc(module.shortConclusion)}</p><em>4 个知识支点 ↗</em></button>`).join('')}
    </div></section>
    <div class="bridge-transition"><span>综合回答</span><i>→</i></div>
    <section class="bridge-conclusion"><small>ONE CORE ANSWER</small><h2>${esc(framework.coreQuestion)}</h2><p>${esc(framework.finalConclusion)}</p><ol>${framework.modules.map((module) => `<li><span>${esc(module.number)}</span><b>${esc(module.shortConclusion)}</b></li>`).join('')}</ol></section>
  </div>`;
}

function renderBridgeOverview(state, framework) {
  const focusId = state.lessonFrameworkFocus || framework.modules[0].id;
  return `<section class="page lesson-framework-page" style="--chapter:#b8f45d">
    ${bridgeHead(framework, 'LESSON FRAMEWORK · STEP 1', '先看见知识怎样变成框架', '你不是在学一套新内容，而是把刚才的知识压缩成能复述、能找题的结构。')}
    ${bridgeSteps(1)}
    <aside class="bridge-explainer"><span>12</span><div><b>框架不是新知识</b><p>它是对刚才 12 个知识点的压缩：先归成 3 个模块，再共同回答 1 个核心问题。点击任一模块或知识点，看它们如何对应。</p></div><strong>3 → 1</strong></aside>
    ${bridgeMap(framework, focusId)}
    ${focusPanel(framework, focusId)}
    <div class="bridge-actions"><button class="button button--ghost" data-action="back-to-lesson-complete">再看一遍知识</button><button class="button button--primary" data-action="start-framework-classify"><span>开始知识归位</span><b>→</b></button></div>
  </section>`;
}

export function renderLessonFrameworkView(state) {
  const framework = state.lessonFramework || getLessonFramework(state.selectedSectionId);
  if (!framework) return '<section class="page"><p>这一节还没有详细框架。</p></section>';
  return renderBridgeOverview(state, framework);
}

export { bridgeMap, bridgeSteps };
