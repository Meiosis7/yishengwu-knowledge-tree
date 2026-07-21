const DAY = 86_400_000;
const GOOD_DAYS = [1, 3, 7, 14, 30, 60];
const RATINGS = new Set(['again', 'hard', 'good', 'easy']);

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function reviewCard(previous = {}, rating, now = Date.now()) {
  if (!RATINGS.has(rating)) throw new TypeError(`Unknown rating: ${rating}`);

  const priorStreak = Number(previous.streak) || 0;
  const streak = rating === 'again' ? 0 : priorStreak + 1;
  let interval;

  if (rating === 'again') interval = 10 * 60_000;
  if (rating === 'hard') interval = DAY;
  if (rating === 'good') interval = GOOD_DAYS[Math.min(streak, GOOD_DAYS.length - 1)] * DAY;
  if (rating === 'easy') interval = [...GOOD_DAYS, 90][Math.min(streak + 1, GOOD_DAYS.length)] * DAY;

  const levelDelta = { again: -1, hard: 0.3, good: 0.8, easy: 1.2 }[rating];
  return {
    ...previous,
    level: clamp(Number((Number(previous.level || 0) + levelDelta).toFixed(1)), 0, 5),
    streak,
    reviews: (Number(previous.reviews) || 0) + 1,
    lapses: (Number(previous.lapses) || 0) + (rating === 'again' ? 1 : 0),
    lastRating: rating,
    lastReviewedAt: now,
    nextReviewAt: now + interval,
  };
}

function interleaveByChapter(cards) {
  const groups = new Map();
  for (const card of cards) {
    if (!groups.has(card.chapterId)) groups.set(card.chapterId, []);
    groups.get(card.chapterId).push(card);
  }

  const result = [];
  while ([...groups.values()].some((group) => group.length)) {
    for (const group of groups.values()) {
      if (group.length) result.push(group.shift());
    }
  }
  return result;
}

export function buildQueue(cards, progress = {}, options = {}) {
  const { now = Date.now(), limit = 12, chapterId, sectionId, favoritesOnly = false } = options;
  const eligible = cards.filter((card) => {
    const item = progress[card.id];
    if (chapterId && card.chapterId !== chapterId) return false;
    if (sectionId && card.sectionId !== sectionId) return false;
    if (favoritesOnly && !item?.favorite) return false;
    return !item?.reviews || Number(item.nextReviewAt) <= now;
  });

  const due = eligible
    .filter((card) => progress[card.id]?.reviews)
    .sort((a, b) => Number(progress[a.id].nextReviewAt) - Number(progress[b.id].nextReviewAt));
  const importanceRank = { core: 0, important: 1, extend: 2 };
  const unseen = eligible
    .filter((card) => !progress[card.id]?.reviews)
    .sort((a, b) => (importanceRank[a.importance] ?? 3) - (importanceRank[b.importance] ?? 3));

  return [...due, ...interleaveByChapter(unseen)].slice(0, limit);
}
