import { useState } from 'react';
import { officeCode } from './edge';
import type { Mode } from './modes';
import PracticeOffice from './PracticeOffice';

/** An office held in this page: the office screen and its phones, with bots at the desks no phone has. A reload keeps the game. */
export default function Practice({ mode, onLeave }: { mode: Mode; onLeave: () => void }) {
  const kept = `${mode.kept}-code`;
  const [code, setCode] = useState(() => officeCode(kept));
  return <PracticeOffice key={code} code={code} mode={mode} onNew={() => setCode(officeCode(kept, true))} onLeave={onLeave} />;
}
