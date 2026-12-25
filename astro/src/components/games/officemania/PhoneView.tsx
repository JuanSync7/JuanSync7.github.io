import { useCallback, useState } from 'react';
import { clock } from '../../../lib/games/officemania/web/src/read';
import type { Phone } from '../../../lib/games/officemania/web/src/sessions';
import GameButton from '../GameButton';
import Meter from './Meter';
import PhoneChat from './PhoneChat';
import PhoneEnding from './PhoneEnding';
import PhoneMail from './PhoneMail';
import Task from './tasks/Task';
import { useAnnounce } from './useAnnounce';
import { unreadIn, type Seen } from './words';

type Tab = 'desk' | 'mail' | 'chat' | 'staff';
const TABS: readonly Tab[] = ['desk', 'mail', 'chat', 'staff'];

/** One player's phone: who they are, the CEO meter, and the desk, mail, chat and staff tabs. */
export default function PhoneView({ phone, onLeave }: { phone: Phone; onLeave: () => void }) {
  const [tab, setTab] = useState<Tab>('desk');
  const [seen, setSeen] = useState<Seen>({});
  const [first, setFirst] = useState<number | null>(null);
  const read = useCallback((group: number, post: number) => setSeen((s) => ({ ...s, [group]: post })), []);
  const { view, status, send } = phone;
  const heard = useAnnounce(view);
  // A phone that cannot get in is told why and given the way back, where it can type another code.
  if (status.s === 'ended')
    return (
      <div className="om-phone">
        <p className="om-note">{status.why}</p>
        <GameButton onClick={onLeave}>Back to the start</GameButton>
      </div>
    );
  if (!view)
    return (
      <div className="om-phone">
        <p role="status">{status.s === 'waiting' ? status.why : 'Joining the office.'}</p>
      </div>
    );
  const everyone = view.groups.find((g) => g.name === 'Everyone');
  const me = `${view.me.first} ${view.me.last}`;
  const counts: Record<Tab, string> = {
    desk: `Desk (${view.tray.length})`,
    mail: `Mail (${view.inbox.filter((m) => !m.opened).length})`,
    chat: `Chat (${view.groups.reduce((n, g) => n + unreadIn(g, seen, me), 0)})`,
    staff: 'Staff',
  };
  const open = (next: Tab, group: number | null = null): void => {
    setFirst(group);
    setTab(next);
  };
  return (
    <div className="om-phone">
      <header className="om-phone-head">
        <h2>{me}</h2>
        <span>
          {view.me.title}, desk {view.me.desk}
        </span>
        <span>{view.me.address}</span>
      </header>
      {view.meter && <Meter meter={view.meter} strikes={view.strikes} />}
      {/* Always here, so what it comes to say is heard: a new job, the year moving on. */}
      <p className="nt-sr" role="status">
        {heard}
      </p>
      {phone.refusal && (
        <p className="om-note" role="status">
          Not done: {phone.refusal}.
        </p>
      )}
      <nav className="om-tabs" aria-label="Your phone">
        {TABS.map((t) => (
          <button type="button" key={t} aria-pressed={tab === t} onClick={() => open(t)}>
            {counts[t]}
          </button>
        ))}
      </nav>
      {tab === 'desk' && (
        <>
          {view.phase === 'lobby' && <p>Welcome to {view.company}. You are hired. The office opens when the host says so. Until then, find out who your colleagues are: the Staff tab lists them.</p>}
          {view.phase === 'first_day' && view.tray.length === 0 && <p>You have met your colleague. The first quarter opens when everyone has.</p>}
          {view.phase === 'review' && <p>Quarterly review. Look at the office screen.{view.review_ms_left === null ? '' : ` The next quarter opens in ${clock(view.review_ms_left)}.`}</p>}
          {view.phase === 'ended' && <PhoneEnding view={view} />}
          {view.phase === 'quarter' && view.tray.length === 0 && <p>Your tray is empty. More work is on its way.</p>}
          {view.tray.map((item) => (
            <Task
              key={item.id}
              item={item}
              now={view.clock}
              act={(action) => send({ t: 'act', task: item.id, action })}
              go={open}
              say={(text) => {
                if (everyone) send({ t: 'chat.post', group: everyone.id, text, parent: null });
              }}
            />
          ))}
        </>
      )}
      {tab === 'mail' && <PhoneMail view={view} send={send} />}
      {tab === 'chat' && <PhoneChat view={view} send={send} first={first} seen={seen} read={read} />}
      {tab === 'staff' && (
        <ul className="om-staff">
          {view.staff.map((s) => (
            <li key={s.address}>
              <strong>
                {s.first} {s.last}
              </strong>
              {s.address === view.me.address ? ' (you)' : ''} {s.title}, desk {s.desk}
              <br />
              <span className="om-about">{s.address}</span>
            </li>
          ))}
        </ul>
      )}
      {/* Last in the phone and stuck to the bottom of the window, so it moves nothing when it comes and goes. */}
      {view.told && (
        <p className={view.told.good ? 'om-memo om-told' : 'om-note om-told'} role="status">
          {view.told.line}
        </p>
      )}
      {/* A lost line is said where the thumb is, on every tab, for as long as it lasts. */}
      {status.s === 'waiting' && (
        <p className="om-note om-told" role="status">
          {status.why}
        </p>
      )}
    </div>
  );
}
