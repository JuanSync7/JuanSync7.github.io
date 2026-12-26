import { minDecks } from '../../../lib/games/pits/deck';
import TimerSetting from './TimerSetting';
import { LIMITS, type BotLevel, type ChainCost, type EndMode, type Settings, type ShoeMode } from '../../../lib/games/pits/types';
import Stepper from './SettingStepper';
import Pick from './SettingPick';
import InkBevel from './InkBevel';

interface Props {
  settings: Settings;
  seated: number;
  /** Absent for a guest, who reads the settings but cannot change them. */
  onChange?: (next: Settings) => void;
}

const CARDS = { short: ' left', long: 'cards left to draw', zero: 'Random' } as const;

/** The host's rules for the room: seats, lives, decks, shared reactors, how the shoe reshuffles and
 *  where its cut card sits, aces, the ending, how well the bots play, what a chain reaction costs,
 *  whether the table shows each card played, whether players may vote for a reshuffle, and the two clocks. Every setting has an "i". */
export default function SettingsForm({ settings, seated, onChange }: Props) {
  const set = onChange ? (patch: Partial<Settings>) => onChange({ ...settings, ...patch }) : undefined;
  const floor = minDecks(settings.maxPlayers);
  return (
    <div className="pits-settings" data-ink-scene>
      <InkBevel />
      <Stepper
        label="Players"
        info="players"
        value={settings.maxPlayers}
        range={[Math.max(LIMITS.players[0], seated), LIMITS.players[1]]}
        onChange={set && ((v) => set({ maxPlayers: v }))}
      />
      <Stepper label="Lives"
        info="lives" value={settings.lives} range={LIMITS.lives} onChange={set && ((v) => set({ lives: v }))} />
      <Stepper
        label="Decks"
        info="decks"
        value={settings.decks}
        range={[floor, LIMITS.decks[1]]}
        onChange={set && ((v) => set({ decks: v }))}
      />
      <Stepper
        label="Shared reactors"
        info="shared"
        value={settings.shared}
        range={LIMITS.shared}
        onChange={set && ((v) => set({ shared: v }))}
      />
      <Pick<ShoeMode>
        label="Reshuffle"
        info="shoe"
        value={settings.shoe}
        options={[
          { value: 'empty', label: 'When the deck runs out' },
          { value: 'cut', label: 'At a hidden cut card' },
        ]}
        onChange={set && ((v) => set({ shoe: v }))}
      />
      {settings.shoe === 'cut' && (
        <TimerSetting
          label="Cut card"
        info="cut"
          value={settings.cutAt}
          presets={LIMITS.cuts}
          range={LIMITS.cutRange}
          unit={CARDS}
          onChange={set && ((v) => set({ cutAt: v }))}
        />
      )}
      <Pick
        label="Aces"
        info="aces"
        value={settings.aceHigh ? 'high' : 'low'}
        options={[
          { value: 'high', label: '1 or 11' },
          { value: 'low', label: '1 only' },
        ]}
        onChange={set && ((v) => set({ aceHigh: v === 'high' }))}
      />
      <Pick<EndMode>
        label="Round ends"
        info="end"
        value={settings.end}
        options={[
          { value: 'first-out', label: 'First player out' },
          { value: 'last-standing', label: 'Last one standing' },
        ]}
        onChange={set && ((v) => set({ end: v }))}
      />
      <Pick<BotLevel>
        label="Bots"
        info="bots"
        value={settings.botLevel}
        options={[
          { value: 'easy', label: 'Easy' },
          { value: 'medium', label: 'Medium' },
          { value: 'hard', label: 'Hard' },
          { value: 'impossible', label: 'Impossible' },
        ]}
        onChange={set && ((v) => set({ botLevel: v }))}
      />
      <Pick<ChainCost>
        label="Chain reaction"
        info="chain"
        value={settings.chainCost}
        options={[
          { value: 'one', label: 'Costs one life' },
          { value: 'each', label: 'A life per meltdown' },
        ]}
        onChange={set && ((v) => set({ chainCost: v }))}
      />
      <Pick
        label="Play-by-play"
        info="playByPlay"
        value={settings.playByPlay ? 'on' : 'off'}
        options={[
          { value: 'on', label: 'Shown' },
          { value: 'off', label: 'Hidden' },
        ]}
        onChange={set && ((v) => set({ playByPlay: v === 'on' }))}
      />
      <Pick
        label="Vote to reshuffle"
        info="voteShuffle"
        value={settings.voteShuffle ? 'on' : 'off'}
        options={[
          { value: 'on', label: 'Allowed' },
          { value: 'off', label: 'Off' },
        ]}
        onChange={set && ((v) => set({ voteShuffle: v === 'on' }))}
      />
      <TimerSetting
        label="Turn timer"
        info="turn"
        value={settings.turnSeconds}
        presets={LIMITS.timers}
        range={LIMITS.timerRange}
        onChange={set && ((v) => set({ turnSeconds: v }))}
      />
      <TimerSetting
        label="Time to react"
        info="react"
        value={settings.reactSeconds}
        presets={LIMITS.reactions}
        range={LIMITS.reactRange}
        onChange={set && ((v) => set({ reactSeconds: v }))}
      />
      <p className="pits-note">
        {settings.decks * 52} cards in the shoe. {floor > 1 ? 'Seven or more players need two decks. ' : ''}
        {settings.shoe !== 'cut'
          ? 'Cleared cards only come back when the draw pile is empty.'
          : settings.cutAt
            ? `The shoe reshuffles when ${settings.cutAt} cards are left to draw (or half the pile, if that is fewer).`
            : 'The shoe reshuffles at a hidden cut card in the last 15 to 30% of the pile.'}
        {' Every reshuffle takes all the cleared cards and the rest of the pile and shuffles them together.'}
        {settings.turnSeconds
          ? ` When a player's ${settings.turnSeconds} seconds run out, the table plays a random card for them.`
          : ''}
      </p>
    </div>
  );
}
