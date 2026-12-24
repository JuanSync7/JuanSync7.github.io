import type { Dispatch } from 'react';
import { FACES } from '../../lib/palette/fonts';
import type { Action, Studio } from '../../lib/palette/state';

/** The two faces the preview reads in, and the body contrast the suggestions aim for. */
export default function TypePanel({ s, dispatch }: { s: Studio; dispatch: Dispatch<Action> }) {
  return (
    <section className="pal-panel" aria-labelledby="pal-type-title">
      <h2 id="pal-type-title">Type and reading</h2>
      {(['heading', 'body'] as const).map((which) => (
        <label key={which} className="pal-field">
          <span>{which === 'heading' ? 'headings' : 'body text'}</span>
          <select value={s[which]} onChange={(e) => dispatch({ type: 'font', which, id: e.target.value })}>
            {FACES.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label className="pal-field pal-target">
        <span>body contrast to aim for {s.target.toFixed(1)}:1</span>
        <input
          type="range"
          min={4.5}
          max={16}
          step={0.5}
          value={s.target}
          onChange={(e) => dispatch({ type: 'target', target: Number(e.target.value) })}
        />
      </label>
      <p className="pal-note">
        Suggested inks land near this contrast on the ground. The Contrast tab checks every pair against WCAG 2.2.
      </p>
    </section>
  );
}
