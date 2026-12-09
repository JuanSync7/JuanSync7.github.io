import type { SettingArt } from '../../../figures/kit/cards/settingart';
import SettingInfo from './SettingInfo';

interface Props<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  /** The drawing behind the setting's "i". */
  info: SettingArt;
  onChange?: (v: T) => void;
}

/** One of a few choices the host picks; a guest reads which. */
export default function SettingPick<T extends string>({ label, value, options, info, onChange }: Props<T>) {
  return (
    <div className="pits-setting">
      <span className="pits-setting-name">
        {label}
        <SettingInfo of={info} label={label.toLowerCase()} />
      </span>
      <div className="pits-pick" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === value} disabled={!onChange} onClick={() => onChange?.(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
