import { useState } from 'react';
import GameButton from '../GameButton';
import { clearAddress, codeInAddress, keepScreen, keptScreen, putInAddress, roomsBase, type Screen } from './edge';
import HostScreen from './HostScreen';
import JoinedPhone from './JoinedPhone';
import Practice from './Practice';
import Start from './Start';
import './officemania.css';
import './officemania-phone.css';

const TAGS: Record<Exclude<Screen, 'start'>, string> = { practice: 'practice office', host: 'this screen is the office' };

/** Officemania on the site: the door, then a practice office, an office for phones, or a phone joined
 *  by its code. The game's own rules and room run underneath, unchanged (lib/games/officemania). */
export default function OfficeGame() {
  const base = roomsBase();
  const [joined, setJoined] = useState(() => (base ? codeInAddress() : null));
  const [screen, setScreen] = useState<Screen>(keptScreen);
  const go = (next: Screen): void => {
    keepScreen(next);
    setScreen(next);
  };
  const join = (code: string): void => {
    putInAddress(code);
    setJoined(code);
  };
  const leave = (): void => {
    clearAddress();
    setJoined(null);
    go('start');
  };
  if (base && joined)
    return (
      <div className="om-game">
        <JoinedPhone code={joined} base={base} onLeave={leave} />
        <div className="om-foot">
          <span className="om-tag">office {joined}</span>
          <GameButton variant="outline" onClick={leave}>
            Back to the start
          </GameButton>
        </div>
      </div>
    );
  if (screen === 'start') return (
      <div className="om-game">
        <Start rooms={base !== null} onJoin={join} onPractice={() => go('practice')} onHost={() => go('host')} />
      </div>
    );
  return (
    <div className="om-game">
      {screen === 'host' && base ? <HostScreen base={base} /> : <Practice onLeave={leave} />}
      <div className="om-foot">
        <span className="om-tag">{TAGS[screen]}</span>
        <GameButton variant="outline" onClick={leave}>
          Back to the start
        </GameButton>
      </div>
    </div>
  );
}
