import { GARDEN, inRect } from './world';

/** Rows of the flores_crescimento atlas, in order: four columns per row, one per growth stage. */
export const FLOWERS = ['Rosa', 'Tulipa', 'Girassol', 'Margarida', 'Lavanda', 'Lírio', 'Orquídea', 'Hortênsia', 'Violeta', 'Papoula'] as const;
export const STAGES = ['broto', 'muda', 'botão', 'florida'] as const;

/** A flower is fully grown ten game days after planting. */
export const GROW_MINUTES = 10 * 1440;
export const growth = (plantedAt: number, now: number) => Math.min(1, Math.max(0, (now - plantedAt) / GROW_MINUTES));
/** Sprout, young plant, bud, and bloom only once fully grown. */
export const stageFor = (g: number) => (g >= 1 ? 3 : g >= 0.5 ? 2 : g >= 0.2 ? 1 : 0);
/** Within a stage the plant keeps getting a little bigger, so growth shows between stage changes. */
export const sizeFor = (g: number) => 0.7 + 0.3 * Math.min(1, Math.max(0, g));
export const daysLeft = (g: number) => Math.ceil((1 - g) * (GROW_MINUTES / 1440));

/** Planting spots on the tilled bed in front of the greenhouse: two per soil square, in stage percentages. */
export const PLOTS: { x: number; y: number }[] = [
  [17.9, 50.9], [20.2, 50.9], [23.3, 50.9], [25.4, 50.9], [28.6, 50.9], [30.9, 50.9], [34.1, 50.9], [36.2, 50.9],
  [16.2, 57.3], [18.8, 57.3], [22.1, 57.3], [24.5, 57.3], [27.7, 57.3], [30.2, 57.3], [33.6, 57.3], [35.9, 57.3],
  [14.6, 64.8], [17.3, 64.8], [20.7, 64.8], [23.3, 64.8], [26.8, 64.8], [29.4, 64.8], [33.1, 64.8], [35.6, 64.8],
].map(([x = 0, y = 0]) => ({ x, y }));
export const PLANT_REACH = 6;
const reach = (x: number, y: number, i: number) => {
  const plot = PLOTS[i];
  return plot ? Math.hypot(x - plot.x, (y - plot.y) / 1.6) : Infinity;
};
/** The closest spot within reach that passes the filter, or null. */
function nearestPlot(x: number, y: number, keep: (i: number) => boolean): number | null {
  let best = -1;
  PLOTS.forEach((_, i) => {
    if (keep(i) && reach(x, y, i) <= PLANT_REACH && (best < 0 || reach(x, y, i) < reach(x, y, best))) best = i;
  });
  return best < 0 ? null : best;
}
export const nearestFreePlot = (x: number, y: number, taken: number[]) => nearestPlot(x, y, (i) => !taken.includes(i));
export const nearestPlantedPlot = (x: number, y: number, taken: number[]) => nearestPlot(x, y, (i) => taken.includes(i));
export const inFlowerBed = (x: number, y: number) => inRect(x, y, GARDEN);
