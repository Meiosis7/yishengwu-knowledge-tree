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
