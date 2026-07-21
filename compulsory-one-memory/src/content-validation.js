const REQUIRED_CARD_FIELDS = ['id', 'chapterId', 'sectionId', 'type', 'prompt', 'answer', 'keywords', 'trap', 'tags', 'importance'];

export function validateContent(chapters, cards) {
  const errors = [];
  const chapterIds = new Set(chapters.map((chapter) => chapter.id));
  const sections = chapters.flatMap((chapter) => chapter.sections.map((section) => ({ ...section, chapterId: chapter.id })));
  const sectionIds = new Set(sections.map((section) => section.id));
  const cardIds = new Set();

  if (chapters.length !== 6) errors.push('chapter-count');
  if (sectionIds.size !== 19) errors.push('section-count');
  if (cards.length < 160) errors.push('card-count');

  for (const section of sections) {
    const sectionCards = cards.filter((card) => card.sectionId === section.id);
    if (sectionCards.length < 7) errors.push(`thin-section:${section.id}`);
  }

  for (const card of cards) {
    if (cardIds.has(card.id)) errors.push(`duplicate:${card.id}`);
    cardIds.add(card.id);
    if (!chapterIds.has(card.chapterId) || !sectionIds.has(card.sectionId)) errors.push(`orphan:${card.id}`);
    if (REQUIRED_CARD_FIELDS.some((field) => card[field] == null || card[field] === '')) errors.push(`incomplete:${card.id}`);
    if (!Array.isArray(card.keywords) || !card.keywords.length) errors.push(`keywords:${card.id}`);
  }

  return [...new Set(errors)];
}
