import { num, str, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import GameButton from '../../GameButton';
import Typed from './Typed';
import type { TaskProps } from './task-props';

/** A parcel passed from desk to desk: the desks in order with the one that has it marked, then this desk's
 *  own part. The first books it out, whoever has it reads its hand-over code, the next types the code heard. */
export default function ParcelBody({ item, act }: TaskProps) {
  const v: Fields = item.view;
  const step = num(v.step) ?? 0;
  const holder = Math.max(0, step - 1);
  const thing = str(v.item) ?? '';
  const chain = (
    <ol className="om-chain" aria-label={W.chainOf(thing)} data-om={H.parcel} data-parcel={thing} data-holder={str(v.with) ?? undefined}>
      {strs(v.chain).map((name, i) => (
        <li key={name} data-at={step > 0 && i === holder ? 'on' : i < holder ? 'past' : undefined}>
          <span>{W.chainDesk(name, i === item.role, step > 0 && i === holder)}</span>
        </li>
      ))}
    </ol>
  );
  if (v.turn === true && step === 0)
    return (
      <>
        {chain}
        <GameButton hook={H.book_out} onClick={() => act({ a: 'sign' })}>
          {W.BUTTON.book_out}
        </GameButton>
      </>
    );
  if (v.holding === true)
    return (
      <>
        {chain}
        <p className="om-memo">
          {W.PART.handover}
          <strong data-om={H.known_code} data-code={str(v.code) ?? undefined}>{str(v.code)}</strong>
        </p>
      </>
    );
  if (v.turn !== true) return chain;
  return (
    <>
      {chain}
      {num(v.tries) ? <p className="om-note">{W.notTheCode(num(v.tries))}</p> : null}
      <Typed word={W.LABEL.code} digits={num(v.digits) ?? 3} done={(code) => act({ a: 'keypad', code })} />
    </>
  );
}
