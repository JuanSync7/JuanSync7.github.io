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
  /** A loop closes (code `loop`; the owner, 11 December 2026: "the animation loop at start at end need to be side
   *  by side frames"). Beside each track's own closure (actioncheck.ts), its rate over the last `loopEps` seconds of
   *  the cycle and over the first may differ by at most `loopRate` a second (metres, radians or a share):
   *  an eased track rests at both (0), a steady one runs at one rate, so any honest track reads 0 apart. */
  loopEps: 0.00001,
  loopRate: 0.01,
  /** The site's frame check on the wrap (code `wrap`): the scene is posed `wrapStep` seconds before the cycle's
   *  end and `wrapStep` after its start, two frames apart at 60 a second, and drawn on the `phoneCard` px card.
   *  No line endpoint may move more than `wrapMove` px between them, and at most `wrapDrawn` px of line may
   *  appear or go. Set on the seventeen radar scenes of 12 December 2026, once each loop closed: fifteen read
   *  0.00 px moved (every track at rest at the wrap), the two with reels turning steadily 0.51 and 0.55 px,
   *  and none drew or lost any line. The scenes as they were before, each popping its parts back at the wrap,
   *  moved tens of px. So 1.5 px leaves a steady reel room and still fails any restart a reader could see. */
  wrapStep: 1 / 60,
  wrapMove: 1.5,
  wrapDrawn: 2,
  /** The lead action's variety (code `lead`; the owner, 11 December 2026: "the animation are always something
   *  sliding"). A scene from `leadFrom` on does not lead with the action any of the last `leadWindow` scenes led
   *  with, and once the library holds `leadShareFrom` scenes no action leads more than `leadShare` of them. A
   *  trial: with seventeen actions to pick from, three days without a repeat and a quarter of the library at
   *  most leaves every action open again within the week, and no one action can become the house style. */
  leadFrom: '2026-11-21',
  /** The way back (code `return`; the owner, 22 December 2026, asked whether a loop's second half should play
   *  the story backwards or undo it with real actions: "Use real actions"). A scene from `returnFrom` on
   *  brings each thing back by its own action at its own time (the press lifts, the barrier falls after the car
   *  has passed), never as its first half mirrored; carries nothing along a lane or belt, which could only come
   *  back by running backwards; and clears a drawn thing (typed, written, printed) within `clearMax` seconds, as a
   *  screen clears or a page is turned, never un-written stroke by stroke. The scenes before it are as they were
   *  drawn. `clearMax` is a trial value: a quick wipe a reader sees as one action at the card's 24 frames. */
  returnFrom: '2026-12-22',
  clearMax: 0.5,
  leadWindow: 3,
  leadShare: 0.25,
  leadShareFrom: 8,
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
   *  `cardFill` of the card. Prominence (R-SC-17): the signature covers at least `signatureMin` of the card. A
   *  trial set on round 2 of the eval (10 December 2026) from the eight radar specs: the good ones (garmr, the six
   *  round-1 finals, sonnet's diderot of round 2) read floor 0.280 to 0.429, their least quarter 0.06 and up,
   *  card 0.160 and up, a signature 0.0435 and up. Sonnet's tesseract of round 2, mostly empty floor with its
   *  FPGA card a few pixels, reads floor 0.243, a quarter 0.00, card 0.130, signature 0.0022; its ratchet floor
   *  0.166, card 0.085. The home cards are drawn by hand, not specs, and are not held to it.
   *
   *  The hot piece is a small accent drawn in the hot tier (hotshape.ts; the owner, 10 December 2026), so what
   *  the eye lands on is its lines, not an area: its lines run at least `hotInkMin` px at rest on the
   *  `phoneCard` px phone card (screen.ts inkOf: a solid's outline all round, a line half its outline). Until
   *  then the measure was the piece's area, 0.0012 of the card and 60 whole phone pixels, set when a hot piece
   *  was a whole filled slab; the six home cards the owner pointed to read 0.0004 to 0.0122 and 6 to 1076 px
   *  by it, the needle failing both. By lines they read: the plotted trace 52 px, the cube and the puck 56
   *  each, the needle and its hub 67, the padlock 91, the file 112, the gate's band 171 (the pen head, 19, is
   *  drawn with the trace). The least whole accent, the trace, sets the limit. */
  floorCell: 0.02,
  floorFill: [0.26, 0.6],
  quarterMin: 0.04,
  cardFill: 0.145,
  phoneCard: 358,
  signatureMin: 0.008,
  hotInkMin: 50,
  /** The hot thing is a small accent on or in an object (hotshape.ts, code `hot-shape`; the owner, 10 December
   *  2026). Set from the six home cards drawn by hand, each accent's outline seen along the view as a share of
   *  what holds it: the file 0.025 of its archive, the padlock 0.019 of its cabinet, the needle 0.016 of its
   *  meter, the pen head 0.006 of its plotter; the plotted trace, lines only, 0.156. In square metres seen,
   *  the file reads 0.035, the padlock 0.035, the cube and the puck (tokens that are a whole part, filled with
   *  the signal) 0.039 and 0.038: an accent is small when it is at most `tokenArea`, or at most `accentShare`
   *  of its part. The gate's top band (0.35 of its gateway, laid over its
   *  top) is the one card the rule does not admit: a slab on a face. A slab covers a face it lies on wholly;
   *  the padlock covers 2% of its door. */
  accentShare: 0.05,
  accentLineShare: 0.2,
  tokenArea: 0.05,
  faceCover: 0.5,
  /** Labels a part carries, at least. */
  labelsMin: 4,
} as const;
