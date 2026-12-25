import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import { strs } from '../../../lib/games/officemania/web/src/read';
import type { Phone } from '../../../lib/games/officemania/web/src/sessions';
import { mailOrder } from './words';

/** The phone's mail: the inbox and what was sent, and a new mail with a file from the tray. */
export default function PhoneMail({ view, send }: { view: SeatView; send: Phone['send'] }) {
  const [box, setBox] = useState<'inbox' | 'sent'>('inbox');
  const [open, setOpen] = useState<number | null>(null);
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [file, setFile] = useState('');
  const files = [...new Set(view.tray.flatMap((t) => strs(t.view.files)))];
  const mails = mailOrder(box === 'inbox' ? view.inbox : view.sent, box === 'inbox', open);
  const unread = view.inbox.filter((m) => !m.opened).length;
  return (
    <>
      <div className="om-tabs om-tabs-small" role="group" aria-label="Mailbox">
        <button type="button" aria-pressed={box === 'inbox'} onClick={() => setBox('inbox')}>
          Inbox{unread > 0 ? ` (${unread} unread)` : ''}
        </button>
        <button type="button" aria-pressed={box === 'sent'} onClick={() => setBox('sent')}>
          Sent
        </button>
      </div>
      <ul className="om-mails">
        {mails.map((m) => (
          <li key={m.id} data-unread={!(m.opened || box === 'sent') || undefined}>
            <button
              type="button"
              onClick={() => {
                setOpen(m.id);
                if (box === 'inbox' && !m.opened) send({ t: 'mail.open', mail: m.id });
              }}
            >
              <strong>{box === 'inbox' ? m.from : m.to}</strong> {m.subject}
              {m.attachment ? <span className="om-about"> (file)</span> : null}
            </button>
            {open === m.id && (
              <p>
                {m.body}
                {m.attachment ? ` [attached: ${m.attachment}]` : ''}
              </p>
            )}
          </li>
        ))}
        {mails.length === 0 && <li className="om-about">Nothing here.</li>}
      </ul>
      <form
        className="om-panel om-compose"
        onSubmit={(e) => {
          e.preventDefault();
          if (to) send({ t: 'mail.send', to, subject: subject || file || 'Hello', body: '', attachment: file || null });
          setSubject('');
          setFile('');
        }}
      >
        <h3 className="om-kicker">// new mail</h3>
        <select className="om-input" aria-label="To" value={to} onChange={(e) => setTo(e.target.value)}>
          <option value="">To</option>
          {view.staff
            .filter((s) => s.address !== view.me.address)
            .map((s) => (
              <option key={s.address} value={s.address}>
                {s.address}
              </option>
            ))}
        </select>
        <input className="om-input" aria-label="Subject" placeholder="Subject" value={subject} maxLength={CONFIG.mail.subject_length} onChange={(e) => setSubject(e.target.value)} />
        <select className="om-input" aria-label="Attachment" value={file} onChange={(e) => setFile(e.target.value)}>
          <option value="">No attachment</option>
          {files.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        <button type="submit" className="om-key" disabled={!to}>
          Send
        </button>
      </form>
    </>
  );
}
