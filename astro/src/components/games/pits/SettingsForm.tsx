import { minDecks } from '../../../lib/games/pits/deck';
import TimerSetting from './TimerSetting';
import { LIMITS, type BotLevel, type EndMode, type Settings, type ShoeMode } from '../../../lib/games/pits/types';

interface Props {
  settings: Settings;
  seated: number;
  /** Absent for a guest, who reads the settings but cannot change them. */
  onChange?: (next: Settings) => void;
}

interface StepProps {
  label: string;
  value: number;
  range: readonly [number, number];
  onChange?: (v: number) => void;
}

function Stepper({ label, value, range: [lo, hi], onChange }: StepProps) {
  return (
    <div className="pits-setting">
      <span>{label}</span>
      <div className="pits-stepper">
        {onChange && (
          <button
            type="button"
            onClick={() => onChange(value - 1)}
            disabled={value <= lo}
            aria-label={`Fewer ${label.toLowerCase()}`}
          >
            −
          </button>
        )}
        <output>{value}</output>
        {onChange && (
          <button
            type="button"
            onClick={() => onChange(value + 1)}
            disabled={value >= hi}
            aria-label={`More ${label.toLowerCase()}`}
          >
            +
          </button>
        )}
      </div>
    </div>
  );
}

interface PickProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange?: (v: T) => void;
}

function Pick<T extends string>({ label, value, options, onChange }: PickProps<T>) {
  return (
    <div className="pits-setting">
      <span>{label}</span>
      <div className="pits-pick" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            disabled={!onChange}
            onClick={() => onChange?.(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const CARDS = { short: ' left', long: 'cards left to draw', zero: 'Random' } as const;

/** The host's rules for the room: seats, lives, decks, shared reactors, how the shoe reshuffles and
 *  where its cut card sits, aces, the ending, how well the bots play and the two clocks. */
export default function SettingsForm({ settings, seated, onChange }: Props) {
  const set = onChange ? (patch: Partial<Settings>) => onChange({ ...settings, ...patch }) : undefined;
  const floor = minDecks(settings.maxPlayers);
  return (
    <div className="pits-settings">
      <Stepper
        label="Players"
        value={settings.maxPlayers}
        range={[Math.max(LIMITS.players[0], seated), LIMITS.players[1]]}
        onChange={set && ((v) => set({ maxPlayers: v }))}
      />
      <Stepper label="Lives" value={settings.lives} range={LIMITS.lives} onChange={set && ((v) => set({ lives: v }))} />
      <Stepper
        label="Decks"
        value={settings.decks}
        range={[floor, LIMITS.decks[1]]}
        onChange={set && ((v) => set({ decks: v }))}
      />
      <Stepper
        label="Shared reactors"
        value={settings.shared}
        range={LIMITS.shared}
        onChange={set && ((v) => set({ shared: v }))}
      />
      <Pick<ShoeMode>
        label="Reshuffle"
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
          value={settings.cutAt}
          presets={LIMITS.cuts}
          range={LIMITS.cutRange}
          unit={CARDS}
          onChange={set && ((v) => set({ cutAt: v }))}
        />
      )}
      <Pick
        label="Aces"
        value={settings.aceHigh ? 'high' : 'low'}
        options={[
          { value: 'high', label: '1 or 11' },
          { value: 'low', label: '1 only' },
        ]}
        onChange={set && ((v) => set({ aceHigh: v === 'high' }))}
      />
      <Pick<EndMode>
        label="Round ends"
        value={settings.end}
        options={[
          { value: 'first-out', label: 'First player out' },
          { value: 'last-standing', label: 'Last one standing' },
        ]}
        onChange={set && ((v) => set({ end: v }))}
      />
      <Pick<BotLevel>
        label="Bots"
        value={settings.botLevel}
        options={[
          { value: 'easy', label: 'Easy' },
          { value: 'medium', label: 'Medium' },
          { value: 'hard', label: 'Hard' },
        ]}
        onChange={set && ((v) => set({ botLevel: v }))}
      />
      <TimerSetting
        label="Turn timer"
        value={settings.turnSeconds}
        presets={LIMITS.timers}
        range={LIMITS.timerRange}
        onChange={set && ((v) => set({ turnSeconds: v }))}
      />
      <TimerSetting
        label="Time to react"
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
            : 'The cut card sits somewhere in the last 15 to 30% of the pile, so nobody can count to the end.'}
        {' Every reshuffle takes all the cleared cards and the rest of the pile and shuffles them together.'}
        {settings.turnSeconds
          ? ` When a player's ${settings.turnSeconds} seconds run out, the table plays a random card for them.`
          : ''}
      </p>
    </div>
  );
}
