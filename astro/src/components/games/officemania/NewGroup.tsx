import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import type { SeatView } from '../../../lib/games/officemania/src/engine/views';
import type { Phone } from '../../../lib/games/officemania/web/src/sessions';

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
      <h4 className="om-kicker">// new group</h4>
      <input className="om-input" aria-label="Group name" placeholder="Group name" value={name} maxLength={CONFIG.chat.name_length} onChange={(e) => setName(e.target.value)} />
      <div className="om-checks">
        {view.staff
          .filter((s) => s.address !== view.me.address)
          .map((s) => (
            <label key={s.address}>
              <input type="checkbox" checked={members.includes(s.address)} onChange={(e) => setMembers(e.target.checked ? [...members, s.address] : members.filter((m) => m !== s.address))} /> {s.first} {s.last}
            </label>
          ))}
      </div>
      <button type="submit" className="om-key" disabled={!name.trim()}>
        Start group
      </button>
    </form>
  );
}
