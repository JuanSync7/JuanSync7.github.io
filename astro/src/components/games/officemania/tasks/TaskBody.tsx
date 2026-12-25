import { clock, list, num, nums, str, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import GameButton from '../../GameButton';
import { HOOK } from '../hooks';
import Numbers from './Numbers';
import PlacingBody from './PlacingBody';
import PrinterBox from './PrinterBox';
import Typed from './Typed';
import WindowBody from './WindowBody';
import { field, type TaskProps } from './task-props';

/** A task's own controls, by its kind and by which end of it this phone holds. It shows the task's view and sends actions; it holds no rule. */
export default function TaskBody(p: TaskProps) {
  const { item, now, act, go } = p;
  const v: Fields = item.view;
  const lead = item.role === 0;
  const main = (hook: string, word: string, on: () => void) => (
    <GameButton hook={hook} onClick={on}>
      {word}
    </GameButton>
  );
  const tries = (words: (n: number | null) => string) => (num(v.tries) ? <p className="om-note">{words(num(v.tries))}</p> : null);
  switch (item.kind) {
    case 'timesheet': {
      const hours = nums(v.hours);
      const days = W.DAYS;
      const labels = hours.map((_h, i) => W.dayLabel(hours.length > days.length ? Math.floor(i / days.length) + 1 : null, days[i % days.length] ?? ''));
      return (
        <>
          <p className="om-memo" data-om={HOOK.notes}>
            {W.yourNotes(labels, hours)}
          </p>
          {list(v.wrong).length ? <p className="om-note">{W.daysWrong(list(v.wrong).length)}</p> : null}
          <Numbers labels={labels} most={24} start={hours.map(() => 0)} word={W.BUTTON.submit_timesheet} hook={HOOK.submitTimesheet} done={(n) => act({ a: 'timesheet', hours: n })} />
        </>
      );
    }
    case 'approve':
      return main(HOOK.approve, W.BUTTON.approve, () => act({ a: 'approve' }));
    case 'send_file':
      if (lead) return v.sent === true ? <p>{W.SAY.sent}</p> : main(HOOK.writeMail, W.BUTTON.write_mail, () => go('mail'));
      return num(v.arrived) === null ? <p>{W.SAY.nothing_arrived}</p> : main(HOOK.openInbox, W.BUTTON.in_inbox, () => go('mail'));
    case 'introduce':
      if (v.typed === true) return <p>{W.SAY.typed_yours}</p>;
      return (
        <>
          <p className="om-memo">
            {W.PART.staff_number}
            <strong data-om={HOOK.ownNumber}>{str(v.yours)}</strong>
          </p>
          {tries(W.notTheirNumber)}
          <Typed word={W.LABEL.their_number} digits={num(v.digits) ?? 4} done={(code) => act({ a: 'keypad', code })} />
        </>
      );
    case 'door_code':
      if (lead)
        return (
          <p className="om-memo">
            {str(v.room)}
            {W.PART.code}
            <strong data-om={HOOK.heldCode}>{str(v.code)}</strong>
          </p>
        );
      return (
        <>
          {tries(W.notTheCode)}
          <Typed word={W.LABEL.code} digits={num(v.digits) ?? 4} done={(code) => act({ a: 'keypad', code })} />
        </>
      );
    case 'same_answer':
      if (v.typed === true) return <p>{W.SAY.typed}</p>;
      return (
        <>
          {list(v.mismatch).length ? <p className="om-note">{W.answersDiffered(strs(v.mismatch))}</p> : null}
          <Typed word={W.LABEL.answer} done={(text) => act({ a: 'answer', text })} />
        </>
      );
    case 'start_group':
      if (lead && v.started !== true) return main(HOOK.startGroupInChat, W.BUTTON.start_group, () => go('chat'));
      if (lead) return <p>{W.waitingReply(strs(v.waiting))}</p>;
      return v.replied === true ? <p>{W.SAY.replied}</p> : main(HOOK.replyInChat, W.BUTTON.reply_in_chat, () => go('chat', num(v.group)));
    case 'expense_claim': {
      if (v.turn !== true) return null;
      const receipts = nums(v.receipts);
      if (receipts.length)
        return (
          <div className="om-picks">
            {receipts.map((r, i) => (
              <button type="button" className="om-key" key={i} data-om={HOOK.receipt} data-amount={r} onClick={() => act({ a: 'claim', receipt: i })}>
                {W.receipt(r)}
              </button>
            ))}
          </div>
        );
      return main(HOOK.signClaim, v.next === null ? W.BUTTON.pay : W.BUTTON.sign, () => act({ a: 'sign' }));
    }
    case 'polish_profile': {
      const wait = (num(v.ready_at) ?? 0) - now;
      const next = list(v.fields).findIndex((f) => field(f, 'picked') === null && typeof f === 'object' && f !== null && 'picked' in f);
      if (next < 0) return null;
      const name = str(field(list(v.fields)[next], 'name'));
      return (
        <>
          <p>
            {name}
            {wait > 0 ? W.readyIn(clock(wait)) : ''}
          </p>
          <div className="om-picks">
            {Array.from({ length: num(v.choices) ?? 0 }, (_x, i) => (
              <button type="button" className="om-key" key={i} data-om={HOOK.profilePick} disabled={wait > 0} onClick={() => act({ a: 'pick', field: next, choice: i })}>
                {name} {i + 1}
              </button>
            ))}
          </div>
        </>
      );
    }
    case 'printer':
      return (
        <>
          <PrinterBox message={str(v.message) ?? ''} />
          {tries(W.didNothing)}
          <div className="om-picks">
            {list(v.controls).map((c) => {
              const key = str(field(c, 'key'));
              return key ? (
                <button type="button" className="om-key" key={key} data-om={HOOK.printerKey} data-key={key} onClick={() => act({ a: 'press', key })}>
                  {str(field(c, 'label'))}
                </button>
              ) : null;
            })}
          </div>
        </>
      );
    case 'coffee_order':
    case 'filing':
    case 'org_chart':
    case 'wires':
      return <PlacingBody {...p} />;
    case 'biscuit_jar':
    case 'coffee_run':
      return <WindowBody {...p} />;
    default:
      return null;
  }
}
