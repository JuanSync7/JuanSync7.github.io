import { useEffect, useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import type { Phone } from '../../../lib/games/officemania/web/src/sessions';
import * as W from '../../../lib/games/officemania/web/src/words/phone';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import NewGroup from './NewGroup';
import { unreadIn, type Seen } from './words';

interface Props {
  view: SeatView;
  send: Phone['send'];
  /** The group to open on, or null for the first. */
  first: number | null;
  seen: Seen;
  read: (group: number, post: number) => void;
}

/** The phone's chat: its groups, the newest lines of the one on screen, and a line to post. */
export default function PhoneChat({ view, send, first, seen, read }: Props) {
  const [group, setGroup] = useState<number | null>(first);
  const [text, setText] = useState('');
  const [reply, setReply] = useState<number | null>(null);
  const [all, setAll] = useState(false);
  const g = view.groups.find((x) => x.id === group) ?? view.groups[0];
  const roots = g ? g.posts.filter((p) => p.parent === null) : [];
  const me = `${view.me.first} ${view.me.last}`;
  // A busy group is a wall of lines. The newest few are shown, and a line that names this phone's owner is marked.
  // What a colleague on one of this phone's open tasks said to its owner is never hidden.
  const forMe = (line: string): boolean => line.includes(me);
  const partners = view.tray.flatMap((item) => item.with);
  const recent = roots.length - CONFIG.page.chat_recent;
  const shown = all ? roots : roots.filter((p, i) => i >= recent || (forMe(p.text) && partners.includes(p.by)));
  const earlier = roots.length - shown.length;
  const newest = g ? Math.max(0, ...g.posts.map((p) => p.id)) : 0;
  const at = g?.id;
  const unreadHere = at !== undefined && newest > (seen[at] ?? 0);
  // The group on screen is read as far as its newest post.
  useEffect(() => {
    if (at !== undefined && unreadHere) read(at, newest);
  }, [at, unreadHere, newest, read]);
  return (
    <>
      <div className="om-tabs om-tabs-small" role="group" data-om={H.group_tabs} aria-label={W.HEARD.groups}>
        {view.groups.map((x) => (
          <button
            type="button"
            key={x.id}
            data-om={H.group_tab}
            data-group={x.id}
            data-name={x.name}
            aria-pressed={x.id === g?.id}
            onClick={() => {
              setGroup(x.id);
              setReply(null);
            }}
          >
            {x.name}
            {x.id !== g?.id && unreadIn(x, seen, me) > 0 ? ` (${unreadIn(x, seen, me)})` : ''}
          </button>
        ))}
      </div>
      {g && (
        <>
          <p className="om-about">{W.inGroup(g.members)}</p>
          {earlier > 0 && (
            <button type="button" className="om-link" data-om={H.show_earlier} onClick={() => setAll(true)}>
              {W.showEarlier(earlier)}
            </button>
          )}
          <ul className="om-posts">
            {shown.map((p) => (
              <li key={p.id} data-om={H.post} data-post={p.id} data-by={p.by} data-fact={p.fact ? JSON.stringify(p.fact) : undefined} data-for-me={(forMe(p.text) && p.by !== me) || undefined}>
                <strong data-om={H.post_by}>{p.by}</strong> {p.text}{' '}
                <button type="button" className="om-link" data-om={H.post_reply} onClick={() => setReply(p.id)}>
                  {W.BUTTON.reply}
                </button>
                <ul>
                  {g.posts
                    .filter((r) => r.parent === p.id)
                    .map((r) => (
                      <li key={r.id}>
                        <strong>{r.by}</strong> {r.text}
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
          <form
            className="om-row"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) send({ t: 'chat.post', group: g.id, text: text.trim(), parent: reply });
              setText('');
              setReply(null);
            }}
          >
            <input className="om-input" data-om={H.chat_message} aria-label={W.LABEL.message} placeholder={reply === null ? W.LABEL.message : W.LABEL.reply_under} value={text} maxLength={CONFIG.chat.text_length} onChange={(e) => setText(e.target.value)} />
            <button type="submit" className="om-key" data-om={H.chat_send}>
              {reply === null ? W.BUTTON.post : W.BUTTON.reply}
            </button>
          </form>
        </>
      )}
      <NewGroup view={view} send={send} />
    </>
  );
}
