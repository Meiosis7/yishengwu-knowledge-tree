import test from 'node:test';
import assert from 'node:assert/strict';

import { chapterStats, computeStreak, overallStats } from '../src/stats.js';

const chapters = [
  { id: 'c1', title: '一', sections: [{ id: '1-1' }] },
  { id: 'c2', title: '二', sections: [{ id: '2-1' }] },
];
const cards = [
  { id: 'a', chapterId: 'c1', sectionId: '1-1' },
  { id: 'b', chapterId: 'c1', sectionId: '1-1' },
  { id: 'c', chapterId: 'c2', sectionId: '2-1' },
];
const now = Date.parse('2026-07-22T12:00:00Z');

test('chapter stats count learned, due, favorites and mastery', () => {
  const progress = {
    a: { reviews: 2, level: 4, nextReviewAt: now - 1, favorite: true },
    b: { reviews: 1, level: 2, nextReviewAt: now + 10_000 },
  };
  const result = chapterStats(chapters, cards, progress, now);
  assert.deepEqual(result[0], { chapterId: 'c1', total: 2, learned: 2, due: 1, favorites: 1, mastery: 60 });
  assert.deepEqual(result[1], { chapterId: 'c2', total: 1, learned: 0, due: 0, favorites: 0, mastery: 0 });
});

test('overall mastery is calibrated against the complete book and identifies the weakest learned chapter', () => {
  const progress = { a: { reviews: 1, level: 4 }, c: { reviews: 1, level: 1 } };
  const result = overallStats(chapters, cards, progress, now);
  assert.equal(result.learned, 2);
  assert.equal(result.mastery, 33);
  assert.equal(result.weakestChapterId, 'c2');
});

test('streak counts consecutive study days ending today or yesterday', () => {
  assert.equal(computeStreak(['2026-07-19', '2026-07-20', '2026-07-21', '2026-07-22'], '2026-07-22'), 4);
  assert.equal(computeStreak(['2026-07-19', '2026-07-20', '2026-07-21'], '2026-07-22'), 3);
  assert.equal(computeStreak(['2026-07-19'], '2026-07-22'), 0);
});
