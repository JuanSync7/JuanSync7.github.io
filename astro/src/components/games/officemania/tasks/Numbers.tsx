import { useState } from 'react';
import { less, more } from '../../../../lib/games/officemania/web/src/words/tasks';
import GameButton from '../../GameButton';
import { HOOK } from '../hooks';

interface Props {
  labels: string[];
  most: number;
  start: number[];
  done: (n: number[]) => void;
  word: string;
  /** The name a check finds the hand-in button by. */
  hook: string;
}

/** A column of counts, each stepped up and down, and the button that hands them in. */
export default function Numbers({ labels, most, start, done, word, hook }: Props) {
  const [n, setN] = useState(start);
  const change = (i: number, d: number): void => setN(n.map((x, at) => (at === i ? Math.max(0, Math.min(most, x + d)) : x)));
  return (
    <>
      {labels.map((label, i) => (
        <div className="om-row" key={label}>
          <span data-om={HOOK.itemLabel}>{label}</span>
          <span className="om-stepper">
            <button type="button" className="om-key" data-om={HOOK.less} data-at={i} aria-label={less(label)} onClick={() => change(i, -1)}>
              -
            </button>
            <output>{n[i] ?? 0}</output>
            <button type="button" className="om-key" data-om={HOOK.more} data-at={i} aria-label={more(label)} onClick={() => change(i, 1)}>
              +
            </button>
          </span>
        </div>
      ))}
      <GameButton hook={hook} onClick={() => done(n)}>
        {word}
      </GameButton>
    </>
  );
}
