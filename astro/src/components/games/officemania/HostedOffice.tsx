import { FAILURE_WORDS } from '../../../lib/games/officemania/src/room/link';
import { hostOver, keptKey } from '../../../lib/games/officemania/web/src/lines';
import { useHost } from '../../../lib/games/officemania/web/src/sessions';
import * as C from '../../../lib/games/officemania/web/src/words/common';
import * as W from '../../../lib/games/officemania/web/src/words/start';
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
          <GameButton onClick={() => window.location.reload()}>{error === FAILURE_WORDS.replaced ? W.BUTTON.take_back : W.BUTTON.try_again}</GameButton>
          <GameButton variant="outline" onClick={onNew}>
            {C.BUTTON.open_new}
          </GameButton>
        </div>
      </div>
    );
  // The office and its staff are kept on this screen, so a lost line costs the room a pause and nothing else.
  if (lost)
    return (
      <p className="om-note" role="status">
        {W.hostLost(lost)}
      </p>
    );
  if (!view || !host.current) return <p role="status">{C.SAY.opening}</p>;
  return (
    <div className="om-screen">
      <Office view={view} code={code} host={host.current} joinUrl={joinLink(code)} onNew={onNew} />
    </div>
  );
}
