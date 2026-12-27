import { roomsBase } from '../../../lib/games/pits/transport';
import { useState } from 'react';
import { SOLO_CODE, type RoomView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import { notEven } from '../../../lib/games/pits/teams';
import { LIMITS } from '../../../lib/games/pits/types';
import GameButton from '../GameButton';
import PlantPreview from './PlantPreview';
import RosterSeat from './RosterSeat';
import SettingsForm from './SettingsForm';
import TeamRoster from './TeamRoster';

interface Props {
  view: RoomView;
  session: Session;
  host: boolean;
  onLeave: () => void;
}

/** The waiting room: the plant and, beside it on a wide screen (under it on a phone), the code to
 *  share and every seat, taken or open, so the list keeps its length as bots come and go; under
 *  them the host's rules. */
export default function Lobby({ view, session, host, onLeave }: Props) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}${window.location.pathname}?room=${view.code}`;
  const solo = view.code === SOLO_CODE;
  const full = view.seats.length >= view.settings.maxPlayers;
  const seated = view.seats.filter((s) => s.connected);
  const here = seated.length;
  const { teams } = view.settings;
  const wait =
    here < LIMITS.players[0]
      ? 'Waiting for a second player'
      : notEven(seated.map((s) => ({ team: s.team ?? undefined })), teams);

  const share = () => {
    const done = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };
    if (typeof navigator.share === 'function')
      void navigator
        .share({ title: 'Meltdown', text: `Join my Meltdown room: ${view.code}`, url: link })
        .catch(() => undefined);
    else void navigator.clipboard.writeText(link).then(done, () => undefined);
  };

  return (
    <div className="pits-panel pits-lobby">
      <div className="pits-lobby-top">
        <PlantPreview view={view} />
        <div className="pits-lobby-side">
          {solo ? (
            <div className="pits-code-block">
              <span className="pits-kicker">// practice table</span>
              <p className="pits-note">You against the bots. Add or remove bots, set the rules, then deal.</p>
            </div>
          ) : (
            <div className="pits-code-block">
              <span className="pits-kicker">// room code</span>
              <strong className="pits-code">{view.code}</strong>
              <GameButton variant="outline" onClick={share}>
                {copied ? 'Link copied' : 'Share the link'}
              </GameButton>
              <p className="pits-note">
                {roomsBase()
                  ? 'Anyone with the code or the link can sit down, from any network.'
                  : 'Anyone with the code or the link can sit down. Some office networks and VPNs may not connect.'}
              </p>
              <p className="pits-note" data-line={roomsBase() ? 'server' : 'direct'}>
                Line: {roomsBase() ? 'room server' : 'browser to browser'}
                {host ? '. Keep this tab open: the room lives in it.' : ''}
              </p>
            </div>
          )}

          <div>
            <span className="pits-kicker">
              // at the table · {view.seats.length} of {view.settings.maxPlayers}
            </span>
            {teams ? (
              <TeamRoster view={view} session={session} host={host} />
            ) : (
              <ul className="pits-roster">
                {view.seats.map((s) => (
                  <RosterSeat key={s.id} seat={s} you={view.you} onKick={host ? (id) => session.kick(id) : undefined} />
                ))}
                {Array.from({ length: Math.max(0, view.settings.maxPlayers - view.seats.length) }, (_, i) => (
                  <li key={`open-${i}`} data-open="">
                    <span>Open seat</span>
                  </li>
                ))}
              </ul>
            )}
            {host && (
              <div className="pits-add">
                <GameButton variant="outline" onClick={() => session.addBot()} disabled={full}>
                  {full ? 'The table is full' : 'Add a bot'}
                </GameButton>
              </div>
            )}
          </div>
        </div>
      </div>

      <div>
        <span className="pits-kicker">// house rules{host ? '' : ' · set by the host'}</span>
        <SettingsForm
          settings={view.settings}
          seated={view.seats.length}
          onChange={host ? (next) => session.setSettings(next) : undefined}
        />
      </div>

      {host && teams > 0 && wait && <p className="pits-note">{wait} Add bots, or move somebody, until the teams are level.</p>}
      <div className="pits-actions">
        {host ? (
          <GameButton onClick={() => session.start()} disabled={wait !== null}>
            {wait ? (teams ? 'Waiting for even teams' : wait) : teams ? `Deal for ${teams} teams of ${here / teams}` : `Deal for ${here} players`}
          </GameButton>
        ) : (
          <p className="pits-status" role="status">
            Waiting for the host to deal.
          </p>
        )}
        <GameButton variant="outline" onClick={onLeave}>
          {host && !solo ? 'Close the room' : 'Leave'}
        </GameButton>
      </div>
    </div>
  );
}
