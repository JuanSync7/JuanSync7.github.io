import type { ReactNode } from 'react';
import type { SeatView } from '../../../lib/games/pits/protocol';

interface Props {
  seat: SeatView;
  you: string;
  /** Given to the host: remove a player from the room. */
  onKick?: (pid: string) => void;
  /** A control for this seat, before its remove button. */
  children?: ReactNode;
}

/** One taken seat in the waiting room's list. */
export default function RosterSeat({ seat: s, you, onKick, children }: Props) {
  return (
    <li data-away={!s.connected || undefined}>
      <span>
        {s.name}
        {s.id === you ? ' (you)' : ''}
      </span>
      <span className="pits-tag">{s.host ? 'host' : s.bot ? 'bot' : s.connected ? 'ready' : 'away'}</span>
      {children}
      {onKick && !s.host && (
        <button type="button" className="pits-remove" onClick={() => onKick(s.id)} aria-label={`Remove ${s.name}`}>
          ×
        </button>
      )}
    </li>
  );
}
