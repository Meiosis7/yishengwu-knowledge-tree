import test from 'node:test';
import assert from 'node:assert/strict';

import { renderLessonFrameworkView } from '../src/lesson-framework-views.js';

const state = {
  selectedSectionId: 'c1s1',
  lessonFrameworkPhase: 'overview',
  lessonFrameworkIndex: 0,
  lessonFrameworkResponse: {},
  lessonFrameworkResult: null,
  lessonFrameworkFocus: 'cell-theory',
};

test('overview visibly compresses twelve learned points into three modules and one conclusion', () => {
  const html = renderLessonFrameworkView(state);

  assert.equal((html.match(/data-bridge-module/g) || []).length, 3);
  assert.equal((html.match(/data-bridge-point/g) || []).length, 12);
  assert.match(html, /框架不是新知识/);
  assert.match(html, /为什么细胞是生命活动的基本单位/);
  assert.match(html, /理论基础/);
  assert.match(html, /事实证据/);
  assert.match(html, /层次展开/);
  assert.match(html, /开始知识归位/);
});

test('focused source point explains its module, conclusion and exact boundary', () => {
  const html = renderLessonFrameworkView({ ...state, lessonFrameworkFocus: 'theory-builders' });

  assert.match(html, /建立者与研究对象/);
  assert.match(html, /动植物具有统一的细胞基础/);
  assert.match(html, /罗伯特·虎克/);
  assert.match(html, /这个知识点放在哪里/);
});
