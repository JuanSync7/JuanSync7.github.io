import type { Fact } from '../../../../lib/games/officemania/src/engine/facts';
import type { Action } from '../../../../lib/games/officemania/src/engine/types';
import type { SeatView } from '../../../../lib/games/officemania/src/engine/views';

export interface TaskProps {
  item: SeatView['tray'][number];
  now: number;
  act: (action: Action) => void;
  /** Posts a line in the group everyone is in, with what it says as data beside it. */
  say: (text: string, fact: Fact | undefined) => void;
  /** Whether this card's line was already said from this phone. */
  said?: boolean;
  /** Opens mail or chat. A group's id opens chat on that group; a draft opens a new mail or a new group with what the card names filled in. */
  go: (tab: 'mail' | 'chat', group?: number | null, draft?: Draft) => void;
}

/** What a card names for the mail or the group it asks for, as its view holds it. */
export interface Draft {
  to?: string | null;
  file?: string | null;
  group?: string | null;
  members?: string[];
}

/** What a button holds as plain data beside its hook. */
export type GameData = Readonly<Record<`data-${string}`, string | number | undefined>>;

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

/** One named field of a thing a task's view lists, or null. */
export const field = (x: unknown, key: string): unknown => (isRecord(x) && key in x ? x[key] : null);

/** A thing a task's view lists, as its fields: empty when it is no such thing. */
export const fields = (x: unknown): Record<string, unknown> => (isRecord(x) ? x : {});
