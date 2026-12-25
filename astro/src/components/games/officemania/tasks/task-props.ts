import type { Action } from '../../../../lib/games/officemania/src/engine/types';
import type { SeatView } from '../../../../lib/games/officemania/src/engine/views';

export interface TaskProps {
  item: SeatView['tray'][number];
  now: number;
  act: (action: Action) => void;
  /** Posts a line in the group everyone is in. */
  say: (text: string) => void;
  /** Opens mail or chat. A group's id opens chat on that group. */
  go: (tab: 'mail' | 'chat', group?: number | null) => void;
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

/** One named field of a thing a task's view lists, or null. */
export const field = (x: unknown, key: string): unknown => (isRecord(x) && key in x ? x[key] : null);
