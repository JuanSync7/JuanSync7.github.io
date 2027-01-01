import { joinOver, keptKey } from '../../../lib/games/officemania/web/src/lines';
import { usePhone } from '../../../lib/games/officemania/web/src/sessions';
import PhoneView from './PhoneView';
import { useDrawn } from './useDrawn';

interface Props {
  code: string;
  /** The room server's address. */
  base: string;
  onLeave: () => void;
}

/** A phone joined to an office by its code, through the room server. */
export default function JoinedPhone({ code, base, onLeave }: Props) {
  const phone = usePhone(keptKey(`officemania:seat:${code}`), () => joinOver(base, code), true);
  useDrawn(phone.view !== null || phone.status.s !== 'connecting');
  return <PhoneView phone={phone} onLeave={onLeave} />;
}
