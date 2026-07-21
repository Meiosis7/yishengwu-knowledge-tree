import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildTasks,
  frameworkChapters,
  frameworkEdges,
  frameworkNodes,
  getNode,
} from '../src/framework-data.js';
import { validateFramework } from '../src/framework-validation.js';

test('covers six chapters and nineteen sections without isolated nodes', () => {
  assert.equal(frameworkChapters.length, 6);
  assert.equal(new Set(frameworkNodes.map((node) => node.sectionId)).size, 19);
  assert.ok(frameworkNodes.length >= 60);
  assert.ok(frameworkEdges.length >= 70);
  assert.deepEqual(
    validateFramework({ frameworkChapters, frameworkNodes, frameworkEdges, buildTasks }),
    [],
  );
});

test('every node has useful learning metadata and can be looked up', () => {
  const ids = new Set();
  for (const node of frameworkNodes) {
    assert.equal(typeof node.id, 'string');
    assert.ok(node.summary.length >= 8);
    assert.ok(node.memoryCue.length >= 2);
    assert.ok(node.tags.length >= 1);
    assert.equal(ids.has(node.id), false);
    ids.add(node.id);
    assert.equal(getNode(node.id), node);
  }
  assert.equal(getNode('not-a-node'), undefined);
});

test('every chapter has classify, connect, blank and retell tasks', () => {
  for (const chapter of frameworkChapters) {
    const types = new Set(
      buildTasks.filter((task) => task.chapterId === chapter.id).map((task) => task.type),
    );
    assert.deepEqual([...types].sort(), ['blank', 'classify', 'connect', 'retell'].sort());
  }
});

test('all edges use the supported biological relationship vocabulary', () => {
  const supported = new Set(['组成', '导致', '发生于', '需要', '产生', '调节', '区别于', '支持']);
  for (const edge of frameworkEdges) assert.equal(supported.has(edge.relation), true);
});
