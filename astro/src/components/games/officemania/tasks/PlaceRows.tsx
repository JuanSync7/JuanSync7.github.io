import { num } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import type { TaskProps } from './task-props';

interface Props {
  items: string[];
  slots: number;
  /** Where each thing already is, as the task's view holds it: null until it is placed. */
  got: unknown[];
  act: TaskProps['act'];
}

/** A row for each thing to put somewhere, with a key for each numbered place, or where it already is. */
export default function PlaceRows({ items, slots, got, act }: Props) {
  return (
    <>
      {items.map((it, i) => (
        <div className="om-row" key={it} data-om={H.row} data-item={it}>
          <span data-om={H.row_label}>{it}</span>
          {got[i] !== null ? (
            <span>{W.inPlace(num(got[i]))}</span>
          ) : (
            <span className="om-picks">
              {Array.from({ length: slots }, (_x, s) => (
                <button type="button" className="om-key" key={s} data-om={H.place} data-slot={s + 1} aria-label={W.itemTo(it, s + 1)} onClick={() => act({ a: 'place', item: i, slot: s + 1 })}>
                  {s + 1}
                </button>
              ))}
            </span>
          )}
        </div>
      ))}
    </>
  );
}
