interface Option {
  id: string;
  label: string;
  /** How many pieces carry it. */
  count?: number;
  checked: boolean;
}

interface Props {
  legend: string;
  name: string;
  options: readonly Option[];
  onToggle: (id: string, checked: boolean) => void;
}

/** A named group of tick boxes in the rail: the kinds, the verdicts, the tags. */
export default function RadarChecks({ legend, name, options, onToggle }: Props) {
  return (
    <fieldset className="radar-checks">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.id} className="radar-check">
          <input type="checkbox" name={name} value={option.id} checked={option.checked} onChange={(event) => onToggle(option.id, event.currentTarget.checked)} />
          <span>
            {option.label}
            {option.count === undefined ? null : <span className="radar-check-count"> ({option.count})</span>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
