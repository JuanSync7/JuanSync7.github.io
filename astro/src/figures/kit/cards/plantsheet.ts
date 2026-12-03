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
  /** The waste yard: the middle of the waste in its tank and half that surface's width, and the
   *  mouth of the spout over it. */
  waste: { tank: Pt; r: number; spout: Pt };
  /** The mouth of every cooling tower: they smoke when a core goes. */
  towers: Pt[];
  shared: [CoreSpot, CoreSpot];
  /** The middle of the top of the deck in the fuel store's cradle, the control room and its beacon. */
  store: Pt;
  control: Pt;
  beacon: Pt;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isPt = (v: unknown): v is Pt => Array.isArray(v) && v.length === 2 && v.every(isNum);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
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
  if (!isRecord(v) || !isRecord(v.lines)) return false;
  const { lines } = v;
  return (
    [v.height, v.vessel, v.foot, v.pipe].every(isNum) &&
    ['edge', 'soft', 'faint'].every((w) => typeof lines[w] === 'string') &&
    isRecord(v.waste) &&
    [v.waste.tank, v.waste.spout].every(isPt) &&
    Array.isArray(v.towers) &&
    v.towers.every(isPt) &&
    isNum(v.waste.r) &&
    Array.isArray(v.seats) &&
    v.seats.every(isSpot) &&
    Array.isArray(v.shared) &&
    v.shared.length === 2 &&
    v.shared.every(isSpot) &&
    [v.deck, v.store, v.control, v.beacon].every(isPt)
  );
}
