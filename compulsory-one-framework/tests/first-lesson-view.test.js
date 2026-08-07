import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrameworkProgress } from '../src/progress.js';
import { renderLearnView } from '../src/lesson-views.js';

const state = {
  selectedSectionId: 'c1s1',
  lessonScreen: 'lesson',
  lessonPhase: 'study',
  reciteIndex: 0,
  answerRevealed: false,
  recallMarks: {},
  progress: createFrameworkProgress(),
};

test('first lesson visibly teaches three modules and twelve precise points', () => {
  const html = renderLearnView(state);

  assert.equal((html.match(/data-deep-module/g) || []).length, 3);
  assert.equal((html.match(/data-deep-point/g) || []).length, 12);
  assert.match(html, /本节只解决三个问题/);
  assert.match(html, /细胞是一个有机体/);
  assert.match(html, /细胞和细胞产物/);
  assert.match(html, /开始背诵12个知识点/);
});

test('first lesson includes scientific history, life evidence and level comparison', () => {
  const html = renderLearnView(state);

  for (const fact of [
    '维萨里', '罗伯特·虎克', '施莱登', '魏尔肖',
    'HIV', '草履虫', '受精卵',
    '细胞、组织、器官、系统、个体、种群、群落、生态系统',
    '冷箭竹', '大熊猫', '植物没有系统层次',
  ]) {
    assert.match(html, new RegExp(fact), `missing ${fact}`);
  }
  assert.match(html, /class="science-timeline/);
  assert.match(html, /class="life-evidence/);
  assert.match(html, /class="level-comparison/);
});

test('each module ends with a standard recitation and explicit traps', () => {
  const html = renderLearnView(state);

  assert.equal((html.match(/class="recitation-script/g) || []).length, 3);
  assert.equal((html.match(/class="trap-list/g) || []).length, 3);
  assert.ok((html.match(/data-module-trap/g) || []).length >= 9);
});

test('first lesson recitation asks twelve precise questions and hides the answer', () => {
  const html = renderLearnView({ ...state, lessonPhase: 'recite' });

  assert.match(html, /1 \/ 12/);
  assert.match(html, /细胞学说主要由谁建立/);
  assert.match(html, /建立者与研究对象/);
  assert.doesNotMatch(html, /data-recall-answer/);
});

test('revealed first lesson recall includes the exact answer and error boundary', () => {
  const html = renderLearnView({ ...state, lessonPhase: 'recite', answerRevealed: true });

  assert.match(html, /data-recall-answer/);
  assert.match(html, /德国植物学家施莱登/);
  assert.match(html, /罗伯特·虎克发现并命名/);
  assert.match(html, /核对易错边界/);
});

test('first lesson retell is organized into three modules and twelve keywords', () => {
  const html = renderLearnView({ ...state, lessonPhase: 'retell' });

  assert.equal((html.match(/data-retell-module/g) || []).length, 3);
  assert.equal((html.match(/data-retell-keyword/g) || []).length, 12);
  assert.match(html, /细胞学说/);
  assert.match(html, /生命活动离不开细胞/);
  assert.match(html, /生命系统的结构层次/);
});

test('every first lesson learning screen can return to the activity menu', () => {
  for (const lessonPhase of ['study', 'recite', 'retell', 'complete']) {
    const html = renderLearnView({ ...state, lessonPhase });
    assert.match(html, /data-action="open-lesson-menu"/, `missing menu action in ${lessonPhase}`);
  }
});
