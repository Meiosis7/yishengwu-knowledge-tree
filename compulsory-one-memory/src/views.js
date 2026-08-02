import { getChapter, getSection } from './content.js';
import { searchCards } from './search.js';
import { buildQueue } from './scheduler.js';
import { chapterStats, computeStreak, overallStats } from './stats.js';

const TYPE_LABELS = {
  recall: '主动回忆',
  cloze: '关键词填空',
  judge: '正误辨析',
  compare: '易混对比',
  sequence: '过程链',
};

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function icon(name) {
  const paths = {
    today: '<path d="M4 8h16M7 3v3m10-3v3M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Zm3 7h3v3H8z"/>',
    chapters: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5Zm16 0A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5Z"/>',
    library: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    spark: '<path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8Z"/>',
    heart: '<path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  };
  return `<svg aria-hidden="true" viewBox="0 0 24 24">${paths[name] || paths.spark}</svg>`;
}

function nav(view) {
  const recitationViews = new Set(['today', 'chapters', 'review', 'library', 'profile']);
  const items = [
    ['knowledge', '学知识', 'chapters', '../compulsory-one-framework/'],
    ['today', '背诵', 'today'],
    ['practice', '做题', 'library', '../compulsory-one-framework/?view=practice'],
    ['mine', '我的', 'profile', '../compulsory-one-framework/?view=mine'],
  ];
  return items.map(([id, label, glyph, href]) => href ? `
    <a class="nav-item" href="${href}">
      ${icon(glyph)}<span>${label}</span>
    </a>` : `
    <button class="nav-item ${id === 'today' && recitationViews.has(view) ? 'is-active' : ''}" data-view="${id}" aria-current="${id === 'today' && recitationViews.has(view) ? 'page' : 'false'}">
      ${icon(glyph)}<span>${label}</span>
    </button>`).join('');
}

function ring(value, label, color = '#b8ff65') {
  return `<div class="mastery-ring" style="--value:${value};--ring:${color}" role="img" aria-label="${label} ${value}%">
    <div><strong>${value}<small>%</small></strong><span>${label}</span></div>
  </div>`;
}

function chapterCards(state, stats) {
  return state.chapters.map((chapter, index) => {
    const entry = stats.find((item) => item.chapterId === chapter.id);
    return `<button class="chapter-orbit-card" data-chapter-card data-open-chapter="${chapter.id}" style="--chapter:${chapter.color};--delay:${index * 0.05}s">
      <span class="chapter-number">0${chapter.number}</span>
      <span class="chapter-copy"><strong>${escapeHtml(chapter.title)}</strong><small>${escapeHtml(chapter.subtitle)}</small></span>
      <span class="chapter-score"><b>${entry.mastery}%</b><i style="--progress:${entry.mastery}%"></i></span>
    </button>`;
  }).join('');
}

function renderToday(state) {
  const stats = overallStats(state.chapters, state.cards, state.progress.cards, state.now);
  const streak = computeStreak(state.progress.studyDays, state.today);
  const queue = buildQueue(state.cards, state.progress.cards, { now: state.now, limit: state.progress.settings.sessionSize });
  const todayCount = queue.length;
  const weakest = state.chapters.find((chapter) => chapter.id === stats.weakestChapterId);

  return `<section class="page today-page" aria-labelledby="today-title">
    <header class="page-heading today-heading">
      <div><p class="eyebrow"><span></span> ACTIVE RECALL LAB</p><h1 id="today-title">今天，唤醒哪些记忆？</h1><p>不是再读一遍。先想，再看答案，让知识真正留下来。</p></div>
      <div class="date-stamp"><b>${state.today.slice(5).replace('-', '.')}</b><span>MEMORY LOG</span></div>
    </header>

    <div class="hero-grid">
      <article class="mission-card">
        <div class="cell-window" aria-hidden="true"><i></i><i></i><i></i><i></i><span>DNA</span></div>
        <div class="mission-copy">
          <p class="eyebrow light">TODAY'S MISSION</p>
          <h2>${todayCount || 12} 张卡片<br><em>约 ${Math.max(6, Math.ceil((todayCount || 12) * 0.7))} 分钟</em></h2>
          <p>${stats.due ? `其中 ${stats.due} 张记忆已经到期，优先把它们捞回来。` : '今天从核心知识开始，系统会自动交错六章内容。'}</p>
          <button class="primary-action" data-start-session="mixed"><span>开始今日复习</span>${icon('arrow')}</button>
          <small>答案默认隐藏 · 每次评分立即保存</small>
          <a class="knowledge-link" href="../compulsory-one-framework/">回到知识学习 ${icon('arrow')}</a>
        </div>
      </article>

      <article class="pulse-card">
        <div class="pulse-top"><span>记忆脉冲</span><b>${streak} DAYS</b></div>
        ${ring(stats.mastery, '总掌握')}
        <dl><div><dt>${stats.learned}</dt><dd>已启动</dd></div><div><dt>${stats.due}</dt><dd>待复习</dd></div><div><dt>${stats.favorites}</dt><dd>已收藏</dd></div></dl>
        <p>${weakest ? `当前薄弱区：${escapeHtml(weakest.title)}` : '完成第一轮后，这里会显示你的薄弱章节。'}</p>
      </article>
    </div>

    <div class="section-title"><div><p class="eyebrow">CURRICULUM ATLAS</p><h2>六章记忆地图</h2></div><button class="text-action" data-view="chapters">查看全部 19 节 ${icon('arrow')}</button></div>
    <div class="chapter-orbit">${chapterCards(state, stats.chapters)}</div>

    <div class="memory-principles">
      <div><span>01</span><strong>先回忆</strong><p>答案先隐藏，迫使大脑提取。</p></div>
      <div><span>02</span><strong>再校准</strong><p>用四级评分识别真实掌握度。</p></div>
      <div><span>03</span><strong>隔天再见</strong><p>在快忘时出现，而不是反复刷熟。</p></div>
    </div>
  </section>`;
}

function renderChapters(state) {
  const stats = chapterStats(state.chapters, state.cards, state.progress.cards, state.now);
  return `<section class="page chapters-page" aria-labelledby="chapters-title">
    <header class="page-heading"><div><p class="eyebrow"><span></span> COMPLETE ATLAS</p><h1 id="chapters-title">必修一 · 全部章节</h1><p>六章十九节，171 张知识卡。按课推进，也可以随时专项复习。</p></div><button class="soft-action" data-start-session="mixed">混合复习 12 张</button></header>
    <div class="chapter-ledger">${state.chapters.map((chapter) => {
      const entry = stats.find((item) => item.chapterId === chapter.id);
      const isSelected = state.chapterId === chapter.id;
      return `<article class="chapter-block ${isSelected ? 'is-selected' : ''}" style="--chapter:${chapter.color}">
        <div class="chapter-block-head">
          <div class="big-index">0${chapter.number}</div>
          <div><p>CHAPTER ${String(chapter.number).padStart(2, '0')}</p><h2>${escapeHtml(chapter.title)}</h2><span>${escapeHtml(chapter.subtitle)}</span></div>
          ${ring(entry.mastery, '掌握', chapter.color)}
        </div>
        <div class="section-list">${chapter.sections.map((section, sectionIndex) => {
          const count = state.cards.filter((card) => card.sectionId === section.id).length;
          const learned = state.cards.filter((card) => card.sectionId === section.id && state.progress.cards[card.id]?.reviews).length;
          return `<div class="section-row" data-section-id="${section.id}">
            <span class="section-index">${chapter.number}.${sectionIndex + 1}</span>
            <button class="section-name" data-start-section="${section.id}"><strong>${escapeHtml(section.title)}</strong><small>${learned}/${count} 张已启动</small></button>
            <button class="section-go" data-start-section="${section.id}" aria-label="复习${escapeHtml(section.title)}">${icon('arrow')}</button>
          </div>`;
        }).join('')}</div>
      </article>`;
    }).join('')}</div>
  </section>`;
}

function renderReview(state) {
  if (state.sessionResult) {
    const rememberedRate = state.sessionResult.reviewed ? Math.round((state.sessionResult.remembered / state.sessionResult.reviewed) * 100) : 0;
    return `<section class="page review-page session-complete">
      <div class="complete-orbit"><i></i><span>${icon('spark')}</span></div>
      <p class="eyebrow">SESSION COMPLETE</p><h1>本轮完成</h1><p>这不是“看完”，而是完成了一次真正的记忆提取。</p>
      <div class="complete-stats"><div><strong>${state.sessionResult.reviewed}</strong><span>完成卡片</span></div><div><strong>${rememberedRate}%</strong><span>记得 / 秒答</span></div><div><strong>+${state.sessionResult.masteryDelta}%</strong><span>掌握变化</span></div></div>
      <div class="complete-actions"><button class="primary-action" data-start-session="mixed"><span>继续一轮</span>${icon('arrow')}</button><button class="soft-action" data-view="today">回到今日</button></div>
    </section>`;
  }

  const card = state.session[state.sessionIndex];
  if (!card) return `<section class="page review-page empty-review"><h1>今天没有到期卡片</h1><p>可以进入章节做专项复习，或从收藏知识中再练一轮。</p><button class="primary-action" data-view="chapters">选择章节</button></section>`;

  const chapter = getChapter(card.chapterId);
  const section = getSection(card.sectionId);
  const progress = state.progress.cards[card.id] || {};
  const step = state.sessionIndex + 1;
  const total = state.session.length;
  return `<section class="page review-page" aria-labelledby="review-title">
    <header class="review-header">
      <button class="back-action" data-view="today">← 退出并保存</button>
      <div class="review-progress"><span style="--progress:${Math.round(step / total * 100)}%"></span><b>${step}</b><small>/ ${total}</small></div>
      <button class="favorite-action ${progress.favorite ? 'is-favorite' : ''}" data-toggle-favorite="${card.id}" aria-label="${progress.favorite ? '取消收藏' : '收藏'}">${icon('heart')}</button>
    </header>
    <div class="review-stage" style="--chapter:${chapter.color}">
      <div class="card-meta"><span>${TYPE_LABELS[card.type]}</span><b>${chapter.number}.${chapter.sections.findIndex((item) => item.id === section.id) + 1}</b><small>${escapeHtml(section.title)}</small></div>
      <article class="memory-card ${state.revealed ? 'is-revealed' : ''}">
        <div class="memory-card-mark"><span>YISHENGWU</span><b>${card.importance === 'core' ? '核心' : card.importance === 'important' ? '重要' : '拓展'}</b></div>
        <h1 id="review-title">${escapeHtml(card.prompt)}</h1>
        ${state.revealed ? `<div class="answer-zone"><p class="answer-label">标准表达</p><div class="answer-text">${escapeHtml(card.answer)}</div><div class="keyword-strip"><span>关键词</span>${card.keywords.map((keyword) => `<b>${escapeHtml(keyword)}</b>`).join('')}</div><div class="trap-note"><span>!</span><div><strong>易错提醒</strong><p>${escapeHtml(card.trap)}</p></div></div></div>` : `<div class="recall-space"><span></span><p>先在脑中完整说一遍<br><small>不要急着翻面，努力提取本身就在加深记忆</small></p></div>`}
      </article>
      ${state.revealed ? `<div class="rating-panel"><p>刚才回忆得怎么样？</p><div class="rating-grid"><button data-rating="again"><b>1</b><strong>忘了</strong><small>10 分钟</small></button><button data-rating="hard"><b>2</b><strong>模糊</strong><small>1 天</small></button><button data-rating="good"><b>3</b><strong>记得</strong><small>按节奏</small></button><button data-rating="easy"><b>4</b><strong>秒答</strong><small>拉长间隔</small></button></div></div>` : `<button class="reveal-action" data-reveal-answer><span>想好了吗？查看答案</span><small>Space</small></button>`}
    </div>
  </section>`;
}

function renderLibrary(state) {
  const results = searchCards(state.cards, state.query, state.filters, state.progress.cards);
  const shown = results.slice(0, 36);
  return `<section class="page library-page" aria-labelledby="library-title">
    <header class="page-heading"><div><p class="eyebrow"><span></span> KNOWLEDGE ARCHIVE</p><h1 id="library-title">全部知识档案</h1><p>搜索问题、答案、关键词和易错提醒。答案仍然默认折叠。</p></div><div class="archive-count"><strong>${results.length}</strong><span>张匹配卡片</span></div></header>
    <div class="search-console"><label><span>${icon('library')}</span><input type="search" value="${escapeHtml(state.query)}" placeholder="搜索：质壁分离、ATP、细胞核……" data-search-input></label><div class="filter-row">
      <select data-filter="chapterId" aria-label="按章节筛选"><option value="">全部章节</option>${state.chapters.map((chapter) => `<option value="${chapter.id}" ${state.filters.chapterId === chapter.id ? 'selected' : ''}>第${chapter.number}章 ${escapeHtml(chapter.title)}</option>`).join('')}</select>
      <select data-filter="type" aria-label="按卡型筛选"><option value="">全部卡型</option>${Object.entries(TYPE_LABELS).map(([value, label]) => `<option value="${value}" ${state.filters.type === value ? 'selected' : ''}>${label}</option>`).join('')}</select>
      <select data-filter="status" aria-label="按状态筛选"><option value="">全部状态</option><option value="unseen" ${state.filters.status === 'unseen' ? 'selected' : ''}>未学习</option><option value="learned" ${state.filters.status === 'learned' ? 'selected' : ''}>已学习</option><option value="weak" ${state.filters.status === 'weak' ? 'selected' : ''}>薄弱</option><option value="favorite" ${state.filters.status === 'favorite' ? 'selected' : ''}>收藏</option></select>
      <button data-clear-filters>清除筛选</button>
    </div></div>
    ${shown.length ? `<div class="archive-grid">${shown.map((card) => {
      const chapter = getChapter(card.chapterId);
      const section = getSection(card.sectionId);
      const open = state.openCards?.has(card.id);
      return `<article class="archive-card ${open ? 'is-open' : ''}" style="--chapter:${chapter.color}"><div class="archive-meta"><span>${TYPE_LABELS[card.type]}</span><b>${escapeHtml(section.title)}</b></div><h2>${escapeHtml(card.prompt)}</h2>${open ? `<div class="archive-answer"><p>${escapeHtml(card.answer)}</p><small>易错：${escapeHtml(card.trap)}</small></div>` : ''}<div class="archive-actions"><button data-toggle-card="${card.id}">${open ? '收起答案' : '展开答案'}</button><button class="mini-heart ${state.progress.cards[card.id]?.favorite ? 'is-favorite' : ''}" data-toggle-favorite="${card.id}" aria-label="收藏">${icon('heart')}</button></div></article>`;
    }).join('')}</div>${results.length > shown.length ? `<p class="result-note">当前显示前 ${shown.length} 张，继续缩小关键词可更快定位。</p>` : ''}` : `<div class="empty-state"><div class="empty-cell"></div><h2>没有找到“${escapeHtml(state.query)}”</h2><p>试试更短的关键词，或清除章节与卡型筛选。</p><button class="soft-action" data-clear-filters>清除筛选</button></div>`}
  </section>`;
}

function renderProfile(state) {
  const stats = overallStats(state.chapters, state.cards, state.progress.cards, state.now);
  const streak = computeStreak(state.progress.studyDays, state.today);
  return `<section class="page profile-page" aria-labelledby="profile-title">
    <header class="page-heading"><div><p class="eyebrow"><span></span> MEMORY RECORD</p><h1 id="profile-title">我的记忆档案</h1><p>数据来自真实回忆评分，不以“是否看过”冒充掌握。</p></div></header>
    <div class="profile-hero"><div class="profile-emblem"><span>Y</span><i></i></div><div><p>LEARNER 001</p><h2>必修一记忆训练中</h2><span>连续 ${streak} 天 · 累计 ${state.progress.sessions.reduce((sum, item) => sum + (item.reviewed || 0), 0)} 次回忆</span></div>${ring(stats.mastery, '已掌握')}</div>
    <div class="metric-grid"><article><span>已启动</span><strong>${stats.learned}<small>/ ${stats.total}</small></strong><i style="--progress:${Math.round(stats.learned / stats.total * 100)}%"></i></article><article><span>今日到期</span><strong>${stats.due}</strong><p>越及时完成，遗忘成本越低</p></article><article><span>收藏知识</span><strong>${stats.favorites}</strong><p>可在知识库筛选后专项复习</p></article><article><span>学习天数</span><strong>${state.progress.studyDays.length}</strong><p>连续记录比单次刷量更重要</p></article></div>
    <div class="profile-columns"><article class="chapter-health"><div class="section-title"><div><p class="eyebrow">CHAPTER HEALTH</p><h2>章节掌握度</h2></div></div>${stats.chapters.map((entry) => { const chapter = getChapter(entry.chapterId); return `<div class="health-row"><span style="--chapter:${chapter.color}">0${chapter.number}</span><div><strong>${escapeHtml(chapter.title)}</strong><i style="--progress:${entry.mastery}%;--chapter:${chapter.color}"></i></div><b>${entry.mastery}%</b></div>`; }).join('')}</article>
    <article class="data-panel"><p class="eyebrow">LOCAL DATA</p><h2>数据与备份</h2><p>学习记录只保存在这台设备。建议定期导出备份。</p><button class="data-action" data-export-progress>导出学习进度 <span>JSON</span></button><label class="data-action">导入进度 <span>选择文件</span><input type="file" accept="application/json" data-import-progress></label><div class="danger-zone"><button data-reset-progress>${state.resetArmed ? '再次点击，确认清空' : '重置学习记录'}</button><small>${state.resetArmed ? '此操作不可恢复' : '需要二次确认，不影响知识内容'}</small></div></article></div>
  </section>`;
}

export function renderApp(state) {
  const content = {
    today: renderToday,
    chapters: renderChapters,
    review: renderReview,
    library: renderLibrary,
    profile: renderProfile,
  }[state.view]?.(state) || renderToday(state);

  return `<div class="app-shell ${state.view === 'review' ? 'is-reviewing' : ''}">
    <aside class="side-rail"><button class="brand" data-view="today"><span class="brand-cell"><i></i><b>一</b></span><span><strong>一生物</strong><small>MEMORY LAB</small></span></button><nav aria-label="主导航">${nav(state.view)}</nav><div class="rail-foot"><span class="live-dot"></span><p><b>必修 1</b><small>171 CARDS · OFFLINE</small></p></div></aside>
    <main>${content}</main>
    <nav class="mobile-nav" aria-label="移动端主导航">${nav(state.view)}</nav>
    <div class="toast" role="status" aria-live="polite">${escapeHtml(state.toast || '')}</div>
  </div>`;
}
