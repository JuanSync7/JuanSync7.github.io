import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import type { Phone } from '../../../lib/games/officemania/web/src/sessions';
import * as W from '../../../lib/games/officemania/web/src/words/phone';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import GameButton from '../GameButton';
import type { Draft } from './tasks/task-props';

interface Props {
  view: SeatView;
  send: Phone['send'];
  /** A group a card asked for: its name and its colleagues are filled in. */
  draft?: Draft | null;
  /** Told the name of the group once it is sent for, so chat can open on it. */
  made: (name: string) => void;
}

/** Starts a chat group: a name, and the colleagues in it. */
export default function NewGroup({ view, send, draft, made }: Props) {
  const [name, setName] = useState(draft?.group ?? '');
  const [members, setMembers] = useState<string[]>(draft?.members ?? []);
  return (
    <form
      className="om-compose"
      aria-label={W.HEAD.new_group}
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        send({ t: 'chat.create', name: name.trim(), members });
        made(name.trim());
      }}
    >
      <input
        className="om-input"
        data-om={H.group_name}
        aria-label={W.LABEL.group_name}
        placeholder={W.LABEL.group_name}
        value={name}
        maxLength={CONFIG.chat.name_length}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="om-checks">
        {view.staff
          .filter((s) => s.address !== view.me.address)
          .map((s) => (
            <label key={s.address} data-om={H.group_member} data-address={s.address}>
              <input
                type="checkbox"
                checked={members.includes(s.address)}
                onChange={(e) =>
                  setMembers(e.target.checked ? [...members, s.address] : members.filter((m) => m !== s.address))
                }
              />{' '}
              {s.first} {s.last}
            </label>
          ))}
      </div>
      <GameButton hook={H.group_create} type="submit" variant="outline" disabled={!name.trim()}>
        {W.BUTTON.start_group}
      </GameButton>
    </form>
  );
}
