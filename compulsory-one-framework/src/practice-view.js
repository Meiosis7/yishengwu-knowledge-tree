import { practiceQuestions } from './practice-data.js';

function esc(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderSummary(state) {
  const correct = state.practiceAnswers.filter((answer) => answer.passed).length;
  const wrongIds = new Set(state.practiceAnswers.filter((answer) => !answer.passed).map((answer) => answer.questionId));
  const weakQuestions = practiceQuestions.filter((question) => wrongIds.has(question.id));
  return `<section class="page practice-page practice-summary">
    <div class="eyebrow"><span></span> PRACTICE COMPLETE</div>
    <div class="practice-summary__score"><small>本轮完成</small><strong>${correct} / ${practiceQuestions.length}</strong><p>先用真实作答暴露问题，再回到对应知识点修补连接。</p></div>
    ${weakQuestions.length ? `<div class="practice-summary__weak"><h2>建议优先回看</h2>${weakQuestions.map((question) => `<button data-action="review-practice-section" data-section="${question.sectionId}"><div><span>${esc(question.chapterTitle)}</span><b>${esc(question.sectionTitle)}</b></div><ul>${question.knowledgePoints.map((point) => `<li>${esc(point)}</li>`).join('')}</ul><em>回看本节 →</em></button>`).join('')}</div>` : '<div class="practice-summary__clear"><b>六章主线已经很稳定</b><p>可以再做一轮，确认答案不是短时记忆。</p></div>'}
    <div class="practice-actions"><button class="button button--primary" data-action="restart-practice"><span>再做一轮</span><b>↻</b></button><button class="button button--ghost" data-action="go" data-view="learn">回到知识梳理</button></div>
  </section>`;
}

export function renderPracticeView(state) {
  const question = practiceQuestions[state.practiceIndex];
  if (!question) return renderSummary(state);

  const submitted = Boolean(state.practiceResult);
  const selected = state.practiceChoice;
  const correctOption = question.options.find((option) => option.id === question.answer);
  return `<section class="page practice-page">
    <div class="practice-head">
      <div><div class="eyebrow"><span></span> ACTIVE RECALL · ${String(state.practiceIndex + 1).padStart(2, '0')}</div><h1>先独立作答，再看知识关系</h1><p>${esc(question.chapterTitle)} · ${esc(question.sectionTitle)}</p></div>
      <div class="practice-progress"><b>${state.practiceIndex + 1}</b><span>/ ${practiceQuestions.length}</span></div>
    </div>
    <article class="practice-card">
      <span class="practice-card__type">单项选择题</span>
      <h2>${esc(question.stem)}</h2>
      <div class="practice-options">${question.options.map((option) => {
        const isSelected = selected === option.id;
        const isCorrect = submitted && option.id === question.answer;
        const isWrong = submitted && isSelected && option.id !== question.answer;
        return `<button data-practice-option data-action="choose-practice-answer" data-value="${option.id}" class="${isSelected ? 'is-selected' : ''} ${isCorrect ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}" ${submitted ? 'disabled' : ''}><span>${option.id}</span><b>${esc(option.label)}</b></button>`;
      }).join('')}</div>
      ${submitted ? '' : `<button class="button button--primary practice-submit" data-action="submit-practice-answer" ${selected ? '' : 'disabled'}><span>提交答案</span><b>→</b></button>`}
    </article>
    ${submitted ? `<section class="practice-feedback ${state.practiceResult.passed ? 'is-pass' : 'is-rebuild'}" role="status" aria-live="polite">
      <header><span>${state.practiceResult.passed ? '✓' : '↻'}</span><div><small>${state.practiceResult.passed ? '回答正确' : '这道题需要重建'}</small><h2>正确答案：${question.answer} · ${esc(correctOption?.label)}</h2></div></header>
      <div class="practice-feedback__grid">
        <article><small>答案解析</small><p>${esc(question.explanation)}</p></article>
        <article><small>考查知识点</small><ul>${question.knowledgePoints.map((point) => `<li>${esc(point)}</li>`).join('')}</ul></article>
        <article><small>知识关系</small><p>${esc(question.frameworkRelation)}</p></article>
        <article class="practice-feedback__trap"><small>易错边界</small><p>${esc(question.trap)}</p></article>
      </div>
      <div class="practice-actions"><button class="button button--ghost" data-action="review-practice-knowledge">回看对应知识</button><button class="button button--primary" data-action="next-practice-question"><span>${state.practiceIndex + 1 === practiceQuestions.length ? '查看本轮结果' : '下一题'}</span><b>→</b></button></div>
    </section>` : ''}
  </section>`;
}
