import { getLesson, lessonCatalog } from './lesson-model.js';
import { renderLessonMenu } from './lesson-menu-view.js';

const esc = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

function learningPath(active = 1) {
  const steps = [
    ['01', '知识梳理', '先看完整解释'],
    ['02', '分段背诵', '逐点遮盖回忆'],
    ['03', '做题应用', '先答题再看反馈'],
    ['04', '记忆巩固', '按间隔再次提取'],
  ];

  return `<ol class="learning-path">${steps.map(([number, title, note], index) => `
    <li class="${index + 1 === active ? 'is-active' : ''} ${index + 1 < active ? 'is-done' : ''}">
      <span>${number}</span><div><b>${title}</b><small>${note}</small></div>
    </li>`).join('')}</ol>`;
}

function renderCatalog() {
  const catalog = lessonCatalog();
  const first = catalog[0].lessons[0];

  return `<section class="page learn-page learn-catalog-page">
    <div class="learn-hero">
      <div class="learn-hero__copy">
        <div class="eyebrow"><span></span> STUDY FIRST · TEST LATER</div>
        <p class="learn-kicker">必修一 · 分子与细胞</p>
        <h1>先看懂知识，<br><em>再把它背进脑子里。</em></h1>
        <p>每节课先展示完整知识梳理和逻辑关系；背熟以后，再用真实题目调用知识并按反馈回看。</p>
        <button class="button button--primary" data-action="open-lesson" data-section="${first.id}"><span>开始学习第一节</span><b>→</b></button>
      </div>
      <aside class="learn-hero__manifesto">
        <span>LEARNING ORDER</span><strong>看懂</strong><i>→</i><strong>背出</strong><i>→</i><strong>做题</strong><i>→</i><strong>回看</strong>
        <p>检查永远放在知识输入之后。</p>
      </aside>
    </div>
    ${learningPath(1)}
    <div class="section-heading lesson-catalog__heading"><div><span>19 LESSONS</span><h2>按课本顺序建立知识</h2></div><p>六章十九节，每节只处理一条清晰主线。选一节开始，先学再背。</p></div>
    <div class="lesson-catalog">
      ${catalog.map((chapter) => `<section class="lesson-chapter" style="--chapter:${chapter.color}">
        <header><span>${chapter.number}</span><div><small>${chapter.question}</small><h3>${chapter.title}</h3></div></header>
        <div>${chapter.lessons.map((lesson, index) => `<button class="lesson-card" data-lesson-card data-action="open-lesson" data-section="${lesson.id}">
          <span>${String(index + 1).padStart(2, '0')}</span><div><small>第 ${index + 1} 节</small><b>${esc(lesson.title)}</b></div><em>学习 →</em>
        </button>`).join('')}</div>
      </section>`).join('')}
    </div>
  </section>`;
}

function lessonHeader(lesson, label) {
  return `<header class="lesson-reader__head">
    <button data-action="back-to-lessons">← 全部课程</button>
    <div class="lesson-breadcrumb"><span>${lesson.chapter.number}</span><b>${esc(lesson.chapter.title)}</b><i>·</i><em>${esc(lesson.section.title)}</em></div>
    <small>${label}</small>
    ${lesson.detail ? '<button class="lesson-menu-trigger" data-action="open-lesson-menu">选择学习内容</button>' : ''}
  </header>`;
}

