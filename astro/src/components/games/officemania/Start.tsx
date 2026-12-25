import { useState } from 'react';
import { CONFIG } from '../../../lib/games/officemania/src/engine/config';
import { isRoomCode } from '../../../lib/games/officemania/src/room/code';
import * as W from '../../../lib/games/officemania/web/src/words/start';
import GameButton from '../GameButton';
import { NOT_OPEN } from './words';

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
        <h2 className="om-kicker">{W.HEAD.solo}</h2>
        <p>{W.SAY.solo}</p>
        <GameButton onClick={onPractice}>{W.BUTTON.solo}</GameButton>
      </section>
      {rooms ? (
        <>
          {/* Most people who open this page for a real game are holding a phone and a code. */}
          <section className="om-way">
            <h2 className="om-kicker">{W.HEAD.join}</h2>
            <p>{W.SAY.join}</p>
            <form
              className="om-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (isRoomCode(typed)) onJoin(typed);
              }}
            >
              <input className="om-input om-code-input" aria-label={W.LABEL.code} value={code} autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={CONFIG.room.code_length} placeholder={W.LABEL.code} onChange={(e) => setCode(e.target.value)} />
              <GameButton type="submit" variant="outline" disabled={!isRoomCode(typed)}>
                {W.BUTTON.join}
              </GameButton>
            </form>
          </section>
          <section className="om-way">
            <h2 className="om-kicker">{W.HEAD.host}</h2>
            <p>{W.SAY.host}</p>
            <GameButton variant="outline" onClick={onHost}>
              {W.BUTTON.host}
            </GameButton>
          </section>
        </>
      ) : (
        <section className="om-way">
          <h2 className="om-kicker">{W.HEAD.host}</h2>
          <p>
            <strong>{NOT_OPEN.lead}</strong> {NOT_OPEN.rest}
          </p>
        </section>
      )}
    </div>
  );
}
