import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STORAGE_KEY,
  createProgress,
  exportProgress,
  importProgress,
  loadProgress,
  recordStudyDay,
  saveProgress,
} from '../src/progress.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
    data,
  };
}

test('creates a versioned empty progress model', () => {
  assert.deepEqual(createProgress(), {
    version: 1,
    cards: {},
    studyDays: [],
    sessions: [],
    settings: { sessionSize: 12, mixChapters: true },
  });
});

test('round trips progress through storage', () => {
  const storage = memoryStorage();
  const progress = createProgress();
  progress.cards['1-1-01'] = { reviews: 1, level: 1 };
  saveProgress(storage, progress);
  assert.deepEqual(loadProgress(storage), progress);
  assert.ok(storage.data.has(STORAGE_KEY));
});

test('corrupted and incompatible storage recover to empty progress', () => {
  assert.deepEqual(loadProgress(memoryStorage({ [STORAGE_KEY]: '{bad json' })), createProgress());
  assert.deepEqual(loadProgress(memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 0 }) })), createProgress());
});

test('export and import validate the progress schema', () => {
  const progress = createProgress();
  progress.studyDays = ['2026-07-22'];
  assert.deepEqual(importProgress(exportProgress(progress)), progress);
  assert.throws(() => importProgress('{"version":1}'), /invalid/i);
  assert.throws(() => importProgress('not json'), /invalid/i);
});

test('recording a study day is idempotent and keeps chronological order', () => {
  let progress = recordStudyDay(createProgress(), '2026-07-22');
  progress = recordStudyDay(progress, '2026-07-21');
  progress = recordStudyDay(progress, '2026-07-22');
  assert.deepEqual(progress.studyDays, ['2026-07-21', '2026-07-22']);
});
