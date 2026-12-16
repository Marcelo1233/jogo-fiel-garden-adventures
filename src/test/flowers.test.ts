import { describe, expect, it } from 'vitest';
import { FLOWERS, GROW_MINUTES, PLOTS, daysLeft, growth, nearestFreePlot, nearestPlantedPlot, sizeFor, stageFor } from '../components/game/flowers';
import { GARDEN, inRect, isFree } from '../components/game/world';

describe('flowers', () => {
  it('offers ten different flowers', () => {
    expect(FLOWERS).toHaveLength(10);
    expect(new Set(FLOWERS).size).toBe(10);
  });
  it('takes ten game days to grow completely', () => {
    expect(GROW_MINUTES).toBe(10 * 24 * 60);
    expect(growth(500, 500)).toBe(0);
    expect(growth(500, 500 + 5 * 1440)).toBeCloseTo(0.5);
    expect(growth(500, 500 + 10 * 1440)).toBe(1);
    expect(growth(500, 500 + 30 * 1440)).toBe(1);
  });
  it('blooms only when fully grown and passes through every stage first', () => {
    const day = (d: number) => stageFor(growth(0, d * 1440));
    expect([0, 1, 2, 4, 5, 9, 9.99, 10].map(day)).toEqual([0, 0, 1, 1, 2, 2, 2, 3]);
    expect(daysLeft(growth(0, 0))).toBe(10);
    expect(daysLeft(growth(0, 9.5 * 1440))).toBe(1);
    expect(daysLeft(1)).toBe(0);
  });
  it('grows a little every day instead of jumping', () => {
    const sizes = Array.from({ length: 11 }, (_, d) => sizeFor(growth(0, d * 1440)));
    sizes.slice(1).forEach((s, i) => expect(s).toBeGreaterThan(sizes[i] ?? 1));
    expect(sizes[10]).toBe(1);
  });
  it('keeps every planting spot on the bed in front of the greenhouse', () => {
    expect(PLOTS).toHaveLength(24);
    expect(PLOTS.every((p) => inRect(p.x, p.y, GARDEN) && isFree(p.x, p.y))).toBe(true);
  });
  it('plants on the closest empty spot and nowhere when out of reach', () => {
    expect(nearestFreePlot(18, 52, [])).toBe(0);
    expect(nearestFreePlot(18, 52, [0])).not.toBe(0);
    expect(nearestFreePlot(49, 62, [])).toBeNull();
    expect(nearestFreePlot(18, 52, PLOTS.map((_, i) => i))).toBeNull();
    expect(nearestPlantedPlot(18, 52, [])).toBeNull();
    expect(nearestPlantedPlot(18, 52, [0, 23])).toBe(0);
  });
});
