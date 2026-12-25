import { CONFIG } from '../../../../lib/games/officemania/src/engine/config';
import { clock, str } from '../../../../lib/games/officemania/web/src/read';
import TaskBody from './TaskBody';
import type { TaskProps } from './task-props';

/** One job in the tray: what it is, who it is with, what it is worth, and its own controls. */
export default function Task(p: TaskProps) {
  const { item } = p;
  const say = str(item.view.say);
  const late = item.ms_left !== null && item.ms_left <= CONFIG.page.late_seconds * 1000;
  return (
    <article className="om-task" data-move={item.your_move || undefined} data-timed={item.ms_left !== null || undefined} data-late={late || undefined} data-kind={item.kind} data-task={item.id}>
      <header>
        <h3>{item.title}</h3>
        <span>{item.with.length ? `with ${item.with.join(', ')}` : 'alone'}</span>
        {item.your_move && <span className="om-move">Your move</span>}
        {item.ms_left !== null && <span className="om-timer">{clock(item.ms_left)}</span>}
        <span>{item.value ? `meter +${Math.round(item.value)}` : item.credit ? 'meter +0, pays only you' : 'no score'}</span>
      </header>
      <p>{str(item.view.teach)}</p>
      {item.presence === 'together' && item.with.length > 0 && <p className="om-advice">Go and sit with {item.with.join(' and ')}: this one works best with your phones side by side.</p>}
      <TaskBody {...p} />
      {say && (
        <button type="button" className="om-key om-say" onClick={() => p.say(`${item.with[0] ?? ''}, ${say}`)}>
          Say it in chat
        </button>
      )}
    </article>
  );
}
