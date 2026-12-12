// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import type { Pen, V3 } from './pen.ts';

/** What a component of the library is: a real object, drawn at its real size in metres, with the words it is
 *  found by and the places other parts and cables meet it. The catalogue (catalogue.ts) lists every one.
 *
 *  Its own frame: the origin is the centre of its footprint on the ground it stands on, y up, and its front
 *  (where its doors, dials and labels are) faces +x or +z, the two faces the one isometric view sees. */

export type Category = 'surface' | 'furniture' | 'storage' | 'machine' | 'flow' | 'record' | 'freight' | 'item';
/** What a motion sets on a mover: a move along, a turn about, a growth up its own axis, or a share of its lines
 *  drawn in. A mover never declares a channel bare: it declares an action (actions.ts) that drives one. */
export type Channel = 'moveX' | 'moveY' | 'moveZ' | 'turnX' | 'turnY' | 'turnZ' | 'scaleY' | 'reveal';
/** The closed vocabulary of motion (actions.ts says what each means, the channels it may drive and what the part
 *  must have for it to make sense). */
export type Action =
  | 'slide'
  | 'open'
  | 'spin'
  | 'run'
  | 'swing'
  | 'press'
  | 'lift'
  | 'stack'
  | 'travel'
  | 'fill'
  | 'type'
  | 'tick'
  | 'scribble'
  | 'trace'
  | 'connect'
  | 'print'
  | 'blink';

/** One way a mover moves, and the mechanism that lets it: a slide names its guide, an open its hinge edge and
 *  stop, a spin its axle. A scene's track names the action, and the checks hold the track to this. */
export interface Does {
  action: Action;
  /** The channel it drives, about or along the part's own axis. */
  channel: Channel;
  /** The mechanism, as a person would name it: the guide or rail a slide runs in, the hinge edge an open turns
   *  on, the axle a spin turns on, the pivot a swing hangs from, the column a press runs down, what a lift
   *  raises it out of, the seat a stack sets it on, the screen or sheet a drawn action draws on. */
  by: string;
  /** The values it may take, from its rest (0) to its stops: metres along, radians about, a share (0..1) for
   *  fill and the drawn actions. Left out for a spin, which turns on for ever. */
  range?: readonly [number, number];
  /** A spin: the step after which it looks the same again (radians: a turn, or a tooth of a wheel). A loop
   *  advances it by whole steps. */
  period?: number;
  /** It rides another mover of the part (a label on its card, a tape on its reel, a tag on a level): its track
   *  is that mover's track of the same action, its values `times` that mover's. */
  with?: string;
  times?: number;
}
/** [x0, y0, z0, x1, y1, z1] in the part's own frame. */
export type Box = readonly [number, number, number, number, number, number];
export type Params = Readonly<Record<string, number>>;

export interface Param {
  default: number;
  min: number;
  max: number;
  /** What it sets, with its unit. */
  means: string;
}

export interface Anchor {
  /** In the part's own frame. */
  at: V3;
  /** port: a cable plugs in here, on a face. tie: a thread or cable is tied here, with no plug. */
  kind: 'port' | 'tie';
  means: string;
}

/** A surface other parts stand on: its height and the area on it (x0, z0, x1, z1), in the part's frame. */
export interface Top {
  y: number;
  area: readonly [number, number, number, number];
}

export interface Mover {
  /** Its name within the part; in a scene it is `<instance>.<name>`. */
  name: string;
  /** Where it turns or grows from, in the part's frame. */
  pivot: V3;
  /** Every way it moves (actions.ts), each with its mechanism. */
  does: readonly Does[];
  /** The space it fills at rest beyond the part's box (a barrier's boom across a lane), if any. */
  reach?: Box;
  means: string;
}

export interface Built {
  /** The name of this part's piece that is the scene's one hot (signal) thing, or null. */
  hot: string | null;
}

export interface Part {
  /** Stable, kebab-case, never reused for another thing. */
  id: string;
  /** What it is, as a person would name it. */
  name: string;
  /** What it depicts, in one line: the real object and its pieces. */
  depicts: string;
  /** The concepts it can stand for in a scene, one or two words each: how the catalogue is searched. */
  labels: readonly string[];
  category: Category;
  /** The ground it stands on: the floor, a top of another part (a desk, a bench), or either. */
  stands: 'floor' | 'top' | 'any';
  /** The face its detail is on. A scene may turn it only so this face still faces +x or +z. `any`: it reads
   *  the same from every side. */
  front: 'x' | 'z' | 'any';
  params: Readonly<Record<string, Param>>;
  /** Everything it draws at rest, movers included unless they have a reach. */
  box(p: Params): Box;
  /** The part of the ground it stands on: (x0, z0, x1, z1). */
  foot(p: Params): readonly [number, number, number, number];
  anchors(p: Params): Readonly<Record<string, Anchor>>;
  tops(p: Params): Readonly<Record<string, Top>>;
  /** Free space inside its box where another part may stand on the floor (under a desk). */
  bays(p: Params): Readonly<Record<string, Box>>;
  movers(p: Params): readonly Mover[];
  /** When the whole part may move as one (a parcel carried along), how: a `travel` on what carries it. */
  carried: readonly Does[];
  /** Its pieces that may be the scene's hot thing (a mover's name, or a named piece). */
  hot: readonly string[];
  /** How a hot piece is drawn hot: by default in the hot tier on the ground (`outline`); `solid`, filled with
   *  the signal, only for a plain small whole solid with nothing drawn on its faces (a token, a needle, a lamp). */
  hotFill?: Readonly<Record<string, 'solid' | 'outline'>>;
  /** The scene it was first drawn for: a home card's name or a radar piece's id. */
  from: string;
  /** Draws it in its own frame. Every call is inside `k.object('body' | <piece>, …)` or a mover. */
  build(k: Pen, p: Params, o: Built): void;
}

/** A part's params with the defaults filled in. */
export function paramsOf(part: Part, given: Params = {}): Params {
  return Object.fromEntries(Object.entries(part.params).map(([k, v]) => [k, given[k] ?? v.default]));
}

/** Reads param `name`; a part asks only for its own params, so a missing one is a bug in the part. */
export function num(p: Params, name: string): number {
  const v = p[name];
  if (v === undefined) throw new Error(`hidden-parts: param ${name} is not set`);
  return v;
}

const none = (): Readonly<Record<string, never>> => ({});

/** A part with the fields most parts leave empty filled in. */
export function definePart(
  p: Omit<Part, 'params' | 'tops' | 'bays' | 'movers' | 'carried' | 'hot' | 'anchors'> & Partial<Part>,
): Part {
  return {
    params: {},
    tops: none,
    bays: none,
    movers: () => [],
    carried: [],
    hot: [],
    anchors: none,
    ...p,
  };
}

/** The tier a piece is drawn in: hot when it is the scene's hot thing, else `rest`. */
export const toneOf = (o: Built, piece: string, rest: 'edge' | 'soft' | 'faint' = 'edge') =>
  o.hot === piece ? ('hot' as const) : rest;
