/** The plant as a flat drawing: what the site's build works out (plantbake.ts) and a browser
 *  fetches and draws. The sheet is 100 wide; every length and place on it is in those units, so
 *  one unit is a hundredth of the stage's width. */

export type Pt = readonly [number, number];
export type Weight = 'edge' | 'soft' | 'faint';

/** A reactor on the sheet: the middle of its vessel's floor and of its top, where its name tag
 *  hangs (over its mast), and the middle of its courtyard. */
export interface CoreSpot {
  floor: Pt;
  top: Pt;
  tag: Pt;
  yard: Pt;
}

export interface PlantSheet {
  height: number;
  /** One path per line weight. */
  lines: Record<Weight, string>;
  /** Half the width of a vessel and of its foot, and the side of a courtyard. A circle on the
   *  ground draws half as tall as it is wide. */
  vessel: number;
  foot: number;
  yard: number;
  /** The players' reactors, from the front left round the site clockwise as drawn. */
  seats: CoreSpot[];
  shared: [CoreSpot, CoreSpot];
  /** The ridge of the fuel store (the draw deck stands on it), the control room and its beacon. */
  store: Pt;
  control: Pt;
  beacon: Pt;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isPt = (v: unknown): v is Pt => Array.isArray(v) && v.length === 2 && v.every(isNum);
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isSpot = (v: unknown): v is CoreSpot =>
  isRecord(v) && isPt(v.floor) && isPt(v.top) && isPt(v.tag) && isPt(v.yard);

/** Whether something fetched is a plant sheet. */
export function isPlantSheet(v: unknown): v is PlantSheet {
  if (!isRecord(v) || !isRecord(v.lines)) return false;
  const { lines } = v;
  return (
    [v.height, v.vessel, v.foot, v.yard].every(isNum) &&
    ['edge', 'soft', 'faint'].every((w) => typeof lines[w] === 'string') &&
    Array.isArray(v.seats) &&
    v.seats.every(isSpot) &&
    Array.isArray(v.shared) &&
    v.shared.length === 2 &&
    v.shared.every(isSpot) &&
    [v.store, v.control, v.beacon].every(isPt)
  );
}
