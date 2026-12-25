import { list, num, nums, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import Numbers from './Numbers';
import Places from './Places';
import type { TaskProps } from './task-props';

/** The tasks where one colleague holds a plan and the other puts things in places: a coffee order, a
 *  filing cabinet, a torn chart, a monitor's cables. */
export default function PlacingBody({ item, act }: TaskProps) {
  const v: Fields = item.view;
  const lead = item.role === 0;
  const tries = num(v.tries) ? <p className="om-note">{W.notRight(num(v.tries))}</p> : null;
  const items = strs(v.items);
  const slots = num(v.slots) ?? 0;
  if (lead) {
    const plan = nums(v.plan);
    return (
      <>
        <ul className="om-memo om-plain">
          {items.map((it, i) => (
            <li key={it}>
              {it}: <strong>{plan[i]}</strong>
            </li>
          ))}
        </ul>
        {item.kind !== 'coffee_order' && <Places kind={item.kind} slots={slots} items={items} where={plan} />}
      </>
    );
  }
  if (v.tray === true)
    return (
      <>
        {tries}
        <Numbers labels={items} most={slots} start={items.map(() => 0)} word={W.BUTTON.serve} done={(counts) => act({ a: 'serve', counts })} />
      </>
    );
  const got = list(v.got);
  return (
    <>
      {tries}
      <Places kind={item.kind} slots={slots} items={items} where={got.map((g) => num(g))} />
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
