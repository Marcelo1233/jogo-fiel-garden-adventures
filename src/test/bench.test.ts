import { describe, expect, it } from 'vitest';
import { benchFrame, benchPosition, SIT_DURATION } from '../components/game/bench';
import { BENCH_EXIT, BENCH_SEAT, isFree, nearBench } from '../components/game/world';

describe('bench', () => {
  it('lets her sit only when she is close to the bench', () => {
    expect(nearBench(35, 45)).toBe(true);
    expect(nearBench(35, 41)).toBe(true);
    expect(nearBench(49, 62)).toBe(false);
    expect(nearBench(25, 47)).toBe(false);
  });
  it('opens the grass in front of the bench without opening the house or greenhouse', () => {
    expect([46, 44, 42, 40].every((y) => isFree(35, y))).toBe(true);
    expect(isFree(BENCH_EXIT.x, BENCH_EXIT.y)).toBe(true);
    expect(isFree(30, 42)).toBe(false);
    expect(isFree(40, 42)).toBe(false);
    expect(isFree(35, 37)).toBe(false);
  });
  it('plays the sitting-down poses in order, then loops only seated poses', () => {
    expect([0, 150, 300].map(benchFrame)).toEqual([0, 1, 2]);
    const resting = Array.from({ length: 40 }, (_, i) => benchFrame(SIT_DURATION + i * 400));
    expect(resting.every((f) => f >= 4 && f <= 7)).toBe(true);
    expect(new Set(resting).size).toBeGreaterThan(1);
  });
  it('moves her from where she stood onto the seat and keeps her there', () => {
    const from = { x: 36, y: 44 };
    expect(benchPosition(0, from)).toEqual(from);
    expect(benchPosition(SIT_DURATION, from)).toEqual(BENCH_SEAT);
    expect(benchPosition(60000, from)).toEqual(BENCH_SEAT);
  });
});
