import type { Dispatch } from 'react';
import type { Mode } from '../../lib/palette/harmony';
import type { Action, Studio } from '../../lib/palette/state';

interface Props {
  s: Studio;
  dispatch: Dispatch<Action>;
  whole: boolean;
  onWhole: (on: boolean) => void;
  onFull: () => void;
}

const MODES: Mode[] = ['light', 'dark'];

/** The top of the side panel, above every tab: which theme is being edited, and where else to
 *  see the result (the whole site, or the preview alone on the screen). */
export default function SideHead({ s, dispatch, whole, onWhole, onFull }: Props) {
  return (
    <div className="pal-side-head">
      <div className="pal-seg" role="radiogroup" aria-label="Theme being edited">
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={s.mode === m}
            onClick={() => dispatch({ type: 'mode', mode: m })}
          >
            {m}
          </button>
        ))}
      </div>
      <p className="pal-preview-label">{s.linked ? 'dark follows light' : 'dark edited by hand'}</p>
      <div className="pal-switches">
        {s.linked ? null : (
          <button type="button" className="pal-toggle" onClick={() => dispatch({ type: 'relink' })}>
            derive dark from light
          </button>
        )}
        <button type="button" className="pal-toggle" aria-pressed={whole} onClick={() => onWhole(!whole)}>
          paint the whole site
        </button>
        <button type="button" className="pal-toggle" onClick={onFull}>
          full screen
        </button>
      </div>
    </div>
  );
}
