import { describe, expect, it } from 'vitest';
import { swingFrame, swingOffset } from '../components/game/swing';
describe('swing animation', () => {
  it('climbs first then cycles through distinct seated poses', () => {
    expect(swingFrame(0)).toBe(0);
    expect(swingFrame(449)).toBe(0);
    expect([450, 600, 750, 900].map(swingFrame)).toEqual([1, 2, 3, 4]);
    expect(swingFrame(2250)).toBe(1);
  });
  it('moves the seat out and back around a fixed anchor', () => {
    expect(swingOffset(450)).toEqual({ x: 0, y: -0 });
    expect(swingOffset(900).x).toBeCloseTo(1.4);
    expect(swingOffset(1800).x).toBeCloseTo(-1.4);
  });
});