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

function taskContext(doing, relation, result) {
  return `<aside class="framework-task-context"><div><small>我现在在做什么</small><b>${esc(doing)}</b></div><div><small>和前面知识的关系</small><b>${esc(relation)}</b></div><div><small>完成后得到什么</small><b>${esc(result)}</b></div></aside>`;
}

function miniMap(framework, activeModuleId) {
  return `<aside class="bridge-mini-map"><small>你正在搭这张图</small><div>${framework.modules.map((module) => `<span class="${activeModuleId === module.id ? 'is-active' : ''}"><i>${module.number}</i><b>${esc(module.title)}</b></span>`).join('<em>→</em>')}<em>→</em><strong>${esc(framework.coreQuestion)}</strong></div></aside>`;
}

function renderBridgeClassify(state, framework) {
  const index = Math.min(state.lessonFrameworkIndex || 0, framework.classifyItems.length - 1);
  const item = framework.classifyItems[index];
  const selectedModuleId = state.lessonFrameworkResponse?.moduleId;
  const result = state.lessonFrameworkResult;
  const correctModule = framework.modules.find((module) => module.id === item.moduleId);
  return `<section class="page lesson-framework-page" style="--chapter:#b8f45d">
    ${bridgeHead(framework, 'LESSON FRAMEWORK · STEP 2', '把知识放回它的位置', '框架的第一个作用，是让你知道每条知识应放在哪个模块中。')}
    ${bridgeSteps(2)}
    ${taskContext('为一个知识点选择所属模块', '它来自你刚才背过的 12 个知识点', '一张不会把知识放错层的框架')}
    ${miniMap(framework, selectedModuleId || item.moduleId)}
    <div class="framework-task-progress"><span>知识归位</span><i><b style="--width:${((index + (result ? 1 : 0)) / framework.classifyItems.length) * 100}%"></b></i><strong>${index + 1} / ${framework.classifyItems.length}</strong></div>
    <section class="framework-classify">
      <article class="framework-source-card"><small>待归位的知识支点</small><span>${String(index + 1).padStart(2, '0')}</span><h2>${esc(item.label)}</h2><p>${esc(item.memoryCue)}</p><em>${item.tags.map((tag) => `# ${esc(tag)}`).join(' · ')}</em></article>
      <div class="framework-choice-arrow"><span>它在支撑哪个模块？</span><i>→</i></div>
      <div class="framework-module-choices">${framework.modules.map((module) => `<button data-framework-module-choice data-action="choose-framework-module" data-value="${module.id}" class="${selectedModuleId === module.id ? 'is-selected' : ''} ${result && module.id === item.moduleId ? 'is-correct' : ''}"><span>${module.number}</span><small>${esc(module.role)}</small><b>${esc(module.title)}</b><p>${esc(module.shortConclusion)}</p></button>`).join('')}</div>
    </section>
    ${result ? `<aside class="framework-explanation ${result.passed ? 'is-pass' : 'is-rebuild'}"><span>${result.passed ? '✓' : '↑'}</span><div><small>${result.passed ? '归位正确' : '再看一次框架位置'}</small><h3>${esc(item.label)} → ${esc(correctModule.title)}</h3><p>${esc(item.support)}</p><b>这就是“知识”和“框架节点”之间的关系。</b></div></aside>` : ''}
    <div class="bridge-actions"><button class="button button--ghost" data-action="back-to-lesson-complete">回看完整知识</button>${result ? '<button class="button button--primary" data-action="next-framework-classify"><span>下一个支点</span><b>→</b></button>' : '<button class="button button--primary" data-action="submit-framework-classify"><span>确认这个位置</span><b>↓</b></button>'}</div>
  </section>`;
}

function renderBridgeConnect(state, framework) {
  const response = state.lessonFrameworkResponse?.transitions || {};
  const result = state.lessonFrameworkResult;
  return `<section class="page lesson-framework-page" style="--chapter:#b8f45d">
    ${bridgeHead(framework, 'LESSON FRAMEWORK · STEP 3', '不只知道放哪里，还要知道为什么这样连', '三个模块不是并排目录：它们分别提供理论、证据和层次，一起回答本节问题。')}
    ${bridgeSteps(3)}
    ${taskContext('判断每个模块在整课中的逻辑作用', '你已经把 12 个支点归到了 3 个模块', '一条能直接用于复述的整课主线')}
    ${miniMap(framework)}
    <section class="framework-connect"><header><small>RELATION, NOT DECORATION</small><h2>模块在整课中承担什么作用？</h2><p>将三条逻辑作用分别放到正确模块上。</p><div class="framework-role-legend"><span>理论基础</span><i>→</i><span>事实证据</span><i>→</i><span>层次展开</span></div></header>
      <div class="framework-transition-list">${framework.transitions.map((transition, index) => `<article><div><span>${String(index + 1).padStart(2, '0')}</span><p>${esc(transition.label)}</p></div><section>${framework.modules.map((module) => `<button data-framework-transition-choice data-action="choose-framework-transition" data-transition="${transition.id}" data-value="${module.id}" class="${response[transition.id] === module.id ? 'is-selected' : ''} ${result && transition.moduleId === module.id ? 'is-correct' : ''}">${esc(module.title)}</button>`).join('')}</section></article>`).join('')}</div>
    </section>
    ${result ? `<aside class="framework-explanation ${result.passed ? 'is-pass' : 'is-rebuild'}"><span>${result.passed ? '✓' : '↑'}</span><div><small>${result.passed ? '主线已连通' : '主线还有错位'}</small><h3>理论基础 → 事实证据 → 层次展开 → 核心结论</h3><p>${framework.transitions.map((transition) => esc(transition.label)).join('；')} 。</p></div></aside>` : ''}
    <div class="bridge-actions"><button class="button button--ghost" data-action="start-framework-classify">重新归位</button>${result?.passed ? '<button class="button button--primary" data-action="start-framework-retell"><span>按这条主线复述</span><b>→</b></button>' : result ? '<button class="button button--primary" data-action="retry-framework-connect"><span>重新连接主线</span><b>↻</b></button>' : '<button class="button button--primary" data-action="submit-framework-connect"><span>确认主线关系</span><b>↓</b></button>'}</div>
  </section>`;
}

function renderBridgeRetell(state, framework) {
  return `<section class="page lesson-framework-page" style="--chapter:#b8f45d">
    ${bridgeHead(framework, 'LESSON FRAMEWORK · STEP 4A', '用框架讲清整节课', '现在撤掉完整解释，只留模块结论和知识关键词。你要把被压缩的知识重新展开。')}
    ${bridgeSteps(4)}
    ${taskContext('沿三个模块完成一次整课复述', '关键词就是前面 12 个知识点的提取线索', '一条能离开讲义独立讲出的框架')}
    <section class="framework-retell"><header><small>FRAMEWORK → KNOWLEDGE</small><h2>${esc(framework.coreQuestion)}</h2><p>说法：每个模块先说结论，再用四个支点展开，最后说它与核心问题的关系。</p></header><div>${framework.modules.map((module) => `<article data-framework-retell-module><header><span>${module.number}</span><small>${esc(module.role)}</small><h3>${esc(module.title)}</h3><p>${esc(module.shortConclusion)}</p></header><div>${module.points.map((point, index) => `<p data-framework-retell-point><i>${module.number}.${index + 1}</i><b>${esc(point.label)}</b><span>${esc(point.memoryCue)}</span></p>`).join('')}</div></article>`).join('<div class="retell-transition">↓ 下一模块继续回答核心问题</div>')}</div></section>
    <div class="bridge-actions"><button class="button button--ghost" data-action="start-framework-connect">回看主线</button><button class="button button--primary" data-action="finish-framework-retell"><span>我已能按框架讲出</span><b>→</b></button></div>
  </section>`;
}

function renderBridgeLocate(state, framework) {
  const index = Math.min(state.lessonFrameworkIndex || 0, framework.locateScenarios.length - 1);
  const scenario = framework.locateScenarios[index];
  const response = state.lessonFrameworkResponse || { moduleId: null, pointIds: [] };
  const selectedPoints = new Set(response.pointIds || []);
  const result = state.lessonFrameworkResult;
  const correctModule = framework.modules.find((module) => module.id === scenario.moduleId);
  const allPoints = framework.modules.flatMap((module) => module.points);
  const correctPoints = scenario.pointIds.map((pointId) => allPoints.find((point) => point.id === pointId));
  return `<section class="page lesson-framework-page" style="--chapter:#b8f45d">
    ${bridgeHead(framework, 'LESSON FRAMEWORK · STEP 4B', '看见题目，先在框架中找位置', '做题不是在整本书里乱搜答案。先识别题干线索属于哪个模块，再调用具体知识。')}
    ${bridgeSteps(4)}
    ${taskContext('用题干线索定位模块和知识支点', '框架是知识的索引，不是另一张需要死记的图', '一条“线索 → 模块 → 知识”的做题路径')}
    <div class="framework-task-progress"><span>题目定位</span><i><b style="--width:${((index + (result ? 1 : 0)) / framework.locateScenarios.length) * 100}%"></b></i><strong>${index + 1} / ${framework.locateScenarios.length}</strong></div>
    <section class="framework-locate"><article class="locate-stem"><small>EXAM SCENARIO</small><span>${String(index + 1).padStart(2, '0')}</span><h2>${esc(scenario.stem)}</h2><p>先选模块，再选两个最直接的知识支点。</p></article>
      <div class="locate-decisions"><section><small>1 · 先定位模块</small><div>${framework.modules.map((module) => `<button data-locate-module-choice data-action="choose-locate-module" data-value="${module.id}" class="${response.moduleId === module.id ? 'is-selected' : ''} ${result && module.id === scenario.moduleId ? 'is-correct' : ''}"><span>${module.number}</span><b>${esc(module.title)}</b><small>${esc(module.role)}</small></button>`).join('')}</div></section>
      <section><small>2 · 再调用知识支点</small><div class="locate-point-grid">${framework.modules.map((module) => module.points.map((point) => `<button data-locate-point-choice data-action="toggle-locate-point" data-point="${point.id}" class="${selectedPoints.has(point.id) ? 'is-selected' : ''} ${result && scenario.pointIds.includes(point.id) ? 'is-correct' : ''}"><small>${module.number}</small><b>${esc(point.label)}</b></button>`).join('')).join('')}</div></section></div>
    </section>
    ${result ? `<aside class="framework-explanation ${result.passed ? 'is-pass' : 'is-rebuild'}"><span>${result.passed ? '✓' : '↑'}</span><div><small>题干线索 → 框架位置</small><h3>${esc(scenario.cue)} → ${esc(correctModule.title)}</h3><p>需要调用：${correctPoints.map((point) => esc(point.label)).join(' + ')}。</p><b>${result.passed ? '你已经能用框架找知识。' : '先看题干名词属于哪个模块，再缩小到具体支点。'}</b></div></aside>` : ''}
    <div class="bridge-actions"><button class="button button--ghost" data-action="start-framework-retell">回到框架复述</button>${result ? '<button class="button button--primary" data-action="next-framework-locate"><span>下一个情境</span><b>→</b></button>' : '<button class="button button--primary" data-action="submit-framework-locate"><span>确认定位</span><b>↓</b></button>'}</div>
  </section>`;
}

function renderBridgeComplete(state, framework) {
  return `<section class="page lesson-framework-page" style="--chapter:#b8f45d">
    ${bridgeHead(framework, 'LESSON FRAMEWORK · COMPLETE', '本节框架已经成形', '你已经知道知识放在哪里、模块为什么这样连，以及题目如何回到框架中找知识。')}
    ${bridgeSteps(4)}
    <aside class="bridge-complete-note"><span>✓</span><div><small>KNOWLEDGE ↔ FRAMEWORK</small><h2>框架是知识的索引，知识是框架的内容</h2><p>复述时，从框架展开知识；做题时，从题干回到框架定位知识。</p></div></aside>
    ${bridgeMap(framework, framework.modules[0].id, { compact: true })}
    <div class="bridge-actions bridge-actions--complete"><button class="button button--ghost" data-action="back-to-lesson-complete">回看本节知识</button><button class="button button--primary" data-action="start-chapter-framework"><span>继续搭建第一章框架</span><b>→</b></button><a class="button button--ghost" href="../compulsory-one-memory/">进入记忆检查 ↗</a></div>
  </section>`;
}

export function renderLessonFrameworkView(state) {
  const framework = state.lessonFramework || getLessonFramework(state.selectedSectionId);
  if (!framework) return '<section class="page"><p>这一节还没有详细框架。</p></section>';
  const renderers = {
    overview: renderBridgeOverview,
    classify: renderBridgeClassify,
    connect: renderBridgeConnect,
    retell: renderBridgeRetell,
    locate: renderBridgeLocate,
    complete: renderBridgeComplete,
  };
  return (renderers[state.lessonFrameworkPhase] || renderBridgeOverview)(state, framework);
}

export { bridgeMap, bridgeSteps };
