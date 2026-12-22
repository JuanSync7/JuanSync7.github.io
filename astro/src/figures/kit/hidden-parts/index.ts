// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
/** Hidden parts: a library of named, labelled parts for 3D isometric hidden-line drawings, and the kernel
 *  that composes a scene from them and checks it holds together. See README.md. */
export type { Axis, Fill, Ink, Pen, Tier, V3 } from './pen.ts';
export { definePart, num, paramsOf, toneOf } from './part.ts';
export type { Action, Anchor, Box, Built, Category, Channel, Does, Mover, Param, Params, Part, Top } from './part.ts';
export { act, ACTION_NAMES, ACTIONS, CARRIED, doesIssues, rides, SLIDING, turns } from './actions.ts';
export type { ActionDef, Loop } from './actions.ts';
export { entryOf, PARTS, partOf, search } from './catalogue.ts';
export { auditCatalogue, auditPart } from './audit.ts';
export {
  anchorOf,
  buildSpec,
  doesOf,
  frameOf,
  layout,
  moveSpec,
  restOf,
  splitRef,
  tracksOf,
  worldBox,
} from './compose.ts';
export type { Concept, Link, Placed, Placement, Run, Spec } from './compose.ts';
export { checkSpec } from './coherence.ts';
export {
  checkVariety,
  dayOf,
  earlier,
  leadRepeats,
  leadShares,
  originIssues,
  overlap,
  recentListing,
  recentOf,
  reuseOf,
} from './variety.ts';
export { cardOf, coverOf, screenChange, shotsAt } from './screen.ts';
export type { Shot } from './screen.ts';
export { compositionIssues, compositionLine, compositionOf } from './composition.ts';
export type { Composition } from './composition.ts';
export { shapeIssues } from './shape.ts';
export { holds, stem, synonymsOf } from './words.ts';
export { SYNONYMS } from './synonyms.ts';
export { axisOf, ease, play, thenBack, thereAndBack, valueAt } from './motion.ts';
export type { Motion, MoverLike, Played, Rest, Track } from './motion.ts';
export { boundsOf, MeasurePen } from './measure.ts';
export type { Aabb, Mark } from './measure.ts';
export { carried, nameIn, placed, toWorld } from './place.ts';
export { LIMITS } from './limits.ts';
export { drawerFront, legs, padlock, slatsX } from './parts/pieces.ts';
