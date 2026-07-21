function toDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function shiftDateKey(dateKey, days) {
  const date = new Date(`${dateKey}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toDateKey(date);
}

export function chapterStats(chapters, cards, progress = {}, now = Date.now()) {
  return chapters.map((chapter) => {
    const chapterCards = cards.filter((card) => card.chapterId === chapter.id);
    const learnedCards = chapterCards.filter((card) => Number(progress[card.id]?.reviews) > 0);
    const levelTotal = chapterCards.reduce((sum, card) => sum + Number(progress[card.id]?.level || 0), 0);
    return {
      chapterId: chapter.id,
      total: chapterCards.length,
      learned: learnedCards.length,
      due: learnedCards.filter((card) => Number(progress[card.id].nextReviewAt) <= now).length,
      favorites: chapterCards.filter((card) => progress[card.id]?.favorite).length,
      mastery: chapterCards.length ? Math.round((levelTotal / (chapterCards.length * 5)) * 100) : 0,
    };
  });
}

export function overallStats(chapters, cards, progress = {}, now = Date.now()) {
  const perChapter = chapterStats(chapters, cards, progress, now);
  const learnedCards = cards.filter((card) => Number(progress[card.id]?.reviews) > 0);
  const levelTotal = learnedCards.reduce((sum, card) => sum + Number(progress[card.id]?.level || 0), 0);
  const learnedChapters = perChapter.filter((entry) => entry.learned > 0);
  const weakest = learnedChapters.sort((a, b) => a.mastery - b.mastery)[0];

  return {
    total: cards.length,
    learned: learnedCards.length,
    due: perChapter.reduce((sum, entry) => sum + entry.due, 0),
    favorites: perChapter.reduce((sum, entry) => sum + entry.favorites, 0),
    mastery: learnedCards.length ? Math.round((levelTotal / (learnedCards.length * 5)) * 100) : 0,
    weakestChapterId: weakest?.chapterId,
    chapters: perChapter,
  };
}

export function computeStreak(studyDays = [], today = toDateKey(new Date())) {
  const days = new Set(studyDays);
  let cursor = days.has(today) ? today : shiftDateKey(today, -1);
  let streak = 0;

  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}
