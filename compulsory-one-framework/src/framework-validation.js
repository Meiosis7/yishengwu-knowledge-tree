const NODE_FIELDS = ['id', 'chapterId', 'sectionId', 'moduleId', 'label', 'summary', 'kind', 'memoryCue', 'tags'];
const RELATIONS = new Set(['组成', '导致', '发生于', '需要', '产生', '调节', '区别于', '支持']);
const TASK_TYPES = ['classify', 'connect', 'blank', 'retell'];

export function validateFramework({ frameworkChapters, frameworkNodes, frameworkEdges, buildTasks }) {
  const errors = [];
  const chapterIds = new Set(frameworkChapters.map((chapter) => chapter.id));
  const nodeIds = new Set();
  const connected = new Set();

  if (frameworkChapters.length !== 6) errors.push('章节数量必须为6');
  if (new Set(frameworkNodes.map((node) => node.sectionId)).size !== 19) errors.push('必须覆盖19节');
  if (frameworkNodes.length < 60) errors.push('框架节点少于60');
  if (frameworkEdges.length < 70) errors.push('框架关系少于70');

  for (const node of frameworkNodes) {
    for (const field of NODE_FIELDS) {
      const value = node[field];
      if (value == null || value === '' || (Array.isArray(value) && value.length === 0)) {
        errors.push(`节点${node.id || 'unknown'}缺少${field}`);
      }
    }
    if (nodeIds.has(node.id)) errors.push(`节点ID重复:${node.id}`);
    nodeIds.add(node.id);
    if (!chapterIds.has(node.chapterId)) errors.push(`节点章节不存在:${node.id}`);
  }

  for (const edge of frameworkEdges) {
    if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) errors.push(`关系端点不存在:${edge.id}`);
    if (!RELATIONS.has(edge.relation)) errors.push(`关系类型不支持:${edge.id}`);
    connected.add(edge.from);
    connected.add(edge.to);
  }
  for (const node of frameworkNodes) {
    if (!connected.has(node.id)) errors.push(`存在孤立节点:${node.id}`);
  }

  for (const chapter of frameworkChapters) {
    const types = new Set(buildTasks.filter((task) => task.chapterId === chapter.id).map((task) => task.type));
    for (const type of TASK_TYPES) {
      if (!types.has(type)) errors.push(`${chapter.id}缺少${type}任务`);
    }
  }
  return errors;
}
