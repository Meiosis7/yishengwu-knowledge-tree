import {
  frameworkChapters,
  frameworkEdges,
  frameworkNodes,
  frameworkSections,
} from './framework-data.js';

export function getLesson(sectionId) {
  const section = frameworkSections.find((item) => item.id === sectionId);
  if (!section) return null;

  const chapter = frameworkChapters.find((item) => item.id === section.chapterId);
  const nodes = frameworkNodes.filter((item) => item.sectionId === sectionId);
  const nodeIds = new Set(nodes.map((node) => node.id));
  const relations = frameworkEdges.filter((edge) => nodeIds.has(edge.from) && nodeIds.has(edge.to));

  return {
    chapter,
    section,
    module: chapter.modules.find((item) => item.id === section.moduleId),
    nodes,
    relations,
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
