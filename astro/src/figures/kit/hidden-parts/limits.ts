// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.

/** Every number the checks hold a part or a scene to, in one place. A number changes here with a reason in
 *  the commit message, never to make one scene pass. */
export const LIMITS = {
  /** How far (metres) a part's drawing may stand past the box it declares, and how much bigger than its
   *  drawing that box may be: the catalogue's sizes are the real ones. */
  boxTol: 0.003,
  boxSlack: 0.03,
  /** How far two parts' boxes may stand in each other, and a cable's corner off its axis. */
  overlapTol: 0.002,
  axisTol: 1e-6,
  /** The floor's thickness under y = 0, and the height of the frame the camera fills above it. */
  floorT: 0.03,
  height: 1.9,
  /** A scene's floor is a square this many metres a side, as every card's is. */
  floorSides: [2.0, 3.0],
  /** A scene says what its source is about through this many concepts. */
  concepts: [3, 5],
  /** Parts a scene places, at least and at most. */
  parts: [3, 16],
  /** A scene from this day on reuses at least `reuseMin` parts first drawn for another scene. */
  reuseFrom: '2026-12-10',
  reuseMin: 2,
  /** A scale track at or under this is drawn at it and hidden. */
  scaleMin: 0.02,
  /** The frames the site's figure audit freezes (seconds), and the least change a track must make between them. */
  frozen: [0.8, 2.6],
  motionMin: 0.02,
  /** A motion's cycle, seconds. */
  cycle: [3, 10],
  /** A cable's radius (metres) and tier when the scene does not say. */
  cableR: 0.003,
  /** Labels a part carries, at least. */
  labelsMin: 4,
} as const;
