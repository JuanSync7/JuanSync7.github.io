import { useEffect, useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import { memoryRooms } from '../../../lib/games/officemania/src/room/memory_link';
import { useHost } from '../../../lib/games/officemania/web/src/sessions';
import { SAY } from '../../../lib/games/officemania/web/src/words/common';
import Office from './Office';
import Seat from './Seat';
import { SIDE } from './words';

type Side = 'office' | 'phone';
const SIDES: readonly [Side, string][] = [
  ['office', SIDE.office],
  ['phone', SIDE.phone],
];

interface Props {
  code: string;
  onNew: () => void;
  onLeave: () => void;
}

/** An office and one phone in one page, joined with no network. Bots take the other desks. */
export default function PracticeOffice({ code, onNew, onLeave }: Props) {
  const [rooms] = useState(memoryRooms);
  const { view, host, error } = useHost(
    code,
    () => rooms.host(code),
    (h) => {
      if (h.game().phase === 'lobby') while (h.bots() < CONFIG.bots.solo_bots) if (h.add_bot() !== null) break;
    },
  );
  // On a narrow screen one side shows at a time: the office screen while it is set up, the phone once it opens.
  const [side, setSide] = useState<Side>('office');
  const setup = view === null || view.phase === 'lobby';
  useEffect(() => setSide(setup ? 'office' : 'phone'), [setup]);
  if (error) return <p className="om-note">{error}</p>;
  if (!view || !host.current) return <p role="status">{SAY.opening}</p>;
  return (
    <div className="om-practice" data-side={side}>
      <div className="om-tabs om-sides" role="group" aria-label={SIDE.group}>
        {SIDES.map(([s, word]) => (
          <button type="button" key={s} aria-pressed={side === s} onClick={() => setSide(s)}>
            {word}
          </button>
        ))}
      </div>
      <Office view={view} code={code} host={host.current} joinUrl={null} onNew={onNew} />
      <Seat kept="officemania:solo-seat" join={() => rooms.join(code)} onLeave={onLeave} />
    </div>
  );
}
