import { CONFIG } from '../../../../lib/games/officemania/src/engine/config';
import { clock, str } from '../../../../lib/games/officemania/web/src/read';
import { timeLeft } from '../../../../lib/games/officemania/web/src/words/common';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import GameButton from '../../GameButton';
import TaskBody from './TaskBody';
import type { TaskProps } from './task-props';

/** The ends of a task whose whole part is to tell a colleague what only this phone shows: the card has nothing else to press. */
const TELLS = new Set(['door_code', 'coffee_order', 'coffee_run', 'filing', 'org_chart', 'wires']);

/** One task in the tray: what it is, who it is with, what it is worth, and its own controls. */
export default function Task(p: TaskProps) {
  const { item } = p;
  const say = str(item.view.say);
  // Telling is that end's one move, so its button is the card's main press until it has been pressed once (the phone remembers which cards spoke).
  const tells = item.role === 0 && TELLS.has(item.kind) && !p.said;
  const late = item.ms_left !== null && item.ms_left <= CONFIG.page.late_seconds * 1000;
  return (
    <article className="om-task" data-om={H.task} data-kind={item.kind} data-task={item.id} data-role={item.role} data-with={item.with[0] ?? undefined} data-move={item.your_move || undefined} data-timed={item.ms_left !== null || undefined} data-late={late || undefined}>
      <header>
        <h3 data-om={H.task_title}>{item.title}</h3>
        <span>{item.with.length ? W.withNames(item.with) : W.LABEL.alone}</span>
        {item.your_move && <span className="om-move">{W.LABEL.your_move}</span>}
        {item.ms_left !== null && <span className="om-timer">{timeLeft(clock(item.ms_left))}</span>}
        <span>{item.value ? W.meterPlus(Math.round(item.value)) : item.credit ? W.LABEL.pays_only_you : W.LABEL.no_score}</span>
      </header>
      <p>{str(item.view.teach)}</p>
      {item.presence === 'together' && item.with.length > 0 && <p className="om-advice">{W.sitWith(item.with)}</p>}
      <TaskBody {...p} />
      {say && (
        <GameButton hook={H.say} variant={tells ? 'signal' : 'outline'} data={{ 'data-fact': item.view.fact ? JSON.stringify(item.view.fact) : undefined }} onClick={() => p.say(W.sayTo(item.with[0] ?? '', say), item.view.fact)}>
          {W.BUTTON.say}
        </GameButton>
      )}
    </article>
  );
}
