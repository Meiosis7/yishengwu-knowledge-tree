const esc = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const activityGroups = [
  {
    id: 'knowledge',
    number: '01',
    title: '先建立知识',
    note: '先理解，再用提取练习把知识留住',
    activities: [
      { id: 'study', number: '01', eyebrow: '完整输入', title: '知识梳理', note: '读懂 3 个模块、12 个知识点与易错边界', meta: '3 模块 · 12 知识点', action: '打开知识页' },
      { id: 'recite', number: '02', eyebrow: '逐点提取', title: '连续背诵', note: '从第一个知识点开始，依次完成遮盖回忆', meta: '12 轮 · 可随时退出', action: '开始连续背诵' },
      { id: 'lesson-retell', number: '03', eyebrow: '整课输出', title: '整节复述', note: '只看框架关键词，用自己的话讲出整节课', meta: '3 模块 · 60 秒', action: '直接开始复述' },
    ],
  },
  {
    id: 'framework',
    number: '02',
    title: '再形成框架',
    note: '把知识压缩成能复述、能检索的结构',
    activities: [
      { id: 'framework-overview', number: '04', eyebrow: '看清关系', title: '框架总览', note: '看见 12 个知识点怎样归为 3 个模块和 1 个结论', meta: '12 → 3 → 1', action: '查看完整框架' },
      { id: 'framework-classify', number: '05', eyebrow: '知识归位', title: '知识归位', note: '判断每个知识支点应该放进哪个模块', meta: '12 个归位任务', action: '开始知识归位' },
      { id: 'framework-connect', number: '06', eyebrow: '建立主线', title: '主线连接', note: '连接理论基础、事实证据和层次展开', meta: '3 条逻辑关系', action: '开始连接主线' },
    ],
  },
  {
    id: 'use',
    number: '03',
    title: '最后调用知识',
    note: '把框架变成做题定位与长期记忆工具',
    activities: [
      { id: 'framework-locate', number: '07', eyebrow: '题目检索', title: '考题定位', note: '从题干线索找到模块，再调用具体知识点', meta: '3 个高频情境', action: '开始考题定位' },
      { id: 'memory', number: '08', eyebrow: '间隔巩固', title: '记忆检查', note: '按照遗忘规律安排后续提取和复习', meta: '独立记忆工具', action: '进入记忆检查', href: '../compulsory-one-memory/' },
    ],
  },
];

function activityCard(activity) {
  const attributes = `data-lesson-activity data-activity="${activity.id}"`;
  const content = `<span>${activity.number}</span><div><small>${activity.eyebrow}</small><h3>${activity.title}</h3><p>${activity.note}</p><em>${activity.meta}</em></div><strong>${activity.action} →</strong>`;
  return activity.href
    ? `<a class="console-activity" ${attributes} href="${activity.href}">${content}</a>`
    : `<button class="console-activity" ${attributes} data-action="select-lesson-activity">${content}</button>`;
}

function recallPicker(state, lesson) {
  let index = 0;
  return `<section class="console-recall-picker">
    <header><div><small>CHOOSE ONE POINT</small><h2>也可以只练一个具体知识点</h2></div><p>已练习 ${Object.keys(state.recallMarks || {}).length} / ${lesson.studyItems.length}<span>这是练习记录，不代表已经掌握。</span></p></header>
    <div>${lesson.detail.modules.map((module) => `<section class="console-recall-module"><header><span>${module.number}</span><div><small>${esc(module.role || '知识模块')}</small><h3>${esc(module.title)}</h3></div></header><div>${module.points.map((point, pointIndex) => {
      const currentIndex = index;
      index += 1;
      const mark = state.recallMarks?.[point.id];
      return `<button data-recall-point data-action="select-lesson-activity" data-activity="recite-point" data-recite-index="${currentIndex}" class="${mark ? 'is-practiced' : ''}"><span>${module.number}.${pointIndex + 1}</span><b>${esc(point.label)}</b><small>${mark === 'known' ? '练过 · 记住' : mark === 'hard' ? '练过 · 待加固' : '单点背诵 →'}</small></button>`;
    }).join('')}</div></section>`).join('')}</div>
  </section>`;
}

export function renderLessonMenu(state, lesson) {
  return `<section class="page lesson-console" style="--chapter:${lesson.chapter.color}">
    <header class="lesson-console__head"><button data-action="back-to-lessons">← 全部课程</button><div><small>FIRST LESSON · FREE CHOICE</small><h1>这节课，你现在想练什么？</h1><p>推荐按顺序学习，也可以直接选择现在最需要的任务。所有内容都已开放，跳过步骤不会被算作已经掌握。</p></div><aside><small>本节核心问题</small><b>${esc(lesson.detail.coreQuestion)}</b></aside></header>
    <div class="console-principle"><span>推荐路线</span><b>知识输入</b><i>→</i><b>形成框架</b><i>→</i><b>调用与巩固</b><em>不设锁 · 随时切换</em></div>
    <div class="console-route">${activityGroups.map((group, groupIndex) => `<section class="console-route__group" data-console-group="${group.id}"><header><span>${group.number}</span><div><small>${groupIndex === 0 ? 'RECOMMENDED START' : 'CHOOSE FREELY'}</small><h2>${group.title}</h2><p>${group.note}</p></div></header><div>${group.activities.map(activityCard).join('')}</div></section>`).join('<div class="console-route__connector">↓</div>')}</div>
    ${recallPicker(state, lesson)}
  </section>`;
}

export { activityGroups };
