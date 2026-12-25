import { FAILURE_WORDS } from '../../../lib/games/officemania/src/room/link';
import { hostOver, keptKey } from '../../../lib/games/officemania/web/src/lines';
import { useHost } from '../../../lib/games/officemania/web/src/sessions';
import GameButton from '../GameButton';
import { joinLink } from './edge';
import Office from './Office';

interface Props {
  code: string;
  /** The room server's address. */
  base: string;
  onNew: () => void;
}

/** An office open for phones: this browser holds the game, and the room server only passes messages. */
export default function HostedOffice({ code, base, onNew }: Props) {
  const { view, host, error, lost } = useHost(code, () => hostOver(base, code, keptKey(`officemania:host-key:${code}`)));
  // Trying again comes first: this screen still holds the office, and a new office would leave its staff behind.
  if (error)
    return (
      <div className="om-panel om-stopped" role="status">
        <p className="om-note">{error}</p>
        <div className="om-actions">
          <GameButton onClick={() => window.location.reload()}>{error === FAILURE_WORDS.replaced ? 'Take the office back on this screen' : 'Try again'}</GameButton>
          <GameButton variant="outline" onClick={onNew}>
            Open a new office
          </GameButton>
        </div>
      </div>
    );
  // The office and its staff are kept on this screen, so a lost line costs the room a pause and nothing else.
  if (lost)
    return (
      <p className="om-note" role="status">
        The office screen lost its connection. {lost} The office and its staff are kept.
      </p>
    );
  if (!view || !host.current) return <p role="status">Opening the office.</p>;
  return (
    <div className="om-screen">
      <Office view={view} code={code} host={host.current} joinUrl={joinLink(code)} onNew={onNew} />
    </div>
  );
}
