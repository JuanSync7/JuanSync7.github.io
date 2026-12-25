import { CONFIG } from '../../../../lib/games/officemania/src/engine/config';
import { clock, str } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK } from '../hooks';
import TaskBody from './TaskBody';
import type { TaskProps } from './task-props';

/** One task in the tray: what it is, who it is with, what it is worth, and its own controls. */
export default function Task(p: TaskProps) {
  const { item } = p;
  const say = str(item.view.say);
  const late = item.ms_left !== null && item.ms_left <= CONFIG.page.late_seconds * 1000;
  return (
    <article className="om-task" data-om={HOOK.task} data-end={item.role === 0 ? 'first' : 'second'} data-with={item.with.join('|')} data-says={say ? '' : undefined} data-move={item.your_move || undefined} data-timed={item.ms_left !== null || undefined} data-late={late || undefined} data-kind={item.kind} data-task={item.id}>
      <header>
        <h3>{item.title}</h3>
        <span>{item.with.length ? W.withNames(item.with) : W.LABEL.alone}</span>
        {item.your_move && <span className="om-move">{W.LABEL.your_move}</span>}
        {item.ms_left !== null && <span className="om-timer">{clock(item.ms_left)}</span>}
        <span>{item.value ? W.meterPlus(Math.round(item.value)) : item.credit ? W.LABEL.pays_only_you : W.LABEL.no_score}</span>
      </header>
      <p>{str(item.view.teach)}</p>
      {item.presence === 'together' && item.with.length > 0 && <p className="om-advice">{W.sitWith(item.with)}</p>}
      <TaskBody {...p} />
      {say && (
        <button type="button" className="om-key om-say" data-om={HOOK.say} onClick={() => p.say(W.sayTo(item.with[0] ?? '', say))}>
          {W.BUTTON.say}
        </button>
      )}
    </article>
  );
}
