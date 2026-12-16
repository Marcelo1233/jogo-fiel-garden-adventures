import { isFree } from './world';

export type Direction = 'down' | 'up' | 'left' | 'right';
export type Point = { x: number; y: number };
export const FOLLOW_DISTANCE = 9;
export const PET_DISTANCE = 13;
export const PET_DURATION = 1800;
export const TURN_DURATION = 180;
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, (a.y - b.y) / 1.6);
export const canPet = (a: Point, b: Point) => distance(a, b) <= PET_DISTANCE;
export function directionFor(dx: number, dy: number): Direction {
  return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
}
/** Follow from a comfortable radius; move aside if the player approaches. */
export function followCat(cat: Point, player: Point, dt: number, petting: boolean) {
  const d = distance(cat, player);
  if (petting || (d >= 6 && d <= FOLLOW_DISTANCE + 1)) return { ...cat, moving: false };
  const ux = d > 0.01 ? (cat.x - player.x) / d : 1;
  const uy = d > 0.01 ? (cat.y - player.y) / d : 0;
  const amount = Math.sign(FOLLOW_DISTANCE - d) * Math.min(Math.abs(FOLLOW_DISTANCE - d), 11 * dt);
  const nx = cat.x + ux * amount, ny = cat.y + uy * amount;
  const x = isFree(nx, cat.y) ? nx : cat.x;
  const y = isFree(x, ny) ? ny : cat.y;
  return { x, y, moving: distance(cat, { x, y }) > 0.001 };
}
export function girlFrame(direction: Direction, moving: boolean, elapsed: number, turning: number | null, petting: number | null) {
  if (petting !== null) return 14 + Math.floor(petting / 180) % 2;
  if (turning !== null && turning < TURN_DURATION) return turning < 90 ? 12 : 13;
  const row = direction === 'up' ? 2 : direction === 'down' ? 1 : 0;
  return moving ? row * 4 + Math.floor(elapsed / 120) % 4 : 12;
}
export function catFrame(moving: boolean, elapsed: number, resting: number, petting: number | null) {
  if (petting !== null) return 8 + Math.floor(petting / 160) % 4;
  if (moving) return Math.floor(elapsed / 110) % 4;
  return 4 + Math.min(3, Math.max(0, Math.floor((resting - 700) / 140)));
}
