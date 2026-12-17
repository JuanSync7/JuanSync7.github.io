import type { Dispatch } from 'react';
import { HARMONIES, type Harmony } from '../../lib/palette/harmony';
import type { Action, Studio } from '../../lib/palette/state';

/** How a pick suggests the other colours: the harmony, whether it suggests at all, and once more. */
export default function SuggestRow({ s, dispatch }: { s: Studio; dispatch: Dispatch<Action> }) {
  return (
    <div className="pal-suggest">
      <label className="pal-field">
        <span>harmony</span>
        <select
          value={s.harmony}
          onChange={(e) => {
            const harmony = HARMONIES.find((h): h is Harmony => h === e.target.value);
            if (harmony) dispatch({ type: 'harmony', harmony });
          }}
        >
          {HARMONIES.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
      </label>
      <div className="pal-switches">
        <button
          type="button"
          className="pal-toggle"
          aria-pressed={s.auto}
          onClick={() => dispatch({ type: 'auto', on: !s.auto })}
        >
          auto-suggest
        </button>
        <button type="button" className="pal-toggle" onClick={() => dispatch({ type: 'resuggest' })}>
          suggest again
        </button>
      </div>
    </div>
  );
}
