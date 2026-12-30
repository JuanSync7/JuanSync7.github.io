import { useEffect, useState } from 'react';
import { BUTTON } from '../../../lib/games/officemania/web/src/words/phone';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import GameButton from '../GameButton';
import { clearAddress, codeInAddress, dropKeptMark, keepScreen, keptScreen, putInAddress, roomsBase, type Screen } from './edge';
import HostScreen from './HostScreen';
import JoinedPhone from './JoinedPhone';
import { SOLO, table } from './modes';
import Practice from './Practice';
import Start from './Start';
import { TAG } from './words';
import './officemania.css';
import './officemania-phone.css';

/** Officemania on the site: the door, then a practice office, a table of phones, an office for phones,
 *  or a phone joined by its code. The game's own rules and room run underneath, unchanged (lib/games/officemania). */
export default function OfficeGame() {
  const base = roomsBase();
  const [joined, setJoined] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>('start');
  // The door is drawn at build, where there is no browser to ask. What this browser kept (a screen, a
  // code in its address) is read once it is here, so the first draw is the one the build made.
  useEffect(() => {
    const code = base ? codeInAddress() : null;
    const kept = keptScreen();
    setJoined(code);
    setScreen(kept);
    if (!code && kept === 'start') dropKeptMark();
  }, [base]);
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
    dropKeptMark();
    go('start');
  };
  if (base && joined)
    return (
      <div className="om-game">
        <JoinedPhone code={joined} base={base} onLeave={leave} />
        <div className="om-foot">
          <span className="om-tag">{TAG.joined(joined)}</span>
          <GameButton hook={H.back} variant="outline" onClick={leave}>
            {BUTTON.back}
          </GameButton>
        </div>
      </div>
    );
  if (screen === 'start')
    return (
      <div className="om-game">
        <Start rooms={base !== null} onJoin={join} onPractice={() => go('practice')} onTable={() => go('table')} onHost={() => go('host')} />
      </div>
    );
  return (
    <div className="om-game">
      {screen === 'host' && base ? <HostScreen base={base} /> : <Practice key={screen} mode={screen === 'table' ? table() : SOLO} onLeave={leave} />}
      <div className="om-foot">
        <span className="om-tag">{TAG[screen]}</span>
        <GameButton hook={H.back} variant="outline" onClick={leave}>
          {BUTTON.back}
        </GameButton>
      </div>
    </div>
  );
}
