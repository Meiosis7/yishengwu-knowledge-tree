import test from 'node:test';
import assert from 'node:assert/strict';

import { buildQueue, reviewCard } from '../src/scheduler.js';

const MINUTE = 60_000;
const DAY = 86_400_000;
const now = Date.parse('2026-07-22T00:00:00Z');

test('again schedules ten minutes, resets streak and records a lapse', () => {
  const next = reviewCard({ level: 3, streak: 4, reviews: 6, lapses: 1 }, 'again', now);
  assert.equal(next.nextReviewAt, now + 10 * MINUTE);
  assert.equal(next.streak, 0);
  assert.equal(next.reviews, 7);
  assert.equal(next.lapses, 2);
  assert.equal(next.level, 2);
});

test('hard, good and easy create progressively longer intervals', () => {
  const previous = { level: 1, streak: 1 };
  const hard = reviewCard(previous, 'hard', now);
  const good = reviewCard(previous, 'good', now);
  const easy = reviewCard(previous, 'easy', now);
  assert.equal(hard.nextReviewAt, now + DAY);
  assert.equal(good.nextReviewAt, now + 7 * DAY);
  assert.ok(easy.nextReviewAt > good.nextReviewAt);
});

test('review rejects an unknown rating', () => {
  assert.throws(() => reviewCard({}, 'perfect', now), /rating/i);
});

test('queue puts due cards before unseen cards and excludes future cards', () => {
  const cards = [
    { id: 'future', chapterId: 'c1', importance: 'core' },
    { id: 'new', chapterId: 'c2', importance: 'core' },
    { id: 'due-later', chapterId: 'c1', importance: 'important' },
    { id: 'due-first', chapterId: 'c2', importance: 'important' },
  ];
  const progress = {
    future: { reviews: 2, nextReviewAt: now + DAY },
    'due-later': { reviews: 2, nextReviewAt: now - MINUTE },
    'due-first': { reviews: 2, nextReviewAt: now - DAY },
  };
  assert.deepEqual(buildQueue(cards, progress, { now, limit: 3 }).map((card) => card.id), ['due-first', 'due-later', 'new']);
});

test('chapter queue only includes selected chapter and interleaves mixed chapters', () => {
  const cards = [
    { id: 'a', chapterId: 'c1', importance: 'core' },
    { id: 'b', chapterId: 'c1', importance: 'core' },
    { id: 'c', chapterId: 'c2', importance: 'core' },
    { id: 'd', chapterId: 'c2', importance: 'core' },
  ];
  assert.deepEqual(buildQueue(cards, {}, { now, limit: 4, chapterId: 'c1' }).map((card) => card.id), ['a', 'b']);
  assert.deepEqual(buildQueue(cards, {}, { now, limit: 4 }).map((card) => card.chapterId), ['c1', 'c2', 'c1', 'c2']);
});
