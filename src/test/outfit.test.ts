import { describe, expect, it } from 'vitest';
import { DEFAULT_OUTFIT, PIECES, isDefaultOutfit, recolor, tint } from '../components/game/outfit';

describe('outfit', () => {
  it('lets the player recolour shirt, shorts, sneakers and hair ornament', () => {
    expect(PIECES.map((p) => p.id)).toEqual(['camisa', 'shorts', 'tenis', 'enfeite']);
    PIECES.forEach((p) => {
      expect(p.colors.length).toBeGreaterThanOrEqual(5);
      expect(p.colors[0][1]).toBeNull();
      expect(new Set(p.colors.map((c) => c[0])).size).toBe(p.colors.length);
    });
    expect(isDefaultOutfit(DEFAULT_OUTFIT)).toBe(true);
    expect(isDefaultOutfit({ ...DEFAULT_OUTFIT, tenis: 2 })).toBe(false);
  });
  it('paints the chosen colour and keeps the shading of the drawing', () => {
    const shirt = PIECES[0];
    expect(tint(232, 155, 191, shirt.base, [120, 170, 235])).toEqual([120, 170, 235]);
    const shadow = tint(116, 78, 96, shirt.base, [120, 170, 235]);
    expect(shadow[2]).toBeLessThan(235);
    expect(shadow[2]).toBeGreaterThan(90);
    expect(tint(255, 255, 255, shirt.base, [240, 240, 245])).toEqual([255, 255, 255]);
  });
  it('changes only the pixels of the piece that got a new colour', () => {
    const pixels = new Uint8ClampedArray([232, 155, 191, 255, 79, 62, 90, 255, 200, 150, 120, 255]);
    const mask = new Uint8ClampedArray([1, 1, 1, 255, 2, 2, 2, 255, 0, 0, 0, 255]);
    recolor(pixels, mask, { ...DEFAULT_OUTFIT, camisa: 1 });
    expect([...pixels]).toEqual([120, 170, 235, 255, 79, 62, 90, 255, 200, 150, 120, 255]);
  });
});
