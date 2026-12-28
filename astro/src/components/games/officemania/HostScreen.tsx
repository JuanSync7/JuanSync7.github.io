import { useState } from 'react';
import { officeCode } from './edge';
import HostedOffice from './HostedOffice';

const KEPT = 'officemania:host-code';

/** This screen as the office, under a code it keeps across a reload. */
export default function HostScreen({ base }: { base: string }) {
  const [code, setCode] = useState(() => officeCode(KEPT));
  return <HostedOffice key={code} code={code} base={base} onNew={() => setCode(officeCode(KEPT, true))} />;
}
