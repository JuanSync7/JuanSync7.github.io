import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import type { Phone } from '../../../lib/games/officemania/web/src/sessions';
import * as W from '../../../lib/games/officemania/web/src/words/phone';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';

/** Starts a chat group: a name, and the colleagues in it. */
export default function NewGroup({ view, send }: { view: SeatView; send: Phone['send'] }) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState<string[]>([]);
  return (
    <form
      className="om-panel om-compose"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) send({ t: 'chat.create', name: name.trim(), members });
        setName('');
        setMembers([]);
      }}
    >
      <h3 className="om-kicker">{W.HEAD.new_group}</h3>
      <input className="om-input" data-om={H.group_name} aria-label={W.LABEL.group_name} placeholder={W.LABEL.group_name} value={name} maxLength={CONFIG.chat.name_length} onChange={(e) => setName(e.target.value)} />
      <div className="om-checks">
        {view.staff
          .filter((s) => s.address !== view.me.address)
          .map((s) => (
            <label key={s.address} data-om={H.group_member} data-address={s.address}>
              <input type="checkbox" checked={members.includes(s.address)} onChange={(e) => setMembers(e.target.checked ? [...members, s.address] : members.filter((m) => m !== s.address))} /> {s.first} {s.last}
            </label>
          ))}
      </div>
      <button type="submit" className="om-key" data-om={H.group_create} disabled={!name.trim()}>
        {W.BUTTON.start_group}
      </button>
    </form>
  );
}
