import { list, num, str, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import { field, type TaskProps } from './task-props';

/** This phone's own diary: a key for each time it is free, and each busy time read but not pressed. */
export default function DiaryBody({ item, act }: TaskProps) {
  const v: Fields = item.view;
  const diary = list(v.diary).flatMap((d) => {
    const time = str(field(d, 'time'));
    return time === null ? [] : [{ time, free: field(d, 'free') === true }];
  });
  const picked = num(v.picked);
  return (
    <>
      {strs(v.mismatch).length ? <p className="om-note">{W.pickedDifferent(strs(v.mismatch))}</p> : null}
      <ul className="om-diary" data-om={H.diary} data-people={JSON.stringify(item.with)} data-free={JSON.stringify(diary.filter((d) => d.free).map((d) => d.time))}>
        {diary.map((d, i) => (
          <li key={d.time}>
            {d.free ? (
              <button type="button" className="om-key" data-om={H.slot} data-time={d.time} data-on={i === picked ? '' : undefined} aria-pressed={i === picked} onClick={() => act({ a: 'pick', field: 0, choice: i })}>
                {W.timeFree(d.time, i === picked)}
              </button>
            ) : (
              <span className="om-busy">{W.timeBusy(d.time)}</span>
            )}
          </li>
        ))}
      </ul>
      {picked !== null ? <p>{W.waitingPick(strs(v.waiting))}</p> : null}
    </>
  );
}
