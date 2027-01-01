import { num, nums, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import Floor from './Floor';
import type { TaskProps } from './task-props';

/** The forklift: the spotter's phone shows the stock room, the driver's the four moves laid out as they point. */
export default function ForkliftBody({ item, act }: TaskProps) {
  const v: Fields = item.view;
  const count = (
    <p data-om={H.moved} data-moved={num(v.moved) ?? 0} data-bumps={num(v.bumps) ?? 0}>
      {W.movesSoFar(num(v.moved), num(v.bumps))}
    </p>
  );
  if (item.role === 0)
    return (
      <>
        {count}
        <Floor side={num(v.side) ?? 0} at={num(v.at) ?? 0} bay={num(v.bay) ?? 0} crates={nums(v.crates)} />
      </>
    );
  return (
    <>
      {count}
      <div className="om-pad">
        {strs(v.moves).map((m) => (
          <button type="button" className="om-key" key={m} data-om={H.drive} data-move={m} onClick={() => act({ a: 'drive', move: m })}>
            {W.GRID_MOVE[m] ?? m}
          </button>
        ))}
      </div>
    </>
  );
}