function detailedModuleVisual(detail, module) {
  if (module.id === 'cell-theory') {
    return `<div class="science-timeline" aria-label="细胞学说建立时间线">
      <header><small>FROM OBSERVATION TO THEORY</small><h3>一条理论，不是一天建立的</h3></header>
      <div>${detail.timeline.map((item, index) => `<article>
        <span>${String(index + 1).padStart(2, '0')}</span><small>${esc(item.period)}</small><h4>${esc(item.people)}</h4><p>${esc(item.discovery)}</p><b>${esc(item.role)}</b>
      </article>`).join('')}</div>
    </div>`;
  }

  if (module.id === 'cell-dependence') {
    return `<div class="life-evidence" aria-label="生命活动离不开细胞的证据链">
      <header><small>THREE KINDS OF EVIDENCE</small><h3>三类对象，指向同一个结论</h3></header>
      <div>${detail.lifeEvidence.map((item) => `<article><span>${esc(item.subject)}</span><h4>${esc(item.example)}</h4><p>${esc(item.fact)}</p><b>所以：${esc(item.conclusion)}</b></article>`).join('')}</div>
    </div>`;
  }

  return `<div class="level-comparison" aria-label="不同生物的生命系统层次比较">
    <header><small>COMPARE THE LEVELS</small><h3>同一套层次，不同生物并不全部拥有</h3></header>
    <div class="level-comparison__table">
      <div class="level-comparison__row level-comparison__row--head"><span>实例</span><span>生物类型</span><span>具有的结构层次</span><span>关键区别</span></div>
      ${detail.levelComparison.map((item) => `<div class="level-comparison__row"><b>${esc(item.organism)}</b><span>${esc(item.kind)}</span><p>${item.levels.map((level) => `<i>${esc(level)}</i>`).join('<em>→</em>')}</p><strong>${esc(item.note)}</strong></div>`).join('')}
    </div>
  </div>`;
}

