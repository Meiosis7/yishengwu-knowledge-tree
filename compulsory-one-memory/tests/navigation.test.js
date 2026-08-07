import test from 'node:test';
import assert from 'node:assert/strict';

import { resetScrollPosition } from '../src/navigation.js';

test('page transitions reset the document to the top', () => {
  const calls = [];
  const windowLike = { scrollTo: (options) => calls.push(options) };
  resetScrollPosition(windowLike);
  assert.deepEqual(calls, [{ top: 0, left: 0, behavior: 'auto' }]);
});

test('scroll reset safely ignores environments without scrollTo', () => {
  assert.doesNotThrow(() => resetScrollPosition({}));
});
