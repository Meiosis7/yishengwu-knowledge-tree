export const FRAMEWORK_PROGRESS_KEY = 'yishengwu-framework-progress';
export const FRAMEWORK_PROGRESS_VERSION = 1;

export function createFrameworkProgress() {
  return {
    version: FRAMEWORK_PROGRESS_VERSION,
    tasks: {},
    weakNodes: {},
    studyDays: [],
    retellCount: 0,
    lastTaskId: null,
  };
}

export function isFrameworkProgress(value) {
  return Boolean(
    value &&
    value.version === FRAMEWORK_PROGRESS_VERSION &&
    value.tasks && typeof value.tasks === 'object' &&
    value.weakNodes && typeof value.weakNodes === 'object' &&
    Array.isArray(value.studyDays),
  );
}

export function loadFrameworkProgress(storage = globalThis.localStorage) {
  if (!storage?.getItem) return createFrameworkProgress();
  try {
    const raw = storage.getItem(FRAMEWORK_PROGRESS_KEY);
    if (!raw) return createFrameworkProgress();
    const parsed = JSON.parse(raw);
    return isFrameworkProgress(parsed) ? parsed : createFrameworkProgress();
  } catch {
    return createFrameworkProgress();
  }
}

export function saveFrameworkProgress(storage = globalThis.localStorage, progress) {
  if (!storage?.setItem || !isFrameworkProgress(progress)) return false;
  storage.setItem(FRAMEWORK_PROGRESS_KEY, JSON.stringify(progress));
  return true;
}

export function exportFrameworkProgress(progress) {
  if (!isFrameworkProgress(progress)) throw new Error('无法导出无效的框架进度');
  return JSON.stringify(progress, null, 2);
}

export function importFrameworkProgress(text) {
  try {
    const parsed = JSON.parse(text);
    return isFrameworkProgress(parsed) ? parsed : createFrameworkProgress();
  } catch {
    return createFrameworkProgress();
  }
}

export function recordFrameworkStudyDay(progress, now = Date.now()) {
  const day = new Date(now).toISOString().slice(0, 10);
  return progress.studyDays.includes(day)
    ? progress
    : { ...progress, studyDays: [...progress.studyDays, day].sort() };
}
