export function swingFrame(elapsed: number) {
  if (elapsed < 450) return 0;
  const cycle = [1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2];
  return cycle[Math.floor((elapsed - 450) / 150) % cycle.length] ?? 1;
}
export function swingOffset(elapsed: number) {
  const phase = Math.max(0, elapsed - 450) / 1800 * Math.PI * 2;
  return { x: Math.sin(phase) * 1.4, y: -Math.abs(Math.sin(phase)) * 1.2 };
}