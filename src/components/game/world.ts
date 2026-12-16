// Scene coordinates are percentages of the 16:9 stage (x of width, y of height), measured at the feet.
export type Rect = [x1: number, y1: number, x2: number, y2: number];

export const BLOCKED: Rect[] = [
  [0, 0, 100, 45.5], // house, greenhouse, trees, back fence
  [0, 0, 12, 71], // left fence and forest
  [92.5, 0, 100, 100], // right fence
  [70.5, 41, 90, 59.5], // pond and dock
  [0, 70.5, 44.5, 75.5], // front fence left of the gate
  [53.5, 70.5, 100, 75.5], // front fence right of the gate
  [0, 80, 45.2, 100], // river left of the bridge
  [52.3, 80, 100, 100], // river right of the bridge
];

export const WALK_SPEED = 9;
export const HOUSE = { x: 53, y: 45 };
export const HOUSE_ENTRY = { x: 51, y: 78 };
export const HOUSE_EXIT = { x: 51, y: 82 };
export const nearHouse = (x: number, y: number) => Math.hypot(x - HOUSE.x, (y - HOUSE.y) / 1.6) <= 4;
export const nearHouseExit = (x: number, y: number) => Math.hypot(x - HOUSE_EXIT.x, (y - HOUSE_EXIT.y) / 1.6) <= 4;
const INDOOR_BLOCKED: Rect[] = [
  [13, 0, 40, 41], // bedroom furniture and walls
  [40, 0, 57, 40], // bathroom
  [57, 0, 89, 33], // kitchen counters
  [65, 32, 78, 45], // dining table
  [13, 42, 40, 65], // television, bookcase and sofa
  [24, 65, 34, 75], // coffee table
  [64, 45, 81, 78], // office
  [81, 39, 92, 82], // staircase
];
export const isIndoorFree = (x: number, y: number) =>
  x > 14 && x < 89 && y > 32 && y < 79 && !INDOOR_BLOCKED.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
export const GREENHOUSE = { x: 25, y: 46 };
export const GREENHOUSE_ENTRY = { x: 50, y: 85 };
export const nearGreenhouse = (x: number, y: number) => Math.hypot(x - GREENHOUSE.x, (y - GREENHOUSE.y) / 1.6) <= 4;
export const nearGreenhouseExit = (x: number, y: number) => y >= 83 && Math.abs(x - GREENHOUSE_ENTRY.x) <= 5;
const GREENHOUSE_BLOCKED: Rect[] = [
  [0, 0, 19, 68], // big potted plant and left glass wall
  [0, 72, 29, 100], // front-left crates and flowers
  [19, 0, 42, 59], // shelves and potting bench
  [56, 0, 80, 59], // plant shelves and tomato trellis
  [28.5, 64, 46.5, 82], // seedling bed
  [54.5, 61, 76, 82], // flower bed
  [76, 0, 100, 77], // sacks, terrarium and rain barrel
];
export const isGreenhouseFree = (x: number, y: number) =>
  x > 17 && x < 86 && y > 55 && y < 88 && !GREENHOUSE_BLOCKED.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
export const MAILBOX = { x: 60, y: 47 };
export const nearMailbox = (x: number, y: number) => Math.hypot(x - MAILBOX.x, (y - MAILBOX.y) / 1.6) <= 4;
export const SWING = { x: 77, y: 37 };
export const nearSwing = (x: number, y: number) => Math.hypot(x - SWING.x, (y - SWING.y) / 1.6) <= 4;
// A narrow grassy approach beside the tree; the pond remains blocked.
const swingPath = (x: number, y: number) =>
  (x >= 65 && x <= 70 && y >= 35 && y <= 46) ||
  (x >= 65 && x <= 80 && y >= 35 && y <= 40.5);
// The bench between the greenhouse and the house: where she stands to sit, where her feet rest once seated, and where she gets up to.
export const BENCH = { x: 35, y: 40 };
export const BENCH_SEAT = { x: 35, y: 38.5 };
export const BENCH_EXIT = { x: 35, y: 41 };
export const nearBench = (x: number, y: number) => Math.hypot(x - BENCH.x, (y - BENCH.y) / 1.6) <= 4.5;
// The strip of grass in front of the bench, between the watering can and the porch bush.
const benchPath = (x: number, y: number) => x >= 33 && x <= 37.5 && y >= 39.5 && y <= 46;
export const isFree = (x: number, y: number) => swingPath(x, y) || benchPath(x, y) ||
  x > 1 && x < 99 && y > 1 && y < 99 && !BLOCKED.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);

export const GARDEN: Rect = [12, 47, 37.5, 68.5];
export const inRect = (x: number, y: number, [a, b, c, d]: Rect) => x >= a && x <= c && y >= b && y <= d;

export const SPOTS = [
  { ...MAILBOX, label: "Caixa de correio", text: "Uma cartinha! \"Bem-vinda ao seu refúgio 💌\"" },
  { x: 34, y: 37, label: "Banco", text: "Você descansa um pouquinho no banco. Que paz… ☁️" },
  { ...SWING, label: "Balanço", text: "Wiii! Você balança sob a grande árvore 🌳" },
  { x: 70, y: 62, label: "Piquenique", text: "Hmm, um lanchinho da cesta! +5 energia 🧺" },
  { ...HOUSE, label: "Casa", text: "Seu cantinho aconchegante 💜" },
  { x: 25, y: 46, label: "Estufa", text: "As mudinhas da estufa estão crescendo bem 🌿" },
];

/** Advance a game clock by minutes, rolling the weekday. */
const DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export function advanceClock(c: { min: number; day: number; date: number }, by: number) {
  let min = c.min + by;
  let { day, date } = c;
  while (min >= 1440) {
    min -= 1440;
    day = (day + 1) % 7;
    date = date >= 30 ? 1 : date + 1;
  }
  return { min, day, date };
}
export const formatClock = (c: { min: number; day: number; date: number }) => ({
  time: `${String(Math.floor(c.min / 60)).padStart(2, "0")}:${String(c.min % 60).padStart(2, "0")}`,
  date: `${DAYS[c.day] ?? ""}, ${c.date}`,
});
