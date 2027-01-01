import { useState } from 'react';
import { cleanSettings, type RoomView } from '../../../lib/games/pits/protocol';
import type { Settings } from '../../../lib/games/pits/types';
import GameButton from '../GameButton';
import { ruleChanges } from './rule-words';
import SettingsForm from './SettingsForm';

interface Props {
  view: RoomView;
  /** More than one person has to say yes. */
  shared: boolean;
  onAsk: (next: Settings) => void;
  onClose: () => void;
}

/** The host changes the rules while a round is on: the same house rules as the waiting room, kept
 *  here until they are put to the table. */
export default function RulesAsk({ view, shared, onAsk, onClose }: Props) {
  const now = view.next ?? view.settings;
  const [draft, setDraft] = useState(now);
  const changes = ruleChanges(now, draft);
  return (
    <section className="pits-panel pits-lobby" aria-label="Change the rules">
      <span className="pits-kicker">// change the rules</span>
      <SettingsForm settings={draft} seated={view.seats.length} midRound onChange={(next) => setDraft(cleanSettings(next))} />
      <p className="pits-note" role="status">
        {changes.length ? `${changes.join(' · ')}.` : 'Nothing changed yet.'}
        {' New rules start with the next full turn of the table. Fewer decks wait for the next deal.'}
      </p>
      <div className="pits-actions">
        <GameButton onClick={() => onAsk(draft)} disabled={!changes.length}>
          {shared ? 'Ask everyone to agree' : 'Use these rules'}
        </GameButton>
        <GameButton variant="outline" onClick={onClose}>
          Keep the rules
        </GameButton>
      </div>
    </section>
  );
}
