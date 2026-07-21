import test from 'node:test';
import assert from 'node:assert/strict';

import { cards, chapters, getChapter, getSection } from '../src/content.js';
import { validateContent } from '../src/content-validation.js';

test('covers six chapters, nineteen sections and at least 160 cards', () => {
  assert.equal(chapters.length, 6);
  assert.equal(chapters.flatMap((chapter) => chapter.sections).length, 19);
  assert.ok(cards.length >= 160);
  assert.deepEqual(validateContent(chapters, cards), []);
});

test('every section has a balanced memory set', () => {
  for (const section of chapters.flatMap((chapter) => chapter.sections)) {
    const sectionCards = cards.filter((card) => card.sectionId === section.id);
    assert.ok(sectionCards.length >= 7, `${section.title} should have at least seven cards`);
    assert.ok(sectionCards.some((card) => card.type === 'recall'));
    assert.ok(sectionCards.some((card) => ['judge', 'compare', 'sequence'].includes(card.type)));
  }
});

test('chapter and section lookups expose curriculum metadata', () => {
  assert.equal(getChapter('c5').title, '细胞的能量供应和利用');
  assert.equal(getSection('5-4').title, '光合作用与能量转化');
  assert.equal(getSection('missing'), undefined);
});

test('card ids are unique and required fields are nonempty', () => {
  assert.equal(new Set(cards.map((card) => card.id)).size, cards.length);
  for (const card of cards) {
    assert.ok(card.prompt.trim());
    assert.ok(card.answer.trim());
    assert.ok(card.keywords.length > 0);
    assert.ok(['recall', 'cloze', 'judge', 'compare', 'sequence'].includes(card.type));
  }
});
