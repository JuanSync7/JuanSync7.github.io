import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import GameButton from '../GameButton';
import OfficeSettings from './OfficeSettings';
import type { OfficeProps } from './office-props';

/** Company setup: who is at which desk, the bots, the settings, and the button that opens the office. */
export default function OfficeLobby({ view, host, code, joinUrl }: OfficeProps) {
  const [said, setSaid] = useState<string | null>(null);
  const staff = view.desks.length;
  return (
    <>
      <section className="om-panel">
        <h3 className="om-kicker">// company setup</h3>
        {joinUrl ? (
          <p className="om-join">
            Join from a phone at <strong>{joinUrl}</strong> with this code: <strong className="om-code">{code}</strong>
          </p>
        ) : (
          <p>A practice office. Your phone is beside this screen.</p>
        )}
        <p className="om-about">Everyone is given a made-up name. Talk to find out who is who.</p>
        <ul className="om-desks">
          {view.desks.map((d) => (
            <li key={d.desk} data-away={!d.connected || undefined}>
              <span className="om-desk-no">Desk {d.desk}</span> {d.first} {d.last}, {d.title}
            </li>
          ))}
        </ul>
        <div className="om-row">
          <span>Bots at desks: {host.bots()}</span>
          <span className="om-picks">
            <button type="button" className="om-key" onClick={() => setSaid(host.add_bot())}>
              Add a bot
            </button>
            <button type="button" className="om-key" disabled={host.bots() === 0} onClick={() => setSaid(host.remove_bot())}>
              Send one home
            </button>
          </span>
        </div>
      </section>
      <OfficeSettings view={view} host={host} said={setSaid} />
      <div className="om-open">
        <GameButton disabled={staff < CONFIG.players.min} onClick={() => setSaid(host.start())}>
          Open the office
        </GameButton>
        {staff < CONFIG.players.min && <p className="om-note">An office needs {CONFIG.players.min} people. Add a bot.</p>}
        {said && (
          <p className="om-note" role="status">
            Not done: {said}.
          </p>
        )}
      </div>
    </>
  );
}
