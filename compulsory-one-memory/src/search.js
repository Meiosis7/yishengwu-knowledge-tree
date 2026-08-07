function matchesStatus(card, status, progress) {
  const item = progress[card.id];
  if (!status || status === 'all') return true;
  if (status === 'learned') return Number(item?.reviews) > 0;
  if (status === 'unseen') return !Number(item?.reviews);
  if (status === 'favorite') return Boolean(item?.favorite);
  if (status === 'weak') return Number(item?.reviews) > 0 && Number(item?.level || 0) < 2.5;
  return true;
}

export function searchCards(cards, query = '', filters = {}, progress = {}) {
  const needle = query.trim().toLocaleLowerCase('zh-CN');
  return cards.filter((card) => {
    if (filters.chapterId && card.chapterId !== filters.chapterId) return false;
    if (filters.sectionId && card.sectionId !== filters.sectionId) return false;
    if (filters.type && card.type !== filters.type) return false;
    if (filters.importance && card.importance !== filters.importance) return false;
    if (!matchesStatus(card, filters.status, progress)) return false;
    if (!needle) return true;
    const searchable = [card.prompt, card.answer, card.trap, ...card.tags, ...card.keywords]
      .join(' ')
      .toLocaleLowerCase('zh-CN');
    return searchable.includes(needle);
  });
}
