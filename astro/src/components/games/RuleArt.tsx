import type { CSSProperties } from 'react';
import type { Drawing } from '../../figures/kit/cards/tutorial';
import { moveVars } from './rule-art';
import './rule-step.css';

/** A rulebook drawing in React: the kit's marks as paths and its words set over them, moving as
 *  rule-step.css plays them. RuleStep.astro draws the same drawings on the rules page. */
export default function RuleArt({ drawing, label }: { drawing: Drawing; label: string }) {
  return (
    <figure className="rule-step-art" role="img" aria-label={label}>
      <svg viewBox="0 0 100 56" aria-hidden="true">
        {drawing.art.map((m, i) => (
          <path
            key={i}
            d={m.d}
            className={`rs-${m.role}`}
            data-hot={m.accent || undefined}
            data-move={m.move?.kind}
            style={moveVars(m.move) as CSSProperties}
          />
        ))}
      </svg>
      {drawing.labels.map((l, i) => (
        <span
          key={i}
          className="rs-label"
          style={{ left: `${l.at[0]}%`, top: `${(l.at[1] / 56) * 100}%`, ...moveVars(l.move) } as CSSProperties}
          data-hot={l.hot || undefined}
          data-boxed={l.boxed || undefined}
          data-on={l.on || undefined}
          data-move={l.move?.kind}
          aria-hidden="true"
        >
          {l.text}
        </span>
      ))}
    </figure>
  );
}
