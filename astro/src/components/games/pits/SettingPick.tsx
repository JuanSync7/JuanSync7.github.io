import type { SettingArt } from '../../../figures/kit/cards/settingart';
import InkKey from './InkKey';
import SettingInfo from './SettingInfo';

interface Props<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string; disabled?: boolean }[];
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
          <InkKey
            key={o.value}
            aria-pressed={o.value === value}
            disabled={!onChange || o.disabled}
            onClick={() => onChange?.(o.value)}
          >
            {o.label}
          </InkKey>
        ))}
      </div>
    </div>
  );
}
