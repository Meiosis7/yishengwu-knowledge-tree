import { getLesson } from './lesson-model.js';

const moduleMeta = {
  'cell-theory': {
    role: '理论基础',
    shortConclusion: '动植物具有统一的细胞基础',
    examCue: '看见科学家、细胞学说内容、统一性或科学史，先定位到这里。',
  },
  'cell-dependence': {
    role: '事实证据',
    shortConclusion: '细胞是生物体结构和功能的基本单位',
    examCue: '看见病毒、草履虫、受精卵或细胞分工合作，先定位到这里。',
  },
  'system-levels': {
    role: '层次展开',
    shortConclusion: '细胞是最基本的生命系统',
    examCue: '看见种群、群落、生态系统或不同生物的层次特例，先定位到这里。',
  },
};

const transitionSeeds = [
  { id: 'theory-role', moduleId: 'cell-theory', label: '在理论上揭示动植物的统一性' },
  { id: 'evidence-role', moduleId: 'cell-dependence', label: '在事实上证明生命活动依赖细胞' },
  { id: 'levels-role', moduleId: 'system-levels', label: '把细胞放入逐级组织的生命系统' },
];

const locateScenarios = [
  {
    id: 'history',
    stem: '魏尔肖提出“细胞通过分裂产生新细胞”，这一资料应回到框架的哪里？',
    cue: '魏尔肖、修正学说',
    moduleId: 'cell-theory',
    pointIds: ['theory-content', 'theory-history'],
  },
  {
    id: 'virus',
    stem: '某病毒离开宿主细胞无法独立增殖，这一资料应调用哪些知识？',
    cue: '病毒、宿主细胞、无法独立增殖',
    moduleId: 'cell-dependence',
    pointIds: ['virus-dependence', 'cell-conclusion'],
  },
  {
    id: 'pond',
    stem: '“一个池塘中的所有鱼”为什么通常既不是种群也不是群落？',
    cue: '所有鱼、是否同种、是否包含全部生物',
    moduleId: 'system-levels',
    pointIds: ['above-levels', 'level-exceptions'],
  },
];

export function getLessonFramework(sectionId) {
  const lesson = getLesson(sectionId);
  if (!lesson?.detail) return null;

  const modules = lesson.detail.modules.map((module) => {
    const meta = moduleMeta[module.id];
    if (!meta) return null;
    return {
      id: module.id,
      number: module.number,
      title: module.title,
      question: module.question,
      conclusion: module.conclusion,
      role: meta.role,
      shortConclusion: meta.shortConclusion,
      examCue: meta.examCue,
      points: module.points.map((point) => ({
        ...point,
        moduleId: module.id,
        moduleTitle: module.title,
        support: `它是“${meta.shortConclusion}”的一个知识支点。`,
      })),
    };
  }).filter(Boolean);

  const classifyItems = modules.flatMap((module) => module.points);

  return {
    sectionId,
    title: lesson.detail.title,
    coreQuestion: lesson.detail.coreQuestion,
    finalConclusion: '细胞是生物体结构和功能的基本单位，也是最基本的生命系统。',
    modules,
    transitions: transitionSeeds,
    classifyItems,
    locateScenarios,
  };
}
