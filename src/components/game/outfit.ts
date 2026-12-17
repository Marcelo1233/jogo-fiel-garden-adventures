/** Clothing pieces the player can recolour; the numbers match the red channel of the *_pecas mask atlases. */
export const PIECES = [
  { id: 'camisa', label: 'Camisa', mask: 1, base: [232, 155, 191], colors: [['Rosa', null], ['Azul', [120, 170, 235]], ['Verde', [140, 205, 150]], ['Amarelo', [245, 210, 110]], ['Lilás', [180, 150, 230]], ['Vermelho', [225, 95, 95]], ['Branco', [240, 240, 245]]] },
  { id: 'shorts', label: 'Shorts', mask: 2, base: [79, 62, 90], colors: [['Azul-escuro', null], ['Jeans', [90, 125, 185]], ['Preto', [50, 50, 58]], ['Rosa', [215, 120, 160]], ['Verde', [80, 140, 100]], ['Bege', [200, 170, 130]]] },
  { id: 'tenis', label: 'Tênis', mask: 3, base: [110, 46, 86], colors: [['Roxo', null], ['Branco', [235, 235, 240]], ['Vermelho', [210, 70, 70]], ['Azul', [70, 120, 210]], ['Preto', [55, 55, 62]], ['Amarelo', [240, 200, 80]]] },
  { id: 'enfeite', label: 'Enfeite de cabelo', mask: 4, base: [250, 188, 65], colors: [['Dourado', null], ['Rosa', [250, 130, 180]], ['Azul', [110, 180, 250]], ['Branco', [245, 245, 250]], ['Vermelho', [235, 80, 80]], ['Verde', [120, 210, 130]]] },
] as const satisfies readonly { id: string; label: string; mask: number; base: readonly number[]; colors: readonly (readonly [string, readonly number[] | null])[] }[];

export type PieceId = (typeof PIECES)[number]['id'];
/** Chosen colour index per piece; 0 is always the colour drawn in the original art. */
export type Outfit = Record<PieceId, number>;
export const DEFAULT_OUTFIT: Outfit = { camisa: 0, shorts: 0, tenis: 0, enfeite: 0 };
export const isDefaultOutfit = (o: Outfit) => PIECES.every((p) => o[p.id] === 0);

const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;
/** Paints one pixel in the target colour while keeping the light and shadow of the original drawing. */
export function tint(r: number, g: number, b: number, base: readonly number[], target: readonly number[]): [number, number, number] {
  const f = lum(r, g, b) / lum(base[0] ?? 0, base[1] ?? 0, base[2] ?? 0);
  const ch = (t: number) => Math.max(0, Math.min(255, Math.round(t * f)));
  return [ch(target[0] ?? 0), ch(target[1] ?? 0), ch(target[2] ?? 0)];
}
/** Recolours RGBA pixels in place; only pixels the mask assigns to a piece with a non-original colour change. */
export function recolor(pixels: Uint8ClampedArray, mask: Uint8ClampedArray, outfit: Outfit) {
  const byMask: ({ base: readonly number[]; target: readonly number[] } | undefined)[] = [];
  for (const p of PIECES) {
    const target = p.colors[outfit[p.id]]?.[1];
    if (target) byMask[p.mask] = { base: p.base, target };
  }
  for (let i = 0; i < pixels.length; i += 4) {
    const paint = byMask[mask[i] ?? 0];
    if (!paint) continue;
    const [r, g, b] = tint(pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0, paint.base, paint.target);
    pixels[i] = r; pixels[i + 1] = g; pixels[i + 2] = b;
  }
  return pixels;
}
export const swatch = (piece: (typeof PIECES)[number], index: number) => `rgb(${(piece.colors[index]?.[1] ?? piece.base).join(' ')})`;
