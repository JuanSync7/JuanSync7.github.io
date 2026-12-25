import type { Link } from '../../../lib/games/officemania/src/room/link';
import { keptKey } from '../../../lib/games/officemania/web/src/lines';
import { usePhone } from '../../../lib/games/officemania/web/src/sessions';
import PhoneView from './PhoneView';
import { SIDE } from './words';

interface Props {
  /** The name this browser keeps the seat's key under. */
  kept: string;
  /** Which phone of the page this is, from 1. */
  seat: number;
  /** Whether the page holds several phones, so each is called by its number. */
  named: boolean;
  join: () => Promise<Link>;
  onLeave: () => void;
}

/** One phone, holding its own seat on a line to the office. */
export default function Seat({ kept, seat, named, join, onLeave }: Props) {
  const phone = usePhone(keptKey(kept), join, true);
  return <PhoneView phone={phone} seat={seat} name={named ? SIDE.seat(seat) : undefined} onLeave={onLeave} />;
}