function renderDetailedStudy(state, lesson) {
  const detail = lesson.detail;
  return `<section class="page lesson-reader detailed-lesson" style="--chapter:${lesson.chapter.color}">
    ${lessonHeader(lesson, 'DEEP LESSON · 12 POINTS')}
    <section class="lesson-thesis">
      <div class="lesson-thesis__lead"><small>第一章 · 第一节</small><h1>${esc(detail.title)}</h1><p>${esc(detail.coreQuestion)}</p></div>
      <div class="lesson-thesis__goals"><span>本节只解决三个问题</span><ol>${detail.objectives.map((goal, index) => `<li><b>${String(index + 1).padStart(2, '0')}</b><p>${esc(goal)}</p></li>`).join('')}</ol></div>
      <div class="lesson-reasoning"><small>整课推理链</small>${detail.reasoning.map((step, index) => `<span>${esc(step)}</span>${index < detail.reasoning.length - 1 ? '<i>→</i>' : ''}`).join('')}</div>
    </section>
    <div class="study-rule"><b>先看主线，再逐点读懂；每个模块最后都有一段可以直接背诵的标准表述。</b><span>3 个模块 · 12 个知识点</span></div>
    <div class="deep-modules">
      ${detail.modules.map((module) => `<section class="deep-module" data-deep-module id="module-${module.id}">
        <header class="deep-module__head"><span>${module.number}</span><div><small>核心问题</small><h2>${esc(module.title)}</h2><p>${esc(module.question)}</p></div></header>
        <aside class="module-conclusion"><small>先记住结论</small><b>${esc(module.conclusion)}</b></aside>
        <div class="deep-point-grid">${module.points.map((point, index) => `<article class="deep-point" data-deep-point>
          <div class="deep-point__top"><span>${module.number}.${index + 1}</span><small>${point.tags.map((tag) => esc(tag)).join(' · ')}</small></div>
          <h3>${esc(point.label)}</h3><div class="deep-question">${esc(point.prompt)}</div><p>${esc(point.summary)}</p>
          <div class="memory-anchor"><small>记忆抓手</small><b>${esc(point.memoryCue)}</b></div>
          <aside><small>易错边界</small><span>${esc(point.trap)}</span></aside>
        </article>`).join('')}</div>
        ${detailedModuleVisual(detail, module)}
        <div class="module-bottom">
          <article class="recitation-script"><small>STANDARD RECITATION · 标准背诵稿</small><p>${esc(module.recitation)}</p></article>
          <aside class="trap-list"><small>本模块三个必防错误</small><ul>${module.traps.map((trap) => `<li data-module-trap>${esc(trap)}</li>`).join('')}</ul></aside>
        </div>
      </section>`).join('')}
    </div>
    <section class="lesson-checklist"><div><small>12-POINT CHECKLIST</small><h2>学完这一节，你应该能说出这十二点</h2></div><ol>${lesson.studyItems.map((item, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span><b>${esc(item.label)}</b><small>${esc(item.moduleTitle)}</small></li>`).join('')}</ol></section>
    <div class="lesson-actions"><button class="button button--ghost" data-action="back-to-lessons">换一节课</button><button class="button button--primary" data-action="start-recite"><span>开始背诵12个知识点</span><b>→</b></button></div>
  </section>`;
}

function renderStudy(state, lesson) {
  const relationByFrom = new Map(lesson.relations.map((relation) => [relation.from, relation]));

  return `<section class="page lesson-reader" style="--chapter:${lesson.chapter.color}">
    ${lessonHeader(lesson, 'KNOWLEDGE ORGANIZATION')}
    <div class="lesson-intro">
      <div><span>本节核心问题</span><h1>${esc(lesson.section.title)}</h1><p>${esc(lesson.chapter.question)}</p></div>
      <aside><small>所在模块</small><b>${esc(lesson.module.title)}</b><span>${esc(lesson.module.cue)}</span></aside>
    </div>
    <div class="study-rule"><b>先看懂，再记住，最后不看资料讲出来。</b><span>现在只需要理解，不需要答题。</span></div>
    <div class="knowledge-chain">
      ${lesson.nodes.map((node, index) => {
        const relation = relationByFrom.get(node.id);
        return `<article class="knowledge-point" data-knowledge-point>
          <div class="knowledge-point__index"><span>${String(index + 1).padStart(2, '0')}</span><i>${esc(node.kind)}</i></div>
          <div class="knowledge-point__body"><h2>${esc(node.label)}</h2><p>${esc(node.summary)}</p>
            <div class="memory-anchor"><small>记忆锚点</small><b>${esc(node.memoryCue)}</b></div>
            <div class="knowledge-tags">${node.tags.map((tag) => `<span># ${esc(tag)}</span>`).join('')}</div>
          </div>
        </article>${relation ? `<div class="lesson-relation" data-lesson-relation><i></i><span>${esc(relation.relation)}</span><i></i></div>` : ''}`;
      }).join('')}
    </div>
    <aside class="lesson-summary"><span>ONE-LINE FRAMEWORK</span><p>${lesson.nodes.map((node) => esc(node.label)).join(' → ')}</p></aside>
    <div class="lesson-actions"><button class="button button--ghost" data-action="back-to-lessons">换一节课</button><button class="button button--primary" data-action="start-recite"><span>开始分段背诵</span><b>→</b></button></div>
  </section>`;
}

function renderRecite(state, lesson) {
  const items = lesson.studyItems;
  const item = items[Math.min(state.reciteIndex, items.length - 1)];
  const progress = ((state.reciteIndex + (state.answerRevealed ? 0.5 : 0)) / items.length) * 100;

  return `<section class="page lesson-reader lesson-recite" style="--chapter:${lesson.chapter.color}">
    ${lessonHeader(lesson, 'CHUNKED RECITATION')}
    ${learningPath(2)}
    <div class="recall-progress"><span>逐点背诵</span><div><i style="--width:${progress}%"></i></div><b>${state.reciteIndex + 1} / ${items.length}</b></div>
    <article class="recall-stage">
      <div class="recall-stage__number">${String(state.reciteIndex + 1).padStart(2, '0')}</div>
      <small>${esc(item.moduleTitle || item.kind)} · 先背，再揭晓核对</small>
      <span class="recall-topic">${esc(item.label)}</span><h1>${esc(item.prompt)}</h1>
      <div class="recall-cue"><span>提示只给一句</span><b>${esc(item.memoryCue)}</b></div>
      ${state.answerRevealed ? `<div class="recall-answer" data-recall-answer><small>核对准确表述</small><p>${esc(item.summary)}</p><div>${item.tags.map((tag) => `<span># ${esc(tag)}</span>`).join('')}</div>${item.trap ? `<aside class="recall-trap"><small>核对易错边界</small><p>${esc(item.trap)}</p></aside>` : ''}</div>` : '<div class="recall-cover"><span>？</span><p>先合上笔记，用自己的话说一遍。</p></div>'}
      <div class="recall-actions">
        ${state.answerRevealed ? `<button class="button button--ghost" data-action="mark-recall" data-mark="hard">还不熟，再见一次</button><button class="button button--primary" data-action="mark-recall" data-mark="known"><span>已经记住</span><b>→</b></button>` : '<button class="button button--primary" data-action="reveal-answer"><span>揭晓核对</span><b>↓</b></button>'}
      </div>
    </article>
  </section>`;
}

function renderRetell(state, lesson) {
  const outline = lesson.detail
    ? `<div class="retell-modules">${lesson.detail.modules.map((module, moduleIndex) => `<section data-retell-module><header><span>${module.number}</span><h3>${esc(module.title)}</h3><small>${esc(module.question)}</small></header><div>${module.points.map((point, pointIndex) => `<p data-retell-keyword><i>${moduleIndex + 1}.${pointIndex + 1}</i><b>${esc(point.label)}</b><span>${esc(point.memoryCue)}</span></p>`).join('')}</div></section>`).join('')}</div>`
    : `<div class="retell-chain">${lesson.nodes.map((node, index) => `<div><small>${String(index + 1).padStart(2, '0')}</small><b>${esc(node.label)}</b></div>${lesson.relations[index] ? `<span>${esc(lesson.relations[index].relation)} ↓</span>` : ''}`).join('')}</div>`;
  return `<section class="page lesson-reader" style="--chapter:${lesson.chapter.color}">
    ${lessonHeader(lesson, 'WHOLE LESSON RETELL')}
    ${learningPath(2)}
    <article class="lesson-retell">
      <span>60 SECOND RETELL</span><h1>整节串讲</h1><p>现在撤掉解释，只保留框架支点。沿着关系词，把本节知识完整讲一遍。</p>
      ${outline}
      <div class="retell-question"><small>最后回到核心问题</small><b>${esc(lesson.detail?.coreQuestion || lesson.chapter.question)}</b></div>
      <button class="button button--primary" data-action="finish-lesson"><span>完成本节背诵</span><b>→</b></button>
    </article>
  </section>`;
}

function renderComplete(state, lesson) {
  const hardCount = Object.values(state.recallMarks).filter((mark) => mark === 'hard').length;
  return `<section class="page lesson-reader" style="--chapter:${lesson.chapter.color}">
    ${lessonHeader(lesson, 'LESSON COMPLETE')}
    <article class="lesson-complete">
      <div class="lesson-complete__mark">✓</div><small>本节输入与背诵完成</small><h1>${esc(lesson.section.title)}</h1>
      <p>你已经看过完整梳理，并完成了逐点背诵和整节串讲。${hardCount ? `其中 ${hardCount} 个知识点还不熟，做题反馈会帮助你定位最值得回看的断点。` : '下一步先独立做一道题，确认知识能否在新情境中被调用。'}</p>
      <div class="completion-order"><span class="is-current">1 · 做一道题</span><i>→</i><span>2 · 按反馈回看</span><i>→</i><span>3 · 记忆巩固</span></div>
      <div class="lesson-actions"><button class="button button--ghost" data-action="back-to-lessons">学习其他课程</button><button class="button button--primary" data-action="start-practice"><span>做一道题</span><b>→</b></button></div>
      <a class="memory-after-framework" href="../compulsory-one-memory/">之后进入记忆检查 ↗</a>
    </article>
  </section>`;
}

export function renderLearnView(state) {
  if (state.lessonScreen === 'catalog') return renderCatalog(state);

  const lesson = getLesson(state.selectedSectionId) || getLesson('c1s1');
  if (state.lessonPhase === 'menu' && lesson.detail) return renderLessonMenu(state, lesson);
  if (state.lessonPhase === 'recite') return renderRecite(state, lesson);
  if (state.lessonPhase === 'retell') return renderRetell(state, lesson);
  if (state.lessonPhase === 'complete') return renderComplete(state, lesson);
  if (lesson.detail) return renderDetailedStudy(state, lesson);
  return renderStudy(state, lesson);
}
