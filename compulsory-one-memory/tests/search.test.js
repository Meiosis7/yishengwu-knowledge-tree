import test from 'node:test';
import assert from 'node:assert/strict';

import { cards } from '../src/content.js';
import { searchCards } from '../src/search.js';

test('searches prompts, answers, tags and traps', () => {
  assert.ok(searchCards(cards, '质壁分离').length > 0);
  assert.ok(searchCards(cards, '成熟红细胞').length > 0);
  assert.ok(searchCards(cards, '赤道板').length > 0);
  assert.ok(searchCards(cards, '教材重点').length > 0);
});

test('filters by chapter, section, type and importance', () => {
  assert.ok(searchCards(cards, '', { chapterId: 'c4' }).every((card) => card.chapterId === 'c4'));
  assert.ok(searchCards(cards, '', { sectionId: '5-4' }).every((card) => card.sectionId === '5-4'));
  assert.ok(searchCards(cards, '', { type: 'judge' }).every((card) => card.type === 'judge'));
  assert.ok(searchCards(cards, '', { importance: 'core' }).every((card) => card.importance === 'core'));
});

test('filters learned, unseen and favorite cards from progress', () => {
  const [learned, favorite, unseen] = cards;
  const progress = {
    [learned.id]: { reviews: 1, level: 2 },
    [favorite.id]: { reviews: 2, favorite: true, level: 3 },
  };
  assert.ok(searchCards(cards, '', { status: 'learned' }, progress).some((card) => card.id === learned.id));
  assert.ok(searchCards(cards, '', { status: 'unseen' }, progress).some((card) => card.id === unseen.id));
  assert.deepEqual(searchCards(cards, '', { status: 'favorite' }, progress).map((card) => card.id), [favorite.id]);
});
