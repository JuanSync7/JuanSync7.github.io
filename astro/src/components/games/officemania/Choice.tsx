import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';

interface Props {
  label: string;
  /** The engine's name for what this sets, drawn as `data-setting`. */
  setting: string;
  value: string;
  options: readonly string[];
  set: (value: string) => void;
}

/** One setting with a short list of values. */
export default function Choice({ label, setting, value, options, set }: Props) {
  return (
    <label className="om-field">
      <span>{label}</span>
      <select data-om={H.setting} data-setting={setting} value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
