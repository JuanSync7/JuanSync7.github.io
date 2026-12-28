import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import { strs } from '../../../lib/games/officemania/web/src/read';
import type { Phone } from '../../../lib/games/officemania/web/src/sessions';
import * as W from '../../../lib/games/officemania/web/src/words/phone';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import GameButton from '../GameButton';
import { OWN } from './hooks';
import type { Draft } from './tasks/task-props';
import { mailOrder } from './words';

interface Props {
  view: SeatView;
  send: Phone['send'];
  /** A mail a card asked for: the new mail opens with its colleague and its file filled in. */
  draft?: Draft | null;
}

/** The phone's mail, one thing at a time: the inbox, what was sent, or a new mail with a file from the tray. */
export default function PhoneMail({ view, send, draft }: Props) {
  const [box, setBox] = useState<'inbox' | 'sent' | 'new'>(draft ? 'new' : 'inbox');
  const [open, setOpen] = useState<number | null>(null);
  const [to, setTo] = useState(draft?.to ?? '');
  const [subject, setSubject] = useState('');
  const [file, setFile] = useState(draft?.file ?? '');
  const files = [...new Set(view.tray.flatMap((t) => strs(t.view.files)))];
  const mails = mailOrder(box === 'sent' ? view.sent : view.inbox, box !== 'sent', open);
  const unread = view.inbox.filter((m) => !m.opened).length;
  return (
    <>
      <div className="om-tabs om-tabs-small" role="group" data-om={H.mail_boxes} aria-label={W.HEARD.mailboxes}>
        <button type="button" data-om={H.mail_inbox} aria-pressed={box === 'inbox'} onClick={() => setBox('inbox')}>
          {W.inboxTab(unread)}
        </button>
        <button type="button" data-om={H.mail_sent} aria-pressed={box === 'sent'} onClick={() => setBox('sent')}>
          {W.BUTTON.sent}
        </button>
        <button type="button" data-om={OWN.mail_new} aria-pressed={box === 'new'} onClick={() => setBox('new')}>
          {W.HEAD.new_mail}
        </button>
      </div>
      {box !== 'new' && (
        <ul className="om-mails">
          {mails.map((m) => (
            <li key={m.id} data-unread={!(m.opened || box === 'sent') || undefined}>
              <button
                type="button"
                data-om={m.opened || box === 'sent' ? H.mail_open : H.mail_unread}
                onClick={() => {
                  setOpen(m.id);
                  if (box === 'inbox' && !m.opened) send({ t: 'mail.open', mail: m.id });
                }}
              >
                <strong>{box === 'inbox' ? m.from : m.to}</strong> {m.subject}
                {m.attachment ? <span className="om-about">{W.PART.file}</span> : null}
              </button>
              {open === m.id && (
                <p>
                  {m.body}
                  {m.attachment ? W.attached(m.attachment) : ''}
                </p>
              )}
            </li>
          ))}
          {mails.length === 0 && <li className="om-about">{W.SAY.nothing_here}</li>}
        </ul>
      )}
      {box === 'new' && (
        <form
          className="om-compose"
          aria-label={W.HEAD.new_mail}
          onSubmit={(e) => {
            e.preventDefault();
            if (to)
              send({
                t: 'mail.send',
                to,
                subject: subject || file || W.LABEL.hello,
                body: '',
                attachment: file || null,
              });
            setSubject('');
            setFile('');
            if (to) setBox('sent');
          }}
        >
          <select
            className="om-input"
            data-om={H.mail_to}
            aria-label={W.LABEL.to}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          >
            <option value="">{W.LABEL.to}</option>
            {view.staff
              .filter((s) => s.address !== view.me.address)
              .map((s) => (
                <option key={s.address} value={s.address}>
                  {s.address}
                </option>
              ))}
          </select>
          <input
            className="om-input"
            data-om={H.mail_subject}
            aria-label={W.LABEL.subject}
            placeholder={W.LABEL.subject}
            value={subject}
            maxLength={CONFIG.mail.subject_length}
            onChange={(e) => setSubject(e.target.value)}
          />
          <select
            className="om-input"
            data-om={H.mail_file}
            aria-label={W.LABEL.attachment}
            value={file}
            onChange={(e) => setFile(e.target.value)}
          >
            <option value="">{W.LABEL.no_attachment}</option>
            {files.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <GameButton hook={H.mail_send} type="submit" variant="outline" disabled={!to}>
            {W.BUTTON.send}
          </GameButton>
        </form>
      )}
    </>
  );
}
