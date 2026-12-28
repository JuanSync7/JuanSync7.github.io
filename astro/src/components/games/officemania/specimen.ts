import type { OfficeView, SeatView } from '../../../lib/games/officemania/src/engine/views';
import { seeded } from '../../../lib/games/officemania/src/engine/rng';
import { openHost, type HostSession } from '../../../lib/games/officemania/src/room/host_session';
import { memoryRooms } from '../../../lib/games/officemania/src/room/memory_link';
import { SOLO } from './modes';

/** Officemania's screens at rest, for the page that shows them all and for their blueprints
 *  (/games/officemania/screens/). One real office is opened at the site's build, with one phone that
 *  never presses anything and the practice office's bots, on one fixed draw and a clock moved by
 *  hand: the game's own room and rules deal every view here, and nothing of the game is typed. */

type Card = SeatView['tray'][number];

export interface Moment {
  office: OfficeView;
  seat: SeatView;
}

export interface Specimen {
  code: string;
  host: HostSession;
  lobby: Moment;
  /** A quarter under way, with tasks in the phone's tray, mail and chat. */
  quarter: Moment;
  ended: Moment;
  /** The first card met of each kind and end, with the game's clock when it was met. */
  cards: { card: Card; now: number }[];
}

const DRAW = 20261210;
const CODE = 'SCREEN';
/** The phone's claim on its seat: any key of the room's length would do. */
const SEAT = 'screens-at-rest-seat';
/** A year never runs this long: the loop stops at the ending. */
const LONGEST = 3 * 60 * 60;
/** The quarter is read once the phone holds this many tasks and its colleagues have talked. */
const BUSY = 3;

const isSeat = (x: unknown): x is SeatView => typeof x === 'object' && x !== null && 'tray' in x && 'me' in x;
const copy = <T>(x: T): T => structuredClone(x);

/** Opens the office, plays the year with the phone's hands still, and keeps the moments a screen is drawn from. */
export async function specimen(draw: number = DRAW): Promise<Specimen> {
  const rooms = memoryRooms();
  const kept = new Map<string, string>();
  let now = 0;
  let office: OfficeView | null = null;
  let seat: SeatView | null = null;
  const host = openHost({
    code: CODE,
    link: rooms.host(CODE),
    rng: seeded(draw),
    now: () => now,
    store: { get: (k) => kept.get(k) ?? null, set: (k, v) => void kept.set(k, v) },
    on_view: (v) => (office = v),
  });
  const line = await rooms.join(CODE);
  line.onData((d) => {
    const view: unknown = typeof d === 'object' && d !== null && 'view' in d ? d.view : null;
    if (isSeat(view)) seat = view;
  });
  line.send({ t: 'hello', seat: SEAT });
  while (host.bots() < SOLO.bots) if (host.add_bot() !== null) break;
  const at = (): Moment => {
    if (!office || !seat) throw new Error('officemania screens: the office sent no view');
    return { office: copy(office), seat: copy(seat) };
  };
  const lobby = at();
  const refused = host.start();
  if (refused !== null) throw new Error(`officemania screens: the office did not open: ${refused}`);
  const cards = new Map<string, { card: Card; now: number }>();
  let quarter: Moment | null = null;
  for (let s = 0; s < LONGEST && at().office.phase !== 'ended'; s++) {
    now += 1000;
    host.tick();
    const m = at();
    for (const card of m.seat.tray) {
      const key = `${card.kind} ${card.role}`;
      if (!cards.has(key)) cards.set(key, { card, now: m.seat.clock });
    }
    const talked = m.seat.groups.some((g) => g.posts.length >= BUSY);
    if (!quarter && m.office.phase === 'quarter' && m.seat.tray.length >= BUSY && talked) quarter = m;
  }
  const ended = at();
  if (ended.office.phase !== 'ended' || !quarter) throw new Error('officemania screens: the year did not reach a busy quarter and its ending');
  return { code: CODE, host, lobby, quarter, ended, cards: [...cards.values()] };
}
