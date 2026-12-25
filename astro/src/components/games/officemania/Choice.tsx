interface Props {
  label: string;
  value: string;
  options: readonly string[];
  set: (value: string) => void;
}

/** One setting with a short list of values. */
export default function Choice({ label, value, options, set }: Props) {
  return (
    <label className="om-field">
      <span>{label}</span>
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
