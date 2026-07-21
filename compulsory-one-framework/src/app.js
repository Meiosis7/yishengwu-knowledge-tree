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
import { renderFrameworkApp } from './views.js';

export function createApp(root, storage = globalThis.localStorage) {
  let progress = loadFrameworkProgress(storage);
  let state = {
    view: 'overview',
    selectedChapterId: 'c1',
    mapMode: 'skeleton',
    progress,
    dailyTasks: buildDailyTasks(buildTasks, progress, { limit: 6 }),
    activeTask: null,
    response: {},
    result: null,
  };

  function render() {
    root.innerHTML = renderFrameworkApp(state);
    globalThis.scrollTo?.({ top: 0, behavior: 'instant' });
  }

  function setState(patch) {
    state = { ...state, ...patch };
    render();
  }

  function startQueue(tasks = state.dailyTasks) {
    const queue = tasks.length ? tasks : buildDailyTasks(buildTasks, progress, { limit: 6 });
    setState({ view: 'build', dailyTasks: queue, activeTask: queue[0] || buildTasks[0], response: {}, result: null });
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
    if (action === 'go') setState({ view: target.dataset.view, result: null });
    if (action === 'start-daily') startQueue();
    if (action === 'open-map' || action === 'select-map-chapter') setState({ view: 'map', selectedChapterId: target.dataset.chapter });
    if (action === 'map-mode') setState({ mapMode: target.dataset.mode });
    if (action === 'answer-classify' && !state.result) setState({ response: { ...state.response, [target.dataset.node]: target.dataset.value } });
    if (action === 'answer-connect' && !state.result) setState({ response: { from: state.activeTask.answer.from, to: state.activeTask.answer.to, relation: target.dataset.value } });
    if (action === 'answer-retell' && !state.result) {
      const current = new Set(Array.isArray(state.response) ? state.response : []);
      target.querySelector('input')?.checked ? current.add(target.dataset.node) : current.delete(target.dataset.node);
      setState({ response: [...current] });
    }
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

  render();
  return {
    getState: () => state,
    stats: () => frameworkStats(frameworkChapters, [], buildTasks, progress),
  };
}
