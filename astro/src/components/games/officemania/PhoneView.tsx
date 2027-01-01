import { useCallback, useState } from 'react';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import { clock } from '../../../lib/games/officemania/web/src/read';
import type { Phone } from '../../../lib/games/officemania/web/src/sessions';
import * as C from '../../../lib/games/officemania/web/src/words/common';
import * as W from '../../../lib/games/officemania/web/src/words/phone';
import GameButton from '../GameButton';
import Meter from './Meter';
import PhoneChat from './PhoneChat';
import PhoneEnding from './PhoneEnding';
import PhoneMail from './PhoneMail';
import Task from './tasks/Task';
import type { Draft } from './tasks/task-props';
import { useAnnounce } from './useAnnounce';
import { unreadIn, type Seen } from './words';

type Tab = 'desk' | 'mail' | 'chat' | 'staff';
const TABS: readonly [Tab, string][] = [
  ['desk', H.tab_desk],
  ['mail', H.tab_mail],
  ['chat', H.tab_chat],
  ['staff', H.tab_staff],
];

interface Props {
  phone: Phone;
  /** Which phone of the page this is, from 1, where the page holds its own phones. */
  seat?: number;
  /** What this phone is called among several on one page. */
  name?: string;
  onLeave: () => void;
}

/** One player's phone: who they are, the CEO meter, and the desk, mail, chat and staff tabs. */
export default function PhoneView({ phone, seat, name, onLeave }: Props) {
  const [tab, setTab] = useState<Tab>('desk');
  const [seen, setSeen] = useState<Seen>({});
  const [first, setFirst] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  // The cards whose line was said from this phone, by the task's id: kept here, so a look at chat does not forget it.
  const [spoke, setSpoke] = useState<readonly number[]>([]);
  const read = useCallback((group: number, post: number) => setSeen((s) => ({ ...s, [group]: post })), []);
  const { view, status, send } = phone;
  const heard = useAnnounce(view);
  // A phone that cannot get in is told why and given the way back, where it can type another code.
  if (status.s === 'ended')
    return (
      <div className="om-phone" data-om={H.phone} data-seat={seat}>
        <p className="om-note">{status.why}</p>
        <GameButton hook={H.back} onClick={onLeave}>
          {W.BUTTON.back}
        </GameButton>
      </div>
    );
  if (!view)
    return (
      <div className="om-phone" data-om={H.phone} data-seat={seat}>
        <p role="status">{status.s === 'waiting' ? status.why : W.SAY.joining}</p>
      </div>
    );
  const everyone = view.groups.find((g) => g.name === 'Everyone');
  const me = `${view.me.first} ${view.me.last}`;
  const counts: Record<Tab, string> = {
    desk: W.deskTab(view.tray.length),
    mail: W.mailTab(view.inbox.filter((m) => !m.opened).length),
    chat: W.chatTab(view.groups.reduce((n, g) => n + unreadIn(g, seen, me), 0)),
    staff: W.BUTTON.staff,
  };
  const open = (next: Tab, group: number | null = null, asked: Draft | null = null): void => {
    setFirst(group);
    setDraft(asked);
    setTab(next);
  };
  return (
    <div className="om-phone" data-om={H.phone} data-seat={seat}>
      <header className="om-phone-head">
        {name && <span className="om-tag">{name}</span>}
        <h2 data-om={H.phone_name} data-name={me}>
          {me}
        </h2>
        <span>{C.titleAtDesk(view.me.title, view.me.desk)}</span>
        <span>{view.me.address}</span>
      </header>
      {view.meter && <Meter meter={view.meter} strikes={view.strikes} />}
      {/* Always here, so what it comes to say is heard: a new task, the year moving on. */}
      <p
        className="nt-sr"
        role="status"
        data-om={H.heard}
        data-said={heard.said}
        data-tasks={JSON.stringify(heard.tasks)}
        data-phase={heard.phase}
      >
        {heard.line}
      </p>
      {phone.refusal && (
        <p className="om-note" role="status" data-om={H.refusal} data-why={phone.refusal}>
          {C.notDone(phone.refusal)}
        </p>
      )}
      <nav className="om-tabs" data-om={H.tabs} aria-label={name ?? W.HEARD.phone}>
        {TABS.map(([t, hook]) => (
          <button type="button" key={t} data-om={hook} aria-pressed={tab === t} onClick={() => open(t)}>
            {counts[t]}
          </button>
        ))}
      </nav>
      {tab === 'desk' && (
        <>
          {view.phase === 'lobby' && <p data-om={H.welcome}>{W.welcome(view.company)}</p>}
          {view.phase === 'first_day' && view.tray.length === 0 && <p>{W.SAY.met}</p>}
          {view.phase === 'review' && (
            <p>{W.review(view.review_ms_left === null ? null : clock(view.review_ms_left))}</p>
          )}
          {view.phase === 'ended' && <PhoneEnding view={view} />}
          {view.phase === 'quarter' && view.tray.length === 0 && <p>{W.SAY.tray_empty}</p>}
          {view.tray.map((item) => (
            <Task
              key={item.id}
              item={item}
              now={view.clock}
              act={(action) => send({ t: 'act', task: item.id, action })}
              go={open}
              said={spoke.includes(item.id)}
              say={(text, fact) => {
                setSpoke((ids) => (ids.includes(item.id) ? ids : [...ids, item.id]));
                if (everyone)
                  send({ t: 'chat.post', group: everyone.id, text, parent: null, ...(fact ? { fact } : {}) });
              }}
            />
          ))}
        </>
      )}
      {tab === 'mail' && <PhoneMail view={view} send={send} draft={draft} />}
      {tab === 'chat' && <PhoneChat view={view} send={send} first={first} seen={seen} read={read} draft={draft} />}
      {tab === 'staff' && (
        <ul className="om-staff">
          {view.staff.map((s) => (
            <li key={s.address}>
              <strong>
                {s.first} {s.last}
              </strong>
              {s.address === view.me.address ? W.PART.you : ''} {C.titleAtDesk(s.title, s.desk)}
              <br />
              <span className="om-about">{s.address}</span>
            </li>
          ))}
        </ul>
      )}
      {/* Last in the phone, in its own room at the foot: it covers nothing, and moves nothing above it when it comes and goes. */}
      {view.told && (
        <p className={view.told.good ? 'om-memo om-told' : 'om-note om-told'} role="status" data-om={H.told}>
          {view.told.line}
        </p>
      )}
      {/* A lost line is said in the same place, on every tab, for as long as it lasts. */}
      {status.s === 'waiting' && (
        <p className="om-note om-told" role="status" data-om={H.waiting}>
          {status.why}
        </p>
      )}
    </div>
  );
}
