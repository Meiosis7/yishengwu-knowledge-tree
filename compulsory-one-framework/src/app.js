import { buildTasks, frameworkChapters } from './framework-data.js';
import { frameworkStats } from './framework-stats.js';
import {
  createFrameworkProgress,
  exportFrameworkProgress,
  importFrameworkProgress,
  loadFrameworkProgress,
  saveFrameworkProgress,
} from './progress.js';
import { applyTaskResult, buildDailyTasks, gradeTask } from './task-engine.js';
import { getLesson } from './lesson-model.js';
import { getLessonFramework } from './lesson-framework-model.js';
import { practiceQuestions } from './practice-data.js';
import { renderFrameworkApp } from './views.js';

function pageIdentity(state) {
  if (state.view === 'learn') {
    const reciteIndex = state.lessonPhase === 'recite' ? state.reciteIndex : '';
    return `learn:${state.lessonScreen}:${state.selectedSectionId}:${state.lessonPhase}:${reciteIndex}`;
  }
  if (state.view === 'lesson-framework') {
    return `lesson-framework:${state.selectedSectionId}:${state.lessonFrameworkPhase}:${state.lessonFrameworkIndex}`;
  }
  if (state.view === 'build') return `build:${state.activeTask?.id || ''}`;
  if (state.view === 'practice') return `practice:${state.practiceIndex}`;
  return state.view;
}

