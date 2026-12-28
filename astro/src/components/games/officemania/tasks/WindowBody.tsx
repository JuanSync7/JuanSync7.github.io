import { num, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import GameButton from '../../GameButton';
import Junction from './Junction';
import Lanes from './Lanes';
import type { TaskProps } from './task-props';

/** The tasks two phones play at once: the biscuit tin over the jar, and the coffee run's passenger and driver. */
export default function WindowBody({ item, act }: TaskProps) {
  const v: Fields = item.view;
  const lead = item.role === 0;
  if (item.kind === 'biscuit_jar') {
    const lanes = num(v.lanes) ?? 0;
    const score = <p>{W.caught(num(v.caught), num(v.need), num(v.spilled))}</p>;
    if (lead)
      return (
        <>
          {score}
          <Lanes lanes={lanes} at={num(v.tin)} mark={W.LABEL.tin} />
          <GameButton hook={H.pour} onClick={() => act({ a: 'pour' })}>
            {W.BUTTON.pour}
          </GameButton>
        </>
      );
    return (
      <>
        {score}
        <Lanes lanes={lanes} at={num(v.jar)} mark={W.LABEL.jar} pick={(lane) => act({ a: 'jar', lane })} />
      </>
    );
  }
  const at = num(v.at) ?? 0;
  const progress = (
    <p data-om={H.junction} data-at={at}>
      {W.junctionOf(Math.min(at + 1, num(v.length) ?? at + 1), num(v.length), num(v.crashes))}
    </p>
  );
  if (lead)
    return (
      <>
        {progress}
        <Junction turn={strs(v.route)[at] ?? null} words={W.turnAt(at + 1)} />
        <p className="om-memo om-route">
          {strs(v.route).map((m, i) => (
            <span key={i} data-at={i === at ? 'on' : i < at ? 'past' : undefined}>
              {m}
            </span>
          ))}
        </p>
      </>
    );
  return (
    <>
      {progress}
      <Junction turn={null} words={W.SAY.junction} />
      <div className="om-picks">
        {strs(v.moves).map((m) => (
          <button type="button" className="om-key" key={m} data-om={H.drive} data-move={m} onClick={() => act({ a: 'drive', move: m })}>
            {W.MOVE[m] ?? m}
          </button>
        ))}
      </div>
    </>
  );
}
