import type { Link } from '../../../lib/games/officemania/src/room/link';
import { keptKey } from '../../../lib/games/officemania/web/src/lines';
import { usePhone } from '../../../lib/games/officemania/web/src/sessions';
import PhoneView from './PhoneView';

interface Props {
  /** The name this browser keeps the seat's key under. */
  kept: string;
  join: () => Promise<Link>;
  onLeave: () => void;
}

/** One phone, holding its own seat on a line to the office. */
export default function Seat({ kept, join, onLeave }: Props) {
  const phone = usePhone(keptKey(kept), join, true);
  return <PhoneView phone={phone} onLeave={onLeave} />;
}