export function createApp(root, storage = globalThis.localStorage, viewport = globalThis) {
  let progress = loadFrameworkProgress(storage);
  const requestedView = new URLSearchParams(globalThis.location?.search || '').get('view');
  let state = {
    view: requestedView === 'practice' || requestedView === 'mine' ? requestedView : 'learn',
    selectedChapterId: 'c1',
    selectedSectionId: 'c1s1',
    lessonScreen: 'catalog',
    lessonPhase: 'study',
    reciteIndex: 0,
    answerRevealed: false,
    recallMarks: {},
    lessonFramework: null,
    lessonFrameworkPhase: 'overview',
    lessonFrameworkIndex: 0,
    lessonFrameworkResponse: {},
    lessonFrameworkResult: null,
    lessonFrameworkFocus: null,
    mapMode: 'skeleton',
    progress,
    dailyTasks: buildDailyTasks(buildTasks, progress, { limit: 6 }),
    activeTask: null,
    response: {},
    result: null,
    practiceIndex: 0,
    practiceChoice: null,
    practiceResult: null,
    practiceAnswers: [],
  };

  function render(resetScroll = false) {
    root.innerHTML = renderFrameworkApp(state);
    if (resetScroll) viewport.scrollTo?.({ top: 0, behavior: 'instant' });
  }

  function setState(patch) {
    const previousPage = pageIdentity(state);
    state = { ...state, ...patch };
    render(pageIdentity(state) !== previousPage);
  }

  function startQueue(tasks = state.dailyTasks) {
    const queue = tasks.length ? tasks : buildDailyTasks(buildTasks, progress, { limit: 6 });
    setState({ view: 'build', dailyTasks: queue, activeTask: queue[0] || buildTasks[0], response: {}, result: null });
  }

  function startChapterFramework(chapterId) {
    const queue = buildDailyTasks(buildTasks, progress, { chapterId, limit: 4 });
    startQueue(queue.length ? queue : buildTasks.filter((task) => task.chapterId === chapterId));
  }

  function startPractice() {
    setState({
      view: 'practice',
      practiceIndex: 0,
      practiceChoice: null,
      practiceResult: null,
      practiceAnswers: [],
    });
  }

  function openLessonFrameworkPhase(phase = 'overview') {
    const lessonFramework = getLessonFramework(state.selectedSectionId);
    if (!lessonFramework) {
      startChapterFramework(getLesson(state.selectedSectionId).chapter.id);
      return;
    }
    const lessonFrameworkResponse = phase === 'connect'
      ? { transitions: {} }
      : phase === 'locate'
        ? { moduleId: null, pointIds: [] }
        : {};
    setState({
      view: 'lesson-framework',
      lessonFramework,
      lessonFrameworkPhase: phase,
      lessonFrameworkIndex: 0,
      lessonFrameworkResponse,
      lessonFrameworkResult: null,
      lessonFrameworkFocus: lessonFramework.modules[0].id,
      activeTask: null,
    });
  }

  function persist(next) {
    progress = next;
    saveFrameworkProgress(storage, progress);
    state.progress = progress;
  }

  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'go') {
      setState({ view: target.dataset.view, lessonScreen: target.dataset.view === 'learn' ? 'catalog' : state.lessonScreen, result: null });
    }
    if (action === 'start-practice' || action === 'restart-practice') startPractice();
    if (action === 'choose-practice-answer' && !state.practiceResult) {
      const question = practiceQuestions[state.practiceIndex];
      if (question?.options.some((option) => option.id === target.dataset.value)) {
        setState({ practiceChoice: target.dataset.value });
      }
    }
    if (action === 'submit-practice-answer' && state.practiceChoice && !state.practiceResult) {
      const question = practiceQuestions[state.practiceIndex];
      if (question) {
        const practiceResult = {
          passed: state.practiceChoice === question.answer,
          selectedOptionId: state.practiceChoice,
          correctOptionId: question.answer,
        };
        setState({
          practiceResult,
          practiceAnswers: [...state.practiceAnswers, { questionId: question.id, passed: practiceResult.passed }],
        });
      }
    }
    if (action === 'next-practice-question' && state.practiceResult) {
      setState({ practiceIndex: state.practiceIndex + 1, practiceChoice: null, practiceResult: null });
    }
    if (action === 'review-practice-knowledge' && state.practiceResult) {
      const question = practiceQuestions[state.practiceIndex];
      if (question) setState({
        view: 'learn',
        selectedSectionId: question.sectionId,
        lessonScreen: 'lesson',
        lessonPhase: 'study',
        reciteIndex: 0,
        answerRevealed: false,
      });
    }
    if (action === 'review-practice-section' && getLesson(target.dataset.section)) {
      setState({
        view: 'learn',
        selectedSectionId: target.dataset.section,
        lessonScreen: 'lesson',
        lessonPhase: 'study',
        reciteIndex: 0,
        answerRevealed: false,
      });
    }
    if (action === 'open-lesson') setState({
      view: 'learn',
      selectedSectionId: target.dataset.section,
      lessonScreen: 'lesson',
      lessonPhase: getLesson(target.dataset.section)?.detail ? 'menu' : 'study',
      reciteIndex: 0,
      answerRevealed: false,
      recallMarks: {},
    });
    if (action === 'back-to-lessons') setState({ view: 'learn', lessonScreen: 'catalog', lessonPhase: 'study', reciteIndex: 0, answerRevealed: false });
    if (action === 'open-lesson-menu') setState({
      view: 'learn',
      lessonScreen: 'lesson',
      lessonPhase: getLesson(state.selectedSectionId)?.detail ? 'menu' : 'study',
      answerRevealed: false,
      lessonFrameworkResult: null,
    });
    if (action === 'select-lesson-activity') {
      const activity = target.dataset.activity;
      const lesson = getLesson(state.selectedSectionId);
      if (activity === 'study') setState({ view: 'learn', lessonScreen: 'lesson', lessonPhase: 'study', answerRevealed: false });
      if (activity === 'recite') setState({ view: 'learn', lessonScreen: 'lesson', lessonPhase: 'recite', reciteIndex: 0, answerRevealed: false });
      if (activity === 'recite-point') {
        const reciteIndex = Number(target.dataset.reciteIndex);
        if (Number.isInteger(reciteIndex) && reciteIndex >= 0 && reciteIndex < lesson.studyItems.length) {
          setState({ view: 'learn', lessonScreen: 'lesson', lessonPhase: 'recite', reciteIndex, answerRevealed: false });
        }
      }
      if (activity === 'lesson-retell') setState({ view: 'learn', lessonScreen: 'lesson', lessonPhase: 'retell', answerRevealed: false });
      if (activity === 'framework-overview') openLessonFrameworkPhase('overview');
      if (activity === 'framework-classify') openLessonFrameworkPhase('classify');
      if (activity === 'framework-connect') openLessonFrameworkPhase('connect');
      if (activity === 'framework-locate') openLessonFrameworkPhase('locate');
      if (activity === 'practice') startPractice();
    }
    if (action === 'start-recite') setState({ lessonPhase: 'recite', reciteIndex: 0, answerRevealed: false, recallMarks: {} });
    if (action === 'reveal-answer') setState({ answerRevealed: true });
    if (action === 'mark-recall' && state.answerRevealed) {
      const lesson = getLesson(state.selectedSectionId);
      const item = lesson.studyItems[state.reciteIndex];
      const recallMarks = { ...state.recallMarks, [item.id]: target.dataset.mark };
      const isLast = state.reciteIndex >= lesson.studyItems.length - 1;
      setState({
        recallMarks,
        lessonPhase: isLast ? 'retell' : 'recite',
        reciteIndex: isLast ? state.reciteIndex : state.reciteIndex + 1,
        answerRevealed: false,
      });
    }
    if (action === 'start-retell') setState({ lessonPhase: 'retell', answerRevealed: false });
    if (action === 'finish-lesson') setState({ lessonPhase: 'complete', answerRevealed: false });
    if (action === 'start-lesson-framework') openLessonFrameworkPhase('overview');
    if (action === 'back-to-lesson-complete') setState({ view: 'learn', lessonScreen: 'lesson', lessonPhase: 'complete' });
    if (action === 'focus-framework-module') setState({ lessonFrameworkFocus: target.dataset.module });
    if (action === 'focus-framework-point') setState({ lessonFrameworkFocus: target.dataset.point });
    if (action === 'start-framework-classify') setState({ lessonFrameworkPhase: 'classify', lessonFrameworkIndex: 0, lessonFrameworkResponse: {}, lessonFrameworkResult: null });
    if (action === 'choose-framework-module' && !state.lessonFrameworkResult) setState({ lessonFrameworkResponse: { moduleId: target.dataset.value } });
    if (action === 'submit-framework-classify' && state.lessonFrameworkResponse.moduleId) {
      const item = state.lessonFramework.classifyItems[state.lessonFrameworkIndex];
      setState({ lessonFrameworkResult: { passed: state.lessonFrameworkResponse.moduleId === item.moduleId, correctModuleId: item.moduleId, explanation: item.support } });
    }
    if (action === 'next-framework-classify' && state.lessonFrameworkResult) {
      const isLast = state.lessonFrameworkIndex >= state.lessonFramework.classifyItems.length - 1;
      setState({
        lessonFrameworkPhase: isLast ? 'connect' : 'classify',
        lessonFrameworkIndex: isLast ? 0 : state.lessonFrameworkIndex + 1,
        lessonFrameworkResponse: isLast ? { transitions: {} } : {},
        lessonFrameworkResult: null,
      });
    }
    if (action === 'start-framework-connect') setState({ lessonFrameworkPhase: 'connect', lessonFrameworkIndex: 0, lessonFrameworkResponse: { transitions: {} }, lessonFrameworkResult: null });
    if (action === 'choose-framework-transition' && !state.lessonFrameworkResult) setState({
      lessonFrameworkResponse: {
        transitions: { ...(state.lessonFrameworkResponse.transitions || {}), [target.dataset.transition]: target.dataset.value },
      },
    });
    if (action === 'submit-framework-connect') {
      const transitions = state.lessonFrameworkResponse.transitions || {};
      const passed = state.lessonFramework.transitions.every((transition) => transitions[transition.id] === transition.moduleId);
      setState({ lessonFrameworkResult: { passed } });
    }
    if (action === 'retry-framework-connect') setState({ lessonFrameworkResponse: { transitions: {} }, lessonFrameworkResult: null });
    if (action === 'start-framework-retell') setState({ lessonFrameworkPhase: 'retell', lessonFrameworkIndex: 0, lessonFrameworkResponse: {}, lessonFrameworkResult: null });
    if (action === 'finish-framework-retell') setState({ lessonFrameworkPhase: 'locate', lessonFrameworkIndex: 0, lessonFrameworkResponse: { moduleId: null, pointIds: [] }, lessonFrameworkResult: null });
    if (action === 'choose-locate-module' && !state.lessonFrameworkResult) setState({ lessonFrameworkResponse: { ...state.lessonFrameworkResponse, moduleId: target.dataset.value } });
    if (action === 'toggle-locate-point' && !state.lessonFrameworkResult) {
      const selected = new Set(state.lessonFrameworkResponse.pointIds || []);
      if (selected.has(target.dataset.point)) selected.delete(target.dataset.point);
      else selected.add(target.dataset.point);
      setState({ lessonFrameworkResponse: { ...state.lessonFrameworkResponse, pointIds: [...selected] } });
    }
    if (action === 'submit-framework-locate' && state.lessonFrameworkResponse.moduleId) {
      const scenario = state.lessonFramework.locateScenarios[state.lessonFrameworkIndex];
      const selected = new Set(state.lessonFrameworkResponse.pointIds || []);
      const passed = state.lessonFrameworkResponse.moduleId === scenario.moduleId
        && selected.size === scenario.pointIds.length
        && scenario.pointIds.every((pointId) => selected.has(pointId));
      setState({ lessonFrameworkResult: { passed, correctModuleId: scenario.moduleId, correctPointIds: scenario.pointIds } });
    }
    if (action === 'next-framework-locate' && state.lessonFrameworkResult) {
      const isLast = state.lessonFrameworkIndex >= state.lessonFramework.locateScenarios.length - 1;
      setState({
        lessonFrameworkPhase: isLast ? 'complete' : 'locate',
        lessonFrameworkIndex: isLast ? state.lessonFrameworkIndex : state.lessonFrameworkIndex + 1,
        lessonFrameworkResponse: { moduleId: null, pointIds: [] },
        lessonFrameworkResult: null,
      });
    }
    if (action === 'start-chapter-framework') startChapterFramework(getLesson(state.selectedSectionId).chapter.id);
    if (action === 'start-daily') startQueue();
    if (action === 'open-map' || action === 'select-map-chapter') setState({ view: 'map', selectedChapterId: target.dataset.chapter });
    if (action === 'map-mode') setState({ mapMode: target.dataset.mode });
    if (action === 'answer-classify' && !state.result) setState({ response: { ...state.response, [target.dataset.node]: target.dataset.value } });
    if (action === 'answer-connect' && !state.result) setState({ response: { from: state.activeTask.answer.from, to: state.activeTask.answer.to, relation: target.dataset.value } });
    if (action === 'submit-task' && state.activeTask) {
      const result = gradeTask(state.activeTask, state.response);
      persist(applyTaskResult(progress, state.activeTask, result));
      setState({ progress, result });
    }
    if (action === 'next-task' || action === 'skip-task') {
      const index = state.dailyTasks.findIndex((task) => task.id === state.activeTask?.id);
      const next = state.dailyTasks[index + 1];
      if (next) setState({ activeTask: next, response: {}, result: null });
      else setState({ view: 'mine', activeTask: null, response: {}, result: null });
    }
    if (action === 'start-chapter') {
      const queue = buildDailyTasks(buildTasks, progress, { chapterId: target.dataset.chapter, limit: 4 });
      startQueue(queue.length ? queue : buildTasks.filter((task) => task.chapterId === target.dataset.chapter));
    }
    if (action === 'open-weak-map') setState({ view: 'map', mapMode: 'weak' });
    if (action === 'export-progress') {
      const blob = new Blob([exportFrameworkProgress(progress)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = '一生物-必修一框架进度.json';
      link.click();
      URL.revokeObjectURL(link.href);
    }
    if (action === 'reset-progress' && globalThis.confirm?.('确定清空框架搭建进度吗？此操作无法撤销。')) {
      persist(createFrameworkProgress());
      setState({ progress, dailyTasks: buildDailyTasks(buildTasks, progress, { limit: 6 }) });
    }
  });

  root.addEventListener('change', async (event) => {
    const target = event.target;
    if (target.dataset.action === 'answer-blank' && !state.result) {
      setState({ response: { ...state.response, [target.dataset.blank]: target.value } });
    }
    if (target.dataset.action === 'answer-retell' && !state.result) {
      const current = new Set(Array.isArray(state.response) ? state.response : []);
      target.checked ? current.add(target.dataset.node) : current.delete(target.dataset.node);
      setState({ response: [...current] });
    }
    if (target.dataset.action === 'import-progress' && target.files?.[0]) {
      persist(importFrameworkProgress(await target.files[0].text()));
      setState({ progress, dailyTasks: buildDailyTasks(buildTasks, progress, { limit: 6 }) });
    }
  });

  render(true);
  return {
    getState: () => state,
    stats: () => frameworkStats(frameworkChapters, [], buildTasks, progress),
  };
}
