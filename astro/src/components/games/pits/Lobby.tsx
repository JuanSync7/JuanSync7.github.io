import { roomsBase } from '../../../lib/games/pits/transport';
import { useState } from 'react';
import { SOLO_CODE, type RoomView } from '../../../lib/games/pits/protocol';
import type { Session } from '../../../lib/games/pits/session';
import { LIMITS } from '../../../lib/games/pits/types';
import GameButton from '../GameButton';
import PlantPreview from './PlantPreview';
import SettingsForm from './SettingsForm';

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
  const here = view.seats.filter((s) => s.connected).length;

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
            <ul className="pits-roster">
              {view.seats.map((s) => (
                <li key={s.id} data-away={!s.connected || undefined}>
                  <span>
                    {s.name}
                    {s.id === view.you ? ' (you)' : ''}
                  </span>
                  <span className="pits-tag">{s.host ? 'host' : s.bot ? 'bot' : s.connected ? 'ready' : 'away'}</span>
                  {host && !s.host && (
                    <button
                      type="button"
                      className="pits-remove"
                      onClick={() => session.kick(s.id)}
                      aria-label={`Remove ${s.name}`}
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
              {Array.from({ length: Math.max(0, view.settings.maxPlayers - view.seats.length) }, (_, i) => (
                <li key={`open-${i}`} data-open="">
                  <span>Open seat</span>
                </li>
              ))}
            </ul>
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

      <div className="pits-actions">
        {host ? (
          <GameButton onClick={() => session.start()} disabled={here < LIMITS.players[0]}>
            {here < LIMITS.players[0] ? 'Waiting for a second player' : `Deal for ${here} players`}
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
