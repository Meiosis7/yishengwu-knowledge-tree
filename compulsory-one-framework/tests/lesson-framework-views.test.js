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

test('classify explains why one source point belongs to a module', () => {
  const html = renderLessonFrameworkView({
    ...state,
    lessonFrameworkPhase: 'classify',
    lessonFrameworkResponse: { moduleId: 'cell-theory' },
    lessonFrameworkResult: { passed: true },
  });

  assert.match(html, /1 \/ 12/);
  assert.equal((html.match(/data-framework-module-choice/g) || []).length, 3);
  assert.match(html, /它是“动植物具有统一的细胞基础”的一个知识支点/);
});

test('connect makes the theory evidence levels main line explicit', () => {
  const html = renderLessonFrameworkView({ ...state, lessonFrameworkPhase: 'connect' });

  assert.equal((html.match(/data-framework-transition-choice/g) || []).length, 9);
  assert.match(html, /理论基础/);
  assert.match(html, /事实证据/);
  assert.match(html, /层次展开/);
  assert.match(html, /模块在整课中承担什么作用/);
});

test('failed connection offers a retry instead of a dead end', () => {
  const html = renderLessonFrameworkView({
    ...state,
    lessonFrameworkPhase: 'connect',
    lessonFrameworkResponse: { transitions: {} },
    lessonFrameworkResult: { passed: false },
  });

  assert.match(html, /data-action="retry-framework-connect"/);
  assert.doesNotMatch(html, /data-action="submit-framework-connect"/);
});

test('retell keeps three modules and twelve cues without full source explanations', () => {
  const html = renderLessonFrameworkView({ ...state, lessonFrameworkPhase: 'retell' });

  assert.equal((html.match(/data-framework-retell-module/g) || []).length, 3);
  assert.equal((html.match(/data-framework-retell-point/g) || []).length, 12);
  assert.doesNotMatch(html, /细胞学说主要由德国植物学家施莱登/);
  assert.match(html, /用框架讲清整节课/);
});

test('locate maps question cues to one module and exact knowledge points', () => {
  const html = renderLessonFrameworkView({
    ...state,
    lessonFrameworkPhase: 'locate',
    lessonFrameworkResponse: { moduleId: 'cell-theory', pointIds: ['theory-content', 'theory-history'] },
    lessonFrameworkResult: { passed: true },
  });

  assert.match(html, /魏尔肖/);
  assert.equal((html.match(/data-locate-module-choice/g) || []).length, 3);
  assert.equal((html.match(/data-locate-point-choice/g) || []).length, 12);
  assert.match(html, /题干线索/);
  assert.match(html, /理论建立过程/);
});

test('complete framework shows the final product and preserves both next paths', () => {
  const html = renderLessonFrameworkView({ ...state, lessonFrameworkPhase: 'complete' });

  assert.match(html, /本节框架已经成形/);
  assert.match(html, /继续搭建第一章框架/);
  assert.match(html, /进入记忆检查/);
});

test('every lesson framework phase can return to the activity menu', () => {
  for (const lessonFrameworkPhase of ['overview', 'classify', 'connect', 'retell', 'locate', 'complete']) {
    const html = renderLessonFrameworkView({ ...state, lessonFrameworkPhase });
    assert.match(html, /data-action="open-lesson-menu"/, `missing menu action in ${lessonFrameworkPhase}`);
  }
});
