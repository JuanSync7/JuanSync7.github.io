import { useState } from 'react';
import { HOOK } from '../hooks';

/** One line to type and the button that sends it. `digits` makes it a keypad of that many figures. */
export default function Typed({ word, digits, done }: { word: string; digits?: number; done: (text: string) => void }) {
  const [text, setText] = useState('');
  return (
    <form
      className="om-row"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) done(text.trim());
        setText('');
      }}
    >
      <input className="om-input" data-om={HOOK.entry} aria-label={word} value={text} inputMode={digits ? 'numeric' : 'text'} maxLength={digits ?? 60} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="om-key" data-om={HOOK.enter}>
        {word}
      </button>
    </form>
  );
}
