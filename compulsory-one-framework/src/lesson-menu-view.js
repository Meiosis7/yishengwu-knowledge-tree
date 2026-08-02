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
      { id: 'lesson-retell', number: '03', eyebrow: '整课输出', title: '整节复述', note: '只看关键词，用自己的话讲出整节课', meta: '3 模块 · 60 秒', action: '直接开始复述' },
    ],
  },
  {
    id: 'use',
    number: '02',
    title: '巩固与调用',
    note: '用背诵和做题把知识留住、用出来',
    activities: [
      { id: 'practice', number: '04', eyebrow: '真实调用', title: '做一道题', note: '先做题，再用反馈定位知识断点', meta: '先答后看 · 不提前提示', action: '开始做题' },
      { id: 'memory', number: '05', eyebrow: '间隔巩固', title: '背诵', note: '按照遗忘规律安排后续提取和复习', meta: '独立背诵工具', action: '进入背诵', href: '../compulsory-one-memory/' },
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
    <div class="console-principle"><span>推荐路线</span><b>知识输入</b><i>→</i><b>背诵巩固</b><i>→</i><b>做题回看</b><em>不设锁 · 随时切换</em></div>
    <div class="console-route">${activityGroups.map((group, groupIndex) => `<section class="console-route__group" data-console-group="${group.id}"><header><span>${group.number}</span><div><small>${groupIndex === 0 ? 'RECOMMENDED START' : 'CHOOSE FREELY'}</small><h2>${group.title}</h2><p>${group.note}</p></div></header><div>${group.activities.map(activityCard).join('')}</div></section>`).join('<div class="console-route__connector">↓</div>')}</div>
    ${recallPicker(state, lesson)}
  </section>`;
}

export { activityGroups };
