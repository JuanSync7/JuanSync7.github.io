import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';

/** One line of the office news: its words for the room, and what it is as data beside them (its kind,
 *  and what that kind has of the task, the people named, the value or the cost, the quarter). */
export default function NewsLine({ news: n, hidden = false }: { news: OfficeView['news'][number]; hidden?: boolean }) {
  return (
    <li
      hidden={hidden}
      data-om={H.news_line}
      data-kind={n.kind}
      data-task={'task' in n ? n.task : undefined}
      data-names={'names' in n ? JSON.stringify(n.names) : undefined}
      data-value={'value' in n ? n.value : undefined}
      data-cost={'cost' in n ? n.cost : undefined}
      data-quarter={'quarter' in n ? n.quarter : undefined}
      data-met={'met' in n ? String(n.met) : undefined}
    >
      {n.line}
    </li>
  );
}
