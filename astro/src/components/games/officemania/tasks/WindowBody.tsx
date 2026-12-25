import { num, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import GameButton from '../../GameButton';
import Junction from './Junction';
import Lanes from './Lanes';
import type { TaskProps } from './task-props';

const MOVES: Record<string, string> = { L: 'Left', S: 'Straight', R: 'Right' };

/** The jobs two phones play at once: the biscuit tin over the jar, and the coffee run's passenger and driver. */
export default function WindowBody({ item, act }: TaskProps) {
  const v: Fields = item.view;
  const lead = item.role === 0;
  if (item.kind === 'biscuit_jar') {
    const lanes = num(v.lanes) ?? 0;
    const score = (
      <p>
        Caught {num(v.caught)} of {num(v.need)}, spilled {num(v.spilled)}.
      </p>
    );
    if (lead)
      return (
        <>
          {score}
          <Lanes lanes={lanes} at={num(v.tin)} mark="tin" />
          <GameButton onClick={() => act({ a: 'pour' })}>Pour</GameButton>
        </>
      );
    return (
      <>
        {score}
        <Lanes lanes={lanes} at={num(v.jar)} mark="jar" pick={(lane) => act({ a: 'jar', lane })} />
      </>
    );
  }
  const at = num(v.at) ?? 0;
  const progress = (
    <p>
      Junction {Math.min(at + 1, num(v.length) ?? at + 1)} of {num(v.length)}. Crashes: {num(v.crashes)}.
    </p>
  );
  if (lead)
    return (
      <>
        {progress}
        <Junction turn={strs(v.route)[at] ?? null} words={`The turn to take at junction ${at + 1}`} />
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
      <Junction turn={null} words="A junction. Your colleague knows the way." />
      <div className="om-picks">
        {strs(v.moves).map((m) => (
          <button type="button" className="om-key" key={m} onClick={() => act({ a: 'drive', move: m })}>
            {MOVES[m] ?? m}
          </button>
        ))}
      </div>
    </>
  );
}
