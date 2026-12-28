import { joinOver, keptKey } from '../../../lib/games/officemania/web/src/lines';
import { usePhone } from '../../../lib/games/officemania/web/src/sessions';
import PhoneView from './PhoneView';

interface Props {
  code: string;
  /** The room server's address. */
  base: string;
  onLeave: () => void;
}

/** A phone joined to an office by its code, through the room server. */
export default function JoinedPhone({ code, base, onLeave }: Props) {
  const phone = usePhone(keptKey(`officemania:seat:${code}`), () => joinOver(base, code), true);
  return <PhoneView phone={phone} onLeave={onLeave} />;
}
