import { cards, chapters } from './content.js';
import { resetScrollPosition } from './navigation.js';
import {
  addSession,
  createProgress,
  exportProgress,
  importProgress,
  loadProgress,
  recordStudyDay,
  saveProgress,
} from './progress.js';
import { buildQueue, reviewCard } from './scheduler.js';
import { overallStats } from './stats.js';
import { renderApp } from './views.js';

function dateKey(time = Date.now()) {
  const date = new Date(time);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function downloadJson(text) {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `一生物-必修一学习进度-${dateKey()}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function createApp(root, storage = globalThis.localStorage) {
  let state = {
    view: 'today',
    progress: loadProgress(storage),
    now: Date.now(),
    today: dateKey(),
    chapters,
    cards,
    chapterId: null,
    sectionId: null,
    query: '',
    filters: {},
    session: [],
    sessionIndex: 0,
    sessionRatings: [],
    sessionStartMastery: 0,
    sessionMode: 'mixed',
    revealed: false,
    sessionResult: null,
    openCards: new Set(),
    resetArmed: false,
    toast: '',
  };
  let toastTimer;

  function render(resetScroll = false) {
    state.now = Date.now();
    state.today = dateKey(state.now);
    root.innerHTML = renderApp(state);
    if (resetScroll) resetScrollPosition(globalThis.window);
  }

  function persist() {
    saveProgress(storage, state.progress);
  }

  function showToast(message) {
    state.toast = message;
    render();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      state.toast = '';
      render();
    }, 2200);
  }

  function fallbackQueue(options) {
    return cards
      .filter((card) => !options.chapterId || card.chapterId === options.chapterId)
      .filter((card) => !options.sectionId || card.sectionId === options.sectionId)
      .filter((card) => !options.favoritesOnly || state.progress.cards[card.id]?.favorite)
      .sort((a, b) => Number(state.progress.cards[a.id]?.level || 0) - Number(state.progress.cards[b.id]?.level || 0))
      .slice(0, options.limit);
  }

  function startSession(options = {}) {
    const settings = { now: Date.now(), limit: state.progress.settings.sessionSize, ...options };
    let session = buildQueue(cards, state.progress.cards, settings);
    if (!session.length) session = fallbackQueue(settings);
    state = {
      ...state,
      view: 'review',
      session,
      sessionIndex: 0,
      sessionRatings: [],
      sessionStartMastery: overallStats(chapters, cards, state.progress.cards, settings.now).mastery,
      sessionMode: settings.sectionId ? 'section' : settings.chapterId ? 'chapter' : settings.favoritesOnly ? 'favorites' : 'mixed',
      sectionId: settings.sectionId || null,
      chapterId: settings.chapterId || null,
      revealed: false,
      sessionResult: null,
      resetArmed: false,
    };
    render(true);
  }

  function finishSession() {
    const afterMastery = overallStats(chapters, cards, state.progress.cards, Date.now()).mastery;
    const ratings = state.sessionRatings;
    const result = {
      reviewed: ratings.length,
      remembered: ratings.filter((rating) => rating === 'good' || rating === 'easy').length,
      masteryDelta: Math.max(0, afterMastery - state.sessionStartMastery),
    };
    state.progress = addSession(state.progress, {
      date: dateKey(),
      reviewed: result.reviewed,
      remembered: result.remembered,
      mode: state.sessionMode,
    });
    persist();
    state.sessionResult = result;
    render(true);
  }

  function rateCurrent(rating) {
    if (!state.revealed) return;
    const card = state.session[state.sessionIndex];
    if (!card) return;
    const previous = state.progress.cards[card.id] || {};
    state.progress = {
      ...state.progress,
      cards: {
        ...state.progress.cards,
        [card.id]: reviewCard(previous, rating, Date.now()),
      },
    };
    state.progress = recordStudyDay(state.progress, dateKey());
    state.sessionRatings = [...state.sessionRatings, rating];

    if (rating === 'again' && state.session.filter((item) => item.id === card.id).length < 2) {
      state.session = [...state.session, card];
    }
    persist();

    if (state.sessionIndex + 1 >= state.session.length) {
      finishSession();
      return;
    }
    state.sessionIndex += 1;
    state.revealed = false;
    render();
  }

  function toggleFavorite(cardId) {
    const previous = state.progress.cards[cardId] || {};
    state.progress = {
      ...state.progress,
      cards: {
        ...state.progress.cards,
        [cardId]: { ...previous, favorite: !previous.favorite },
      },
    };
    persist();
    render();
  }

  root.addEventListener('click', (event) => {
    const target = event.target.closest('button, label');
    if (!target) return;

    if (target.dataset.view) {
      state.view = target.dataset.view;
      state.resetArmed = false;
      render(true);
      return;
    }
    if (target.dataset.startSession) {
      startSession();
      return;
    }
    if (target.dataset.startSection) {
      const sectionId = target.dataset.startSection;
      const chapterId = cards.find((card) => card.sectionId === sectionId)?.chapterId;
      startSession({ sectionId, chapterId });
      return;
    }
    if (target.dataset.openChapter) {
      state.view = 'chapters';
      state.chapterId = target.dataset.openChapter;
      render(true);
      requestAnimationFrame(() => document.querySelector('.chapter-block.is-selected')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return;
    }
    if (target.hasAttribute('data-reveal-answer')) {
      state.revealed = true;
      render();
      return;
    }
    if (target.dataset.rating) {
      rateCurrent(target.dataset.rating);
      return;
    }
    if (target.dataset.toggleFavorite) {
      toggleFavorite(target.dataset.toggleFavorite);
      return;
    }
    if (target.dataset.toggleCard) {
      const next = new Set(state.openCards);
      next.has(target.dataset.toggleCard) ? next.delete(target.dataset.toggleCard) : next.add(target.dataset.toggleCard);
      state.openCards = next;
      render();
      return;
    }
    if (target.hasAttribute('data-clear-filters')) {
      state.query = '';
      state.filters = {};
      render();
      return;
    }
    if (target.hasAttribute('data-export-progress')) {
      downloadJson(exportProgress(state.progress));
      showToast('学习进度已经导出');
      return;
    }
    if (target.hasAttribute('data-reset-progress')) {
      if (!state.resetArmed) {
        state.resetArmed = true;
        render();
      } else {
        state.progress = createProgress();
        persist();
        state.resetArmed = false;
        showToast('学习记录已重置，知识内容仍然保留');
      }
    }
  });

  root.addEventListener('input', (event) => {
    if (event.target.matches('[data-search-input]')) {
      state.query = event.target.value;
      render();
      requestAnimationFrame(() => {
        const input = root.querySelector('[data-search-input]');
        input?.focus();
        input?.setSelectionRange(state.query.length, state.query.length);
      });
    }
  });

  root.addEventListener('change', async (event) => {
    if (event.target.dataset.filter) {
      state.filters = { ...state.filters, [event.target.dataset.filter]: event.target.value || undefined };
      render();
      return;
    }
    if (event.target.matches('[data-import-progress]') && event.target.files?.[0]) {
      try {
        const text = await event.target.files[0].text();
        state.progress = importProgress(text);
        persist();
        showToast('学习进度已成功导入');
      } catch {
        showToast('导入失败：文件不是有效的一生物进度');
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (state.view !== 'review' || event.target.matches('input, textarea, select')) return;
    if (event.code === 'Space' && !state.revealed) {
      event.preventDefault();
      state.revealed = true;
      render();
    }
    const rating = { Digit1: 'again', Digit2: 'hard', Digit3: 'good', Digit4: 'easy' }[event.code];
    if (rating && state.revealed) rateCurrent(rating);
  });

  render();
  return { getState: () => state, startSession, render };
}
