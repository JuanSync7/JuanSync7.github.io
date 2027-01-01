import { counted } from '../../../lib/games/officemania/web/src/words/office';
import { cut } from './words';

/** One row of a list the game writes as "name: count", with the count set apart at the row's end. */
export default function Counted({ name, n }: { name: string; n: number }) {
  const [who, count] = cut(counted(name, n), true);
  return (
    <li>
      <span>{who}</span>
      <span>{count}</span>
    </li>
  );
}
