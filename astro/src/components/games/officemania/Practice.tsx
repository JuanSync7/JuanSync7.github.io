import { useState } from 'react';
import { officeCode } from './edge';
import PracticeOffice from './PracticeOffice';

const KEPT = 'officemania:solo-code';

/** A practice office: the office screen, your phone, and bots at the other desks. A reload keeps the game. */
export default function Practice({ onLeave }: { onLeave: () => void }) {
  const [code, setCode] = useState(() => officeCode(KEPT));
  return <PracticeOffice key={code} code={code} onNew={() => setCode(officeCode(KEPT, true))} onLeave={onLeave} />;
}
