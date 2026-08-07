export function frameworkStats(chapters, nodes, tasks, progress, now = Date.now()) {
  const chapterStats = chapters.map((chapter) => {
    const chapterTasks = tasks.filter((task) => task.chapterId === chapter.id);
    const completed = chapterTasks.filter((task) => progress.tasks[task.id]?.passed).length;
    const due = chapterTasks.filter((task) => {
      const record = progress.tasks[task.id];
      return record && record.nextBuildAt <= now;
    }).length;
    const chapterNodes = nodes.filter((node) => node.chapterId === chapter.id);
    const weak = chapterNodes.filter((node) => (progress.weakNodes[node.id] || 0) > 0).length;
    return {
      id: chapter.id,
      title: chapter.title,
      completed,
      total: chapterTasks.length,
      due,
      weak,
      mastery: chapterTasks.length ? Math.round((completed / chapterTasks.length) * 100) : 0,
    };
  });
  const completedTasks = tasks.filter((task) => progress.tasks[task.id]?.passed).length;
  return {
    chapters: chapterStats,
    completedTasks,
    totalTasks: tasks.length,
    overallMastery: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0,
    weakNodeCount: Object.values(progress.weakNodes).filter((value) => value > 0).length,
    retellCount: progress.retellCount,
    dueCount: chapterStats.reduce((sum, chapter) => sum + chapter.due, 0),
  };
}
