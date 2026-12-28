import { useLayoutEffect } from 'react';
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
  /** Called once, in the frame this phone is first drawn whole (or has said why it cannot be). */
  onDrawn: () => void;
}

/** One phone, holding its own seat on a line to the office. */
export default function Seat({ kept, seat, named, join, onLeave, onDrawn }: Props) {
  const phone = usePhone(keptKey(kept), join, true);
  const drawn = phone.view !== null || phone.status.s !== 'connecting';
  useLayoutEffect(() => {
    if (drawn) onDrawn();
    // Told once, when the phone is first whole: the page counts its phones.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawn]);
  return <PhoneView phone={phone} seat={seat} name={named ? SIDE.seat(seat) : undefined} onLeave={onLeave} />;
}
