import type { Drawing } from './drawing/monodraw';
import type { Sketch } from './drawing/monoline';
import { SMALL } from './hiddenscenes';
import type { Small } from './hiddenshared';
import type { Frame } from './hiddenview';
import { plantHidden } from './cards/plantscene';
import { teamHidden } from './cards/teamscene';
import { labRoom } from './labroom';
import { LAB_FRAME } from './labshell';
import { RADAR_SCENES } from './radar';
import { PIECE_SCENES } from './pieces';

/** Every hidden-line scene on the site, in one place: what builds it, the box its camera frames,
 *  the figure that shows it and the sizes it is shown at. The build bakes each one
 *  (`pages/baked/[scene].json.ts`) and the checks read each one (`npm run hidden-line:check`), so
 *  a scene that is not here is neither baked nor checked, and the source check fails it. */

export interface HiddenScene {
  build(k: Sketch): void;
  frame: Frame;
  /** The figure (src/figures/<figure>.ts) that draws it. */
  figure: string;
  /** Ship the plates with the lines. A big scene ships lines only and the page merges its plates
   *  from the sketch (kit/bakedplates.ts). */
  plates: boolean;
  /** Device pixels across the frame: the fewest it is drawn at (a phone's card, a narrow window)
   *  and the most (a wide screen at twice the pixels). The fewest set the depth-buffer margin the
   *  moving parts are checked by; the most set how finely the build hides lines. */
  px: readonly [number, number];
  /** How far back its camera stands, for a scene too deep for the room's (hiddenview.ts CAMERA). */
  dist?: number;
  /** How the scene moves at time t, when the scene says so itself (the small scenes). */
  move?: (d: Drawing, t: number) => void;
  /** Seconds of that motion to sweep: long enough to hold every cycle of it. */
  cycle?: number;
  /** The motion's own cycle (seconds), when it is a loop that must close: the build compares the drawing just
   *  before the wrap with the drawing just after it (kit/hiddenwrap.ts). */
  loop?: number;
}

/** A small scene is drawn in a card: about 260 device pixels across on a narrow desktop window, up
 *  to about 1400 on a phone at three times the pixels. A radar card's figure slot is held to the same
 *  260 (`--pp-radar-figure-w`). */
export const CARD = [260, 1400] as const;

/** Small scenes as the figure `figure` shows them, one card each. */
const cards = (scenes: Readonly<Record<string, Small>>, figure: string): Record<string, HiddenScene> =>
  Object.fromEntries(
    Object.entries(scenes).map(([id, s]) => [
      id,
      { build: (k: Sketch) => s.build(k), frame: s.frame, figure, plates: true, px: CARD, move: s.move, cycle: 24, ...(s.loop === undefined ? {} : { loop: s.loop }) }, // prettier-ignore
    ]),
  );

export const HIDDEN: Record<string, HiddenScene> = {
  ...cards(SMALL, 'experience-icon'),
  // Each repo radar article's own scene (kit/radar/), keyed by its piece id.
  ...cards(RADAR_SCENES, 'radar-scene'),
  // Each post's and article's own cover scene (kit/pieces/), keyed by its slug.
  ...cards(PIECE_SCENES, 'piece-scene'),
  // The lab hero (figures/lab-room.ts): 28,000 line segments. It moves in its figure, not here.
  'lab-room': { build: labRoom, frame: LAB_FRAME, figure: 'lab-room', plates: false, px: [700, 3000] },
  // Meltdown's plant (figures/meltdown-plant.ts) at a four-player table with two shared reactors.
  // The game bakes every other table through the same checks (kit/cards/plantbake.ts).
  'meltdown-plant': plantHidden(4, 2),
  // Its square plant for team battles (figures/meltdown-teams.ts): four teams of two.
  'meltdown-teams': teamHidden(4, 2),
};
