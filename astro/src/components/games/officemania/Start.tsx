import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import { isRoomCode } from '../../../lib/games/officemania/src/room/code';
import GameButton from '../GameButton';

interface Props {
  /** Whether the site has a room server. Without one only the practice office is offered. */
  rooms: boolean;
  onJoin: (code: string) => void;
  onPractice: () => void;
  onHost: () => void;
}

/** The door: join an office with its code, play alone with bots, or make this screen the office. */
export default function Start({ rooms, onJoin, onPractice, onHost }: Props) {
  const [code, setCode] = useState('');
  const typed = code.trim().toUpperCase();
  return (
    <div className="om-start">
      <section className="om-way">
        <h2 className="om-kicker">// play alone with bots</h2>
        <p>One page holds the office screen and your phone. Bots fill the other desks and talk in the group chat.</p>
        <GameButton onClick={onPractice}>Open a practice office</GameButton>
      </section>
      {rooms ? (
        <>
          {/* Most people who open this page for a real game are holding a phone and a code. */}
          <section className="om-way">
            <h2 className="om-kicker">// join an office</h2>
            <p>Type the code shown on the office screen.</p>
            <form
              className="om-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (isRoomCode(typed)) onJoin(typed);
              }}
            >
              <input className="om-input om-code-input" aria-label="Office code" value={code} autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={CONFIG.room.code_length} placeholder="Office code" onChange={(e) => setCode(e.target.value)} />
              <GameButton type="submit" variant="outline" disabled={!isRoomCode(typed)}>
                Join
              </GameButton>
            </form>
          </section>
          <section className="om-way">
            <h2 className="om-kicker">// open an office for phones</h2>
            <p>This screen becomes the office screen. Everyone else joins from a phone with its code.</p>
            <GameButton variant="outline" onClick={onHost}>
              Open an office
            </GameButton>
          </section>
        </>
      ) : (
        <section className="om-way">
          <h2 className="om-kicker">// offices for phones</h2>
          <p>
            <strong>The rooms are not open yet.</strong> A real office needs a room server to pass messages between the office screen and the phones, and the site does not have one yet. Until it does, only the practice office works.
          </p>
        </section>
      )}
    </div>
  );
}
