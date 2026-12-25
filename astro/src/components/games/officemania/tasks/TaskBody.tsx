import { clock, list, num, nums, str, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import GameButton from '../../GameButton';
import Numbers from './Numbers';
import PlacingBody from './PlacingBody';
import PrinterBox from './PrinterBox';
import Typed from './Typed';
import WindowBody from './WindowBody';
import { field, type TaskProps } from './task-props';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** A job's own controls, by its kind and by which end of it this phone holds. It shows the task's view and sends actions; it holds no rule. */
export default function TaskBody(p: TaskProps) {
  const { item, now, act, go } = p;
  const v: Fields = item.view;
  const lead = item.role === 0;
  const main = (word: string, on: () => void) => <GameButton onClick={on}>{word}</GameButton>;
  const tries = (words: (n: number) => string) => (num(v.tries) ? <p className="om-note">{words(num(v.tries) ?? 0)}</p> : null);
  switch (item.kind) {
    case 'timesheet': {
      const hours = nums(v.hours);
      const labels = hours.map((_h, i) => `${hours.length > DAYS.length ? `Project ${Math.floor(i / DAYS.length) + 1} ` : ''}${DAYS[i % DAYS.length]}`);
      return (
        <>
          <p className="om-memo">Your notes: {labels.map((l, i) => `${l} ${hours[i]}`).join(', ')}</p>
          {list(v.wrong).length ? <p className="om-note">{list(v.wrong).length} of the days did not match your notes.</p> : null}
          <Numbers labels={labels} most={24} start={hours.map(() => 0)} word="Submit timesheet" done={(n) => act({ a: 'timesheet', hours: n })} />
        </>
      );
    }
    case 'approve':
      return main('Approve', () => act({ a: 'approve' }));
    case 'send_file':
      if (lead) return v.sent === true ? <p>Sent. Waiting for it to be opened.</p> : main('Write the mail', () => go('mail'));
      return num(v.arrived) === null ? <p>Nothing has arrived yet.</p> : main('It is in your inbox', () => go('mail'));
    case 'introduce':
      if (v.typed === true) return <p>Typed. Waiting for your colleague to type yours.</p>;
      return (
        <>
          <p className="om-memo">
            Your staff number: <strong>{str(v.yours)}</strong>
          </p>
          {tries((n) => `Not their number. Tries so far: ${n}.`)}
          <Typed word="Enter their number" digits={num(v.digits) ?? 4} done={(code) => act({ a: 'keypad', code })} />
        </>
      );
    case 'door_code':
      if (lead)
        return (
          <p className="om-memo">
            {str(v.room)} code: <strong>{str(v.code)}</strong>
          </p>
        );
      return (
        <>
          {tries((n) => `Not the code. Tries so far: ${n}.`)}
          <Typed word="Enter code" digits={num(v.digits) ?? 4} done={(code) => act({ a: 'keypad', code })} />
        </>
      );
    case 'same_answer':
      if (v.typed === true) return <p>Typed. Waiting for your colleague.</p>;
      return (
        <>
          {list(v.mismatch).length ? <p className="om-note">Your answers were different: {strs(v.mismatch).join(' and ')}. Agree and type again.</p> : null}
          <Typed word="Answer" done={(text) => act({ a: 'answer', text })} />
        </>
      );
    case 'start_group':
      if (lead && v.started !== true) return main('Start the group in chat', () => go('chat'));
      if (lead) return <p>Waiting for a reply from {strs(v.waiting).join(' and ')}. Post a first message if you have not.</p>;
      return v.replied === true ? <p>Replied.</p> : main('Reply in chat', () => go('chat', num(v.group)));
    case 'expense_claim': {
      if (v.turn !== true) return null;
      const receipts = nums(v.receipts);
      if (receipts.length)
        return (
          <div className="om-picks">
            {receipts.map((r, i) => (
              <button type="button" className="om-key" key={i} onClick={() => act({ a: 'claim', receipt: i })}>
                Receipt {r}
              </button>
            ))}
          </div>
        );
      return main(v.next === null ? 'Pay' : 'Sign', () => act({ a: 'sign' }));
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
            {wait > 0 ? ` (ready in ${clock(wait)})` : ''}
          </p>
          <div className="om-picks">
            {Array.from({ length: num(v.choices) ?? 0 }, (_x, i) => (
              <button type="button" className="om-key" key={i} disabled={wait > 0} onClick={() => act({ a: 'pick', field: next, choice: i })}>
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
          {tries((n) => `That did nothing. Tries so far: ${n}.`)}
          <div className="om-picks">
            {list(v.controls).map((c) => {
              const key = str(field(c, 'key'));
              return key ? (
                <button type="button" className="om-key" key={key} onClick={() => act({ a: 'press', key })}>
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
