import { recordFrameworkStudyDay } from './progress.js';

const DAY = 86400000;

function equalityScore(answer, response, ids) {
  const weakNodeIds = [];
  let correct = 0;
  for (const id of ids) {
    if (response?.[id] === answer[id]) correct += 1;
    else weakNodeIds.push(id);
  }
  return { correct, total: ids.length, weakNodeIds };
}

export function gradeTask(task, response) {
  if (!task) throw new Error('任务不存在');
  let result;
  if (task.type === 'classify') {
    result = equalityScore(task.answer, response, task.itemIds);
  } else if (task.type === 'connect') {
    const passed = ['from', 'relation', 'to'].every((field) => response?.[field] === task.answer[field]);
    result = {
      correct: passed ? 1 : 0,
      total: 1,
      weakNodeIds: passed ? [] : [...task.nodeIds],
    };
  } else if (task.type === 'blank') {
    result = equalityScore(task.answer, response, task.blankIds);
    result.weakNodeIds = result.weakNodeIds.map((blankId) => {
      const index = task.blankIds.indexOf(blankId);
      return task.nodeIds[index];
    });
  } else if (task.type === 'retell') {
    const selected = new Set(Array.isArray(response) ? response : []);
    const weakNodeIds = task.answer.filter((nodeId) => !selected.has(nodeId));
    result = { correct: task.answer.length - weakNodeIds.length, total: task.answer.length, weakNodeIds };
  } else {
    throw new Error(`不支持的任务类型:${task.type}`);
  }
  return {
    ...result,
    passed: result.total > 0 && result.correct / result.total >= 0.75,
    accuracy: result.total ? Math.round((result.correct / result.total) * 100) : 0,
  };
}

export function applyTaskResult(progress, task, result, now = Date.now()) {
  const previous = progress.tasks[task.id] || { attempts: 0, streak: 0 };
  const streak = result.passed ? previous.streak + 1 : 0;
  const intervals = [1, 3, 7, 14, 30];
  const days = result.passed ? intervals[Math.min(streak, intervals.length - 1)] : 1;
  const weakNodes = { ...progress.weakNodes };
  for (const nodeId of result.weakNodeIds || []) weakNodes[nodeId] = (weakNodes[nodeId] || 0) + 1;
  if (result.passed) {
    for (const nodeId of task.nodeIds || task.itemIds || []) {
      if (weakNodes[nodeId]) weakNodes[nodeId] = Math.max(0, weakNodes[nodeId] - 1);
    }
  }
  let next = {
    ...progress,
    tasks: {
      ...progress.tasks,
      [task.id]: {
        attempts: previous.attempts + 1,
        streak,
        passed: result.passed,
        accuracy: result.accuracy ?? 0,
        lastBuiltAt: now,
        nextBuildAt: now + days * DAY,
      },
    },
    weakNodes,
    lastTaskId: task.id,
    retellCount: progress.retellCount + (task.type === 'retell' ? 1 : 0),
  };
  next = recordFrameworkStudyDay(next, now);
  return next;
}

function taskPriority(task, progress, now) {
  const record = progress.tasks[task.id];
  if (record?.nextBuildAt <= now && task.type === 'blank') return 0;
  if (record?.nextBuildAt <= now) return 1;
  const nodeIds = task.nodeIds || task.itemIds || task.answer || [];
  if (Array.isArray(nodeIds) && nodeIds.some((id) => (progress.weakNodes[id] || 0) > 0)) return 2;
  if (!record) return 3;
  return 9;
}

export function buildDailyTasks(tasks, progress, { now = Date.now(), limit = 6, chapterId } = {}) {
  const eligible = tasks
    .filter((task) => !chapterId || task.chapterId === chapterId)
    .map((task, index) => ({ task, index, priority: taskPriority(task, progress, now) }))
    .filter(({ priority }) => priority < 9)
    .sort((a, b) => a.priority - b.priority || a.index - b.index);

  const selected = [];
  const selectedIds = new Set();
  const chapters = [...new Set(eligible.map(({ task }) => task.chapterId))];
  const typeCycle = ['classify', 'connect', 'blank', 'retell'];
  for (const [chapterIndex, chapter] of chapters.entries()) {
    const chapterCandidates = eligible.filter(({ task }) => task.chapterId === chapter && !selectedIds.has(task.id));
    const candidate = chapterCandidates.find(({ priority }) => priority <= 1)
      || chapterCandidates.find(({ task }) => task.type === typeCycle[chapterIndex % typeCycle.length])
      || chapterCandidates[0];
    if (candidate && selected.length < limit) {
      selected.push(candidate.task);
      selectedIds.add(candidate.task.id);
    }
  }
  for (const candidate of eligible) {
    if (selected.length >= limit) break;
    if (!selectedIds.has(candidate.task.id)) selected.push(candidate.task);
  }
  return selected;
}
