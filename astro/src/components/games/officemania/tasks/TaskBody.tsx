import { clock, list, num, nums, str, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import GameButton from '../../GameButton';
import CablesBody from './CablesBody';
import DiaryBody from './DiaryBody';
import ForkliftBody from './ForkliftBody';
import Numbers from './Numbers';
import ParcelBody from './ParcelBody';
import PlacingBody from './PlacingBody';
import PlantsBody from './PlantsBody';
import PrinterBox from './PrinterBox';
import Typed from './Typed';
import WindowBody from './WindowBody';
import { field, type GameData, type TaskProps } from './task-props';

/** A task's own controls, by its kind and by which end of it this phone holds. It shows the task's view and sends actions; it holds no rule. */
export default function TaskBody(p: TaskProps) {
  const { item, now, act, go } = p;
  const v: Fields = item.view;
  const lead = item.role === 0;
  const main = (hook: string, word: string, on: () => void, data?: GameData) => (
    <GameButton hook={hook} data={data} onClick={on}>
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
          <p className="om-memo">{W.yourNotes(labels, hours)}</p>
          {list(v.wrong).length ? <p className="om-note">{W.daysWrong(list(v.wrong).length)}</p> : null}
          <Numbers labels={labels} most={24} start={hours.map(() => 0)} word={W.BUTTON.submit_timesheet} noted={hours} done={(n) => act({ a: 'timesheet', hours: n })} />
        </>
      );
    }
    case 'approve':
      return main(H.approve, W.BUTTON.approve, () => act({ a: 'approve' }));
    case 'send_file':
      if (lead) return v.sent === true ? <p>{W.SAY.sent}</p> : main(H.write_mail, W.BUTTON.write_mail, () => go('mail', null, { to: str(v.to), file: str(v.file) }), { 'data-file': str(v.file) ?? undefined, 'data-to': str(v.to) ?? undefined });
      return num(v.arrived) === null ? <p>{W.SAY.nothing_arrived}</p> : main(H.open_inbox, W.BUTTON.in_inbox, () => go('mail'));
    case 'introduce':
      if (v.typed === true) return <p>{W.SAY.typed_yours}</p>;
      return (
        <>
          <p className="om-memo">
            {W.PART.staff_number}
            <strong data-om={H.own_number} data-number={str(v.yours) ?? undefined}>{str(v.yours)}</strong>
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
            <strong data-om={H.known_code} data-code={str(v.code) ?? undefined}>{str(v.code)}</strong>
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
      if (lead && v.started !== true) return main(H.start_group, W.BUTTON.start_group, () => go('chat', null, { group: str(v.name), members: strs(v.members) }), { 'data-group': str(v.name) ?? undefined, 'data-members': JSON.stringify(strs(v.members)) });
      if (lead) return <p>{W.waitingReply(strs(v.waiting))}</p>;
      return v.replied === true ? <p>{W.SAY.replied}</p> : main(H.reply_in_chat, W.BUTTON.reply_in_chat, () => go('chat', num(v.group)), { 'data-group': str(v.name) ?? undefined });
    case 'expense_claim': {
      if (v.turn !== true) return null;
      const receipts = nums(v.receipts);
      if (receipts.length)
        return (
          <div className="om-picks" data-om={H.receipts} data-claim={num(v.amount) ?? undefined}>
            {receipts.map((r, i) => (
              <button type="button" className="om-key" key={i} data-om={H.receipt} data-amount={r} onClick={() => act({ a: 'claim', receipt: i })}>
                {W.receipt(r)}
              </button>
            ))}
          </div>
        );
      return main(H.sign, v.next === null ? W.BUTTON.pay : W.BUTTON.sign, () => act({ a: 'sign' }));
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
              <button type="button" className="om-key" key={i} data-om={H.pick} disabled={wait > 0} onClick={() => act({ a: 'pick', field: next, choice: i })}>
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
          <PrinterBox message={str(v.message) ?? ''} state={str(v.state)} />
          {tries(W.didNothing)}
          <div className="om-picks">
            {list(v.controls).map((c) => {
              const key = str(field(c, 'key'));
              return key ? (
                <button type="button" className="om-key" key={key} data-om={H.printer_key} data-key={key} onClick={() => act({ a: 'press', key })}>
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
    case 'parcel':
      return <ParcelBody {...p} />;
    case 'meeting_time':
      return <DiaryBody {...p} />;
    case 'forklift':
      return <ForkliftBody {...p} />;
    case 'water_plants':
      return <PlantsBody {...p} />;
    case 'cables':
      return <CablesBody {...p} />;
    default:
      return null;
  }
}
