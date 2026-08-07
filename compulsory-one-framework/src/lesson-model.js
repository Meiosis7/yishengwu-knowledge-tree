import {
  frameworkChapters,
  frameworkEdges,
  frameworkNodes,
  frameworkSections,
} from './framework-data.js';
import { getLessonDetail } from './lesson-content.js';

export function getLesson(sectionId) {
  const section = frameworkSections.find((item) => item.id === sectionId);
  if (!section) return null;

  const chapter = frameworkChapters.find((item) => item.id === section.chapterId);
  const nodes = frameworkNodes.filter((item) => item.sectionId === sectionId);
  const nodeIds = new Set(nodes.map((node) => node.id));
  const relations = frameworkEdges.filter((edge) => nodeIds.has(edge.from) && nodeIds.has(edge.to));
  const detail = getLessonDetail(sectionId);
  const studyItems = detail
    ? detail.modules.flatMap((module) => module.points.map((point) => ({ ...point, moduleId: module.id, moduleTitle: module.title })))
    : nodes.map((node) => ({
      ...node,
      prompt: `请准确解释：${node.label}`,
      trap: '注意使用准确的生物学术语，不要只说记忆口诀。',
    }));

  return {
    chapter,
    section,
    module: chapter.modules.find((item) => item.id === section.moduleId),
    nodes,
    relations,
    detail,
    studyItems,
  };
}

export function lessonCatalog() {
  return frameworkChapters.map((chapter) => ({
    ...chapter,
    lessons: frameworkSections.filter((section) => section.chapterId === chapter.id),
  }));
}

export function getFirstLesson() {
  return getLesson(frameworkSections[0].id);
}

export function getNextLessonId(sectionId) {
  const index = frameworkSections.findIndex((section) => section.id === sectionId);
  return frameworkSections[index + 1]?.id || frameworkSections[0].id;
}
