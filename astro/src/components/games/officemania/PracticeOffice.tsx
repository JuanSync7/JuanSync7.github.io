import { useEffect, useState } from 'react';
import { memoryRooms } from '../../../lib/games/officemania/src/room/memory_link';
import { useHost } from '../../../lib/games/officemania/web/src/sessions';
import { SAY } from '../../../lib/games/officemania/web/src/words/common';
import { OWN } from './hooks';
import type { Mode } from './modes';
import Office from './Office';
import Seat from './Seat';
import { useDrawn } from './useDrawn';
import { FIRST, REGION, SIDE } from './words';

interface Props {
  code: string;
  mode: Mode;
  onNew: () => void;
  onLeave: () => void;
}

/** An office and its phones in one page, joined with no network. Bots take the desks no phone has. */
export default function PracticeOffice({ code, mode, onNew, onLeave }: Props) {
  const [rooms] = useState(memoryRooms);
  const { view, host, error } = useHost(
    code,
    () => rooms.host(code),
    (h) => {
      if (h.game().phase === 'lobby') while (h.bots() < mode.bots) if (h.add_bot() !== null) break;
    },
  );
  // On a narrow screen one side shows at a time: the office screen (0) while it is set up, the first phone once it opens.
  const [side, setSide] = useState(0);
  const setup = view === null || view.phase === 'lobby';
  useEffect(() => setSide(setup ? 0 : 1), [setup]);
  // The office is drawn when its screen and every phone of the page are: a phone that came a frame later
  // would push the foot down in sight.
  const [phones, setPhones] = useState(0);
  useDrawn(Boolean(error) || (view !== null && phones >= mode.phones));
  if (error) return <p className="om-note">{error}</p>;
  if (!view || !host.current) return <p role="status">{SAY.opening}</p>;
  const seats = Array.from({ length: mode.phones }, (_x, i) => i + 1);
  const many = mode.phones > 1;
  return (
    <div
      className="om-practice"
      data-side={side === 0 ? 'office' : 'phone'}
      data-setup={setup || undefined}
      data-table={many || undefined}
    >
      {/* A newcomer is the host here and nothing else says so: the one press that starts the game is named first. */}
      {setup && (
        <p className="om-first">
          <strong>{FIRST.lead}</strong> {many ? FIRST.phones : FIRST.phone}
        </p>
      )}
      <div className="om-tabs om-sides" role="group" aria-label={SIDE.group}>
        <button type="button" data-om={OWN.side_office} aria-pressed={side === 0} onClick={() => setSide(0)}>
          {SIDE.office}
        </button>
        {seats.map((n) => (
          <button
            type="button"
            key={n}
            data-om={OWN.side_phone}
            data-seat={n}
            aria-pressed={side === n}
            onClick={() => setSide(n)}
          >
            {many ? SIDE.seat(n) : SIDE.phone}
          </button>
        ))}
      </div>
      {/* Both screens of the game on one page. Where there is no room beside the phone, the office screen
          stands over it as a band: the CEO meter and the newest of the news. */}
      <section className="om-side" data-is="office" aria-label={SIDE.office}>
        <p className="om-region" aria-hidden="true">
          {REGION.office}
        </p>
        <Office view={view} code={code} host={host.current} joinUrl={null} onNew={onNew} />
      </section>
      <section className="om-side" data-is="phones" aria-label={many ? REGION.phones : SIDE.phone}>
        <p className="om-region" aria-hidden="true">
          {many ? REGION.phones : REGION.phone}
        </p>
        <div className="om-seats">
          {seats.map((n) => (
            <div className="om-seat" key={n} data-shown={side === n || undefined}>
              <Seat
                kept={`${mode.kept}-seat${n === 1 ? '' : `-${n}`}`}
                seat={n}
                named={many}
                join={() => rooms.join(code)}
                onLeave={onLeave}
                onDrawn={() => setPhones((n) => n + 1)}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
