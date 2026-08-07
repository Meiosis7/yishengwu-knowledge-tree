export const STORAGE_KEY = 'yishengwu.compulsory-one-memory.v1';

export function createProgress() {
  return {
    version: 1,
    cards: {},
    studyDays: [],
    sessions: [],
    settings: { sessionSize: 12, mixChapters: true },
  };
}

function isValidProgress(value) {
  return value?.version === 1
    && value.cards && typeof value.cards === 'object' && !Array.isArray(value.cards)
    && Array.isArray(value.studyDays)
    && Array.isArray(value.sessions)
    && value.settings && typeof value.settings === 'object'
    && Number.isInteger(value.settings.sessionSize);
}

export function loadProgress(storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(STORAGE_KEY));
    return isValidProgress(value) ? value : createProgress();
  } catch {
    return createProgress();
  }
}

export function saveProgress(storage = globalThis.localStorage, progress) {
  if (!isValidProgress(progress)) throw new TypeError('Invalid progress data');
  storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  return progress;
}

export function exportProgress(progress) {
  if (!isValidProgress(progress)) throw new TypeError('Invalid progress data');
  return JSON.stringify(progress, null, 2);
}

export function importProgress(text) {
  try {
    const value = JSON.parse(text);
    if (!isValidProgress(value)) throw new TypeError('Invalid progress data');
    return value;
  } catch (error) {
    if (error instanceof TypeError && /Invalid/.test(error.message)) throw error;
    throw new TypeError('Invalid progress data');
  }
}

export function recordStudyDay(progress, dateKey = new Date().toISOString().slice(0, 10)) {
  return {
    ...progress,
    studyDays: [...new Set([...progress.studyDays, dateKey])].sort(),
  };
}

export function addSession(progress, session) {
  return {
    ...progress,
    sessions: [session, ...progress.sessions].slice(0, 30),
  };
}
