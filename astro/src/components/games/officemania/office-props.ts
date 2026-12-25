import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import type { HostSession } from '../../../lib/games/officemania/src/room/host_session';

/** What the office screen is drawn from: the office's view, and the host's own controls. */
export interface OfficeProps {
  view: OfficeView;
  code: string;
  host: HostSession;
  /** Where a phone joins, or null when this office takes no phones. */
  joinUrl: string | null;
  onNew: () => void;
}
