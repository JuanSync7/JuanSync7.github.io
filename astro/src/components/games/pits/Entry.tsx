import { useState, type FormEvent } from 'react';
import { cleanCode, CODE_LENGTH } from '../../../lib/games/pits/protocol';
import GameButton from '../GameButton';
import type { PitsRoom } from './usePitsRoom';

/** The door: say who you are, then open a room or walk into one by its code. */
export default function Entry({ room }: { room: PitsRoom }) {
  const [name, setName] = useState(room.name);
  const [code, setCode] = useState(room.invited);
  const ready = name.trim().length > 0;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (ready && code.length === CODE_LENGTH) room.join(code, name);
  };

  return (
    <form className="pits-panel pits-entry" onSubmit={submit}>
      <label className="pits-field">
        <span>Your name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={16} autoComplete="nickname" placeholder="Name at the table" />
      </label>

      {room.last && (!room.invited || room.invited === room.last.code) && (
        <div className="pits-entry-way pits-entry-back">
          <span className="pits-kicker">// back to your room</span>
          <p className="pits-note">
            You were {room.last.host ? 'hosting' : 'in'} room <strong>{room.last.code}</strong> as {room.last.name}. Your seat is kept.
          </p>
          <div className="pits-actions">
            <GameButton onClick={room.rejoin} disabled={room.busy}>
              Rejoin room {room.last.code}
            </GameButton>
            <GameButton variant="outline" onClick={room.forget} disabled={room.busy}>
              Forget it
            </GameButton>
          </div>
        </div>
      )}

      {room.invited ? (
        <p className="pits-note">
          You were invited to room <strong>{room.invited}</strong>.
        </p>
      ) : null}

      <div className="pits-entry-ways">
        <div className="pits-entry-way">
          <span className="pits-kicker">// join a room</span>
          <label className="pits-field">
            <span>Room code</span>
            <input
              className="pits-code-input"
              value={code}
              onChange={(e) => setCode(cleanCode(e.target.value))}
              maxLength={CODE_LENGTH}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              placeholder="ABCDE"
            />
          </label>
          <GameButton type="submit" disabled={room.busy || !ready || code.length !== CODE_LENGTH}>
            Join room
          </GameButton>
        </div>
        <div className="pits-entry-way">
          <span className="pits-kicker">// host a room</span>
          <p className="pits-note">You get a code to share. You set the players, lives and decks, and your browser runs the table.</p>
          <GameButton variant="outline" onClick={() => room.create(name)} disabled={room.busy || !ready}>
            Create room
          </GameButton>
        </div>
        <div className="pits-entry-way">
          <span className="pits-kicker">// play alone</span>
          <p className="pits-note">A practice table against three bots. Nothing to share and nobody to wait for.</p>
          <GameButton variant="outline" onClick={() => room.solo(name || 'You')} disabled={room.busy}>
            Play the bots
          </GameButton>
        </div>
      </div>

      <p className="pits-status" role="status">
        {room.busy ? 'Connecting…' : (room.notice ?? '')}
      </p>
    </form>
  );
}
