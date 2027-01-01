/** The plant as a flat drawing: what the site's build works out (plantbake.ts) and a browser
 *  fetches and draws. The sheet is 100 wide; every length and place on it is in those units, so
 *  one unit is a hundredth of the stage's width. */

export type Pt = readonly [number, number];
export type Weight = 'edge' | 'soft' | 'faint';

/** A reactor on the sheet: the middle of its vessel's floor and of its top, and where its name
 *  tag hangs (over its mast). */
export interface CoreSpot {
  floor: Pt;
  top: Pt;
  tag: Pt;
  /** The way its waste runs to the waste yard when it is drained: along the pipes. */
  drain: Pt[];
  /** That way as a path, cut to the stretches of pipe that show. */
  drained: string;
}

/** A tree, drawn on its own so it can sway: its lines, the box they fill on the sheet (x, y, width,
 *  height) and its foot, which it sways about. */
export interface TreeSheet {
  lines: Record<Weight, string>;
  box: readonly [number, number, number, number];
  foot: Pt;
}

export interface PlantSheet {
  height: number;
  /** One path per line weight. */
  lines: Record<Weight, string>;
  /** Half the width of a vessel and of its foot. A circle on the ground draws half as tall as
   *  it is wide. */
  vessel: number;
  foot: number;
  /** How wide a feed pipe draws. */
  pipe: number;
  /** The width and length of the top card of the deck, as lengths on the ground. */
  deck: Pt;
  /** The players' reactors, from the front left round the site clockwise as drawn. */
  seats: CoreSpot[];
  /** The waste yard: the middle of the waste in its tank and half that surface's width, the mouth
   *  of the spout over it, where what it pours meets the waste, and the mouth of the vent stack. */
  waste: { tank: Pt; r: number; spout: Pt; pour: Pt; stack: Pt };
  /** The mouth of every cooling tower: they smoke when a core goes. */
  towers: Pt[];
  /** The shared reactors, A to D. */
  shared: CoreSpot[];
  /** The teams' health silos; none but in a team battle. */
  health: CoreSpot[];
  /** One metre on the ground, in sheet units. */
  metre: number;
  /** The trees, which sway; the road's lanes, each the way a car drives it; and the ways people
   *  walk, each cut to what the viewer sees. */
  trees: TreeSheet[];
  lanes: [Pt, Pt][];
  walks: Pt[][];
  /** The middle of the top of the deck in the fuel store's cradle, the control room and its beacon. */
  store: Pt;
  control: Pt;
  beacon: Pt;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isPt = (v: unknown): v is Pt => Array.isArray(v) && v.length === 2 && v.every(isNum);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isLines = (v: unknown): v is Record<Weight, string> =>
  isRecord(v) && ['edge', 'soft', 'faint'].every((w) => typeof v[w] === 'string');
const isTree = (v: unknown): v is TreeSheet =>
  isRecord(v) && isLines(v.lines) && isPt(v.foot) && Array.isArray(v.box) && v.box.length === 4 && v.box.every(isNum);
const isSpot = (v: unknown): v is CoreSpot =>
  isRecord(v) &&
  isPt(v.floor) &&
  isPt(v.top) &&
  isPt(v.tag) &&
  Array.isArray(v.drain) &&
  v.drain.every(isPt) &&
  typeof v.drained === 'string';

/** Whether something fetched is a plant sheet. */
export function isPlantSheet(v: unknown): v is PlantSheet {
  if (!isRecord(v)) return false;
  return (
    [v.height, v.vessel, v.foot, v.pipe, v.metre].every(isNum) &&
    isLines(v.lines) &&
    isRecord(v.waste) &&
    [v.waste.tank, v.waste.spout, v.waste.pour, v.waste.stack].every(isPt) &&
    Array.isArray(v.towers) &&
    v.towers.every(isPt) &&
    isNum(v.waste.r) &&
    Array.isArray(v.seats) &&
    v.seats.every(isSpot) &&
    Array.isArray(v.shared) &&
    v.shared.length >= 1 &&
    v.shared.every(isSpot) &&
    Array.isArray(v.health) &&
    v.health.every(isSpot) &&
    Array.isArray(v.trees) &&
    v.trees.every(isTree) &&
    Array.isArray(v.lanes) &&
    v.lanes.every((l) => Array.isArray(l) && l.length === 2 && l.every(isPt)) &&
    Array.isArray(v.walks) &&
    v.walks.every((w) => Array.isArray(w) && w.every(isPt)) &&
    [v.deck, v.store, v.control, v.beacon].every(isPt)
  );
}
