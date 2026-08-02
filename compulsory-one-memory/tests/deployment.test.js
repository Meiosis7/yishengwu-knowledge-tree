import test from 'node:test';
import assert from 'node:assert/strict';

import { cards, chapters } from '../src/content.js';
import { createProgress } from '../src/progress.js';
import { renderApp } from '../src/views.js';

test('memory navigation uses relative links for sibling learning apps', () => {
  const html = renderApp({
    view: 'today',
    progress: createProgress(),
    now: Date.parse('2026-07-22T12:00:00Z'),
    today: '2026-07-22',
    chapters,
    cards,
    chapterId: null,
    sectionId: null,
    query: '',
    filters: {},
    session: [],
    sessionIndex: 0,
    revealed: false,
    sessionResult: null,
  });

  assert.match(html, /href="\.\.\/compulsory-one-framework\/"/);
  assert.match(html, /href="\.\.\/compulsory-one-framework\/\?view=practice"/);
  assert.match(html, /href="\.\.\/compulsory-one-framework\/\?view=mine"/);
});
