import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import { notDone } from '../../../lib/games/officemania/web/src/words/common';
import * as W from '../../../lib/games/officemania/web/src/words/office';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import GameButton from '../GameButton';
import OfficeSettings from './OfficeSettings';
import type { OfficeProps } from './office-props';
import { cut } from './words';

/** Company setup: who is at which desk, the bots, the button that opens the office, and under it the settings. */
export default function OfficeLobby({ view, host, code, joinUrl }: OfficeProps) {
  // What the office refused: a press on the desks or the open button is answered beside them, a setting under the settings.
  const [said, setSaid] = useState<string | null>(null);
  const [unset, setUnset] = useState<string | null>(null);
  const staff = view.desks.length;
  return (
    <>
      <section className="om-panel">
        <h3 className="om-kicker">{W.HEAD.setup}</h3>
        {joinUrl ? (
          <p className="om-join">
            {W.PART.join_at}
            <strong>{joinUrl}</strong>
            {W.PART.join_code}
            <strong className="om-code">{code}</strong>
          </p>
        ) : (
          <p>{W.SAY.practice}</p>
        )}
        <p className="om-about">{W.SAY.made_up}</p>
        <ul className="om-desks">
          {view.desks.map((d) => {
            const [desk, who] = cut(W.deskHired(d.desk, d.first, d.last, d.title));
            return (
              <li key={d.desk} data-om={H.desk} data-desk={d.desk} data-name={`${d.first} ${d.last}`} data-away={d.connected ? undefined : ''}>
                <span className="om-desk-no">{desk}</span> {who}
              </li>
            );
          })}
        </ul>
        <div className="om-row">
          <span>{W.botsAtDesks(host.bots())}</span>
          <span className="om-picks">
            <button type="button" className="om-key" data-om={H.add_bot} onClick={() => setSaid(host.add_bot())}>
              {W.BUTTON.add_bot}
            </button>
            <button type="button" className="om-key" data-om={H.remove_bot} disabled={host.bots() === 0} onClick={() => setSaid(host.remove_bot())}>
              {W.BUTTON.remove_bot}
            </button>
          </span>
        </div>
        {/* The one press a first game needs stands with the desks, in the first window: the settings under it are for later games. */}
        <div className="om-open">
          <GameButton hook={H.open_office} disabled={staff < CONFIG.players.min} onClick={() => setSaid(host.start())}>
            {W.BUTTON.open}
          </GameButton>
          {staff < CONFIG.players.min && <p className="om-note">{W.officeNeeds(CONFIG.players.min)}</p>}
          {said && (
            <p className="om-note" role="status">
              {notDone(said)}
            </p>
          )}
        </div>
      </section>
      <OfficeSettings view={view} host={host} said={setUnset} />
      {unset && (
        <p className="om-note" role="status">
          {notDone(unset)}
        </p>
      )}
    </>
  );
}
