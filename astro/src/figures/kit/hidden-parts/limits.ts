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
  /** A scene from this day on reuses at least `reuseMin` parts first drawn for an earlier scene (a part whose
   *  `from` is a scene of an earlier day, a home card's name or `library`). */
  reuseFrom: '2026-12-10',
  reuseMin: 2,
  /** Variety across days, a trial set from the round-1 eval of 10 December 2026 (R-SC-11, R-SC-12): a scene
   *  from `varietyFrom` on names a signature part (one no scene of the last `varietyWindow` placed), and
   *  shares at most `varietyMax` of its parts with each of them (Jaccard: shared catalogue ids over all ids
   *  of the two). At 0.34 a scene of six parts may share two with any one day before it. */
  varietyFrom: '2026-12-10',
  varietyWindow: 7,
  varietyMax: 0.34,
  /** A scale track at or under this is drawn at it and hidden. */
  scaleMin: 0.02,
  /** The frames the site's figure audit freezes (seconds), and the least change a track must make between them. */
  frozen: [0.8, 2.6],
  motionMin: 0.02,
  /** The figure audit's least change of the card between those frames (the site's thresholds.json
   *  `motionMin`: the mean change of every pixel's colour), and how many times it the spec's estimate of that
   *  change must reach. The estimate (screen.ts) was set against the audit on ten scenes of the round-1 eval
   *  (10 December 2026): the audit read 0.79 to 1.77 times the estimate, so 1.25 times keeps a spec the
   *  estimate passes above the audit's minimum. */
  auditMotion: 0.0012,
  motionMargin: 1.25,
  /** The card the estimate draws at: the audit's width and the radar figure's aspect, in pixels, and the
   *  room the camera leaves round the frame (the site's frameCamera margin). */
  card: [640, 492],
  cardMargin: 1.02,
  /** A motion's cycle, seconds. */
  cycle: [3, 10],
  /** A cable's radius (metres) and tier when the scene does not say. */
  cableR: 0.003,
  /** The site's cable rule, mirrored so a route the build would refuse fails at the spec: a lead crosses at
   *  most `cableAir` metres of air (more than `cableRest` from every solid, and not hanging straight down),
   *  judged every `cableStep`, and leaves or meets a port straight for at least `cableLead` (its plug is
   *  3.5 cm long and is laid along that run). */
  cableAir: 0.06,
  cableRest: 0.012,
  cableStep: 0.01,
  cableLead: 0.04,
  /** A port on a part that stands on a top sits at most this high on it, so its lead can lie down on the top. */
  portTopMax: 0.04,
  /** At rest (the audit's first frame): the hot piece shows at least `hotSeenMin` of the lines it shows alone,
   *  and every placed part at least `partSeenMin` of the lines it shows standing alone. The site's hidden-line
   *  check measures both on the culled drawing. A trial set from the round-1 eval (10 December 2026): the six
   *  finished scenes read 0.44 and up for the hot piece and 0.66 and up for a part; a sheet shut in its drawer
   *  read 0 and a lectern behind a cabinet 0. */
  hotSeenMin: 0.3,
  partSeenMin: 0.4,
  /** Labels a part carries, at least. */
  labelsMin: 4,
} as const;
