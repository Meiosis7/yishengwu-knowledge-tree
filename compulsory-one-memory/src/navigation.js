export function resetScrollPosition(windowLike = globalThis.window) {
  if (typeof windowLike?.scrollTo !== 'function') return;
  windowLike.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}
