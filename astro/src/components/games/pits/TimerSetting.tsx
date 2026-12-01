import { useState } from 'react';

interface Props {
  label: string;
  /** Seconds, or 0 for no clock. */
  value: number;
  presets: readonly number[];
  /** The fewest and most seconds a custom clock may run. */
  range: readonly [number, number];
  /** Absent for a guest, who reads the setting but cannot change it. */
  onChange?: (seconds: number) => void;
}

/** A clock the host sets: a few usual lengths, or any whole number of seconds in the range. */
export default function TimerSetting({ label, value, presets, range: [lo, hi], onChange }: Props) {
  const [custom, setCustom] = useState(!presets.includes(value));
  const open = custom || !presets.includes(value);
  const clamp = (n: number): number => Math.min(hi, Math.max(lo, Math.round(n)));
  return (
    <div className="pits-setting">
      <span>{label}</span>
      <div className="pits-pick" role="group" aria-label={label}>
        {presets.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={!open && t === value}
            disabled={!onChange}
            onClick={() => {
              setCustom(false);
              onChange?.(t);
            }}
          >
            {t ? `${t}s` : 'Off'}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={open}
          disabled={!onChange}
          onClick={() => {
            setCustom(true);
            if (!value) onChange?.(clamp(lo));
          }}
        >
          Custom
        </button>
        {open && (
          <label className="pits-custom">
            <input
              type="number"
              inputMode="numeric"
              min={lo}
              max={hi}
              step={1}
              value={value || lo}
              disabled={!onChange}
              onChange={(e) => Number.isFinite(e.target.valueAsNumber) && onChange?.(clamp(e.target.valueAsNumber))}
              aria-label={`${label}, in seconds (${lo} to ${hi})`}
            />
            <span>s</span>
          </label>
        )}
      </div>
    </div>
  );
}
