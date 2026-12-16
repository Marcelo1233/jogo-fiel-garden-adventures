import { BENCH_SEAT } from './world';

/** Time she takes to lower herself onto the seat before the resting loop starts. */
export const SIT_DURATION = 450;
const RESTING = [7, 7, 4, 7, 6, 7, 7, 5];
/** Frames 0-2 are the sitting-down poses; 4-7 are seated poses with small leg and face changes. */
export function benchFrame(elapsed: number) {
  if (elapsed < SIT_DURATION) return Math.min(2, Math.max(0, Math.floor(elapsed / 150)));
  return RESTING[Math.floor((elapsed - SIT_DURATION) / 400) % RESTING.length] ?? 7;
}
/** She backs from where she stood onto the seat while sitting down, then stays put. */
export function benchPosition(elapsed: number, from: { x: number; y: number }) {
  const t = Math.min(1, Math.max(0, elapsed / SIT_DURATION));
  return { x: from.x + (BENCH_SEAT.x - from.x) * t, y: from.y + (BENCH_SEAT.y - from.y) * t };
}
