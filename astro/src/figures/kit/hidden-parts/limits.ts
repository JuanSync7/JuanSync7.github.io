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
   *  `from` is a scene of an earlier day, a home card's name or `library`), but for its run's origin
   *  (`Spec.origin`). From the first radar day since round 3 of the eval (10 December 2026): the fourteen back
   *  days reuse 2 to 7 parts each, and garmr, drawn before them, is the run's origin. */
  reuseFrom: '2026-11-21',
  reuseMin: 2,
  /** Variety across days, a trial set from the round-1 eval of 10 December 2026 (R-SC-11, R-SC-12): a scene
   *  from `varietyFrom` on names a signature part (one no scene of the last `varietyWindow` placed), and
   *  shares at most `varietyMax` of its parts with each of them (Jaccard: shared catalogue ids over all ids
   *  of the two). At 0.34 a scene of six parts may share two with any one day before it. */
  varietyFrom: '2026-11-21',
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
  /** Composition (R-SC-16; composition.ts): at rest, parts stand over `floorFill` of the floor (seen from
   *  above, cells `floorCell` a side), over at least `quarterMin` of each quarter of it, and cover at least
   *  `cardFill` of the card. Prominence (R-SC-17): the signature part covers at least `signatureMin` of the
   *  card, and the hot piece at least `hotMin`, with at least `hotPhoneMin` whole pixels on the `phoneCard`
   *  px phone card. A trial set on round 2 of the eval (10 December 2026) from the eight radar specs: the good
   *  ones (garmr, the six round-1 finals, sonnet's diderot of round 2) read floor 0.280 to 0.429, their least
   *  quarter 0.06 and up, card 0.160 and up, a signature 0.0435 and up, a hot piece 0.0020 and up with 149
   *  whole phone pixels and up, but for round 1's two tesseract scenes, whose hot needle (the fault round 1
   *  named) reads 0.0001 and 1 px. Sonnet's tesseract of round 2, mostly empty floor with its FPGA card a
   *  few pixels, reads floor 0.243, a quarter 0.00, card 0.130, signature 0.0022, hot 0.0001; its ratchet,
   *  the pawl a few pixels at phone size, hot 0.0006 and 33 px, floor 0.166, card 0.085. The home cards are
   *  drawn by hand, not specs, and are not held to it. */
  floorCell: 0.02,
  floorFill: [0.26, 0.6],
  quarterMin: 0.04,
  cardFill: 0.145,
  phoneCard: 358,
  signatureMin: 0.008,
  hotMin: 0.0012,
  hotPhoneMin: 60,
  /** Labels a part carries, at least. */
  labelsMin: 4,
} as const;
