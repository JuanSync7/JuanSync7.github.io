interface Props {
  kind: string;
  slots: number;
  items: string[];
  where: (number | null)[];
}

/** The places things go, named as the thing they are: a cabinet's drawers, a monitor's ports, a chart's boxes. */
export default function Places({ kind, slots, items, where }: Props) {
  const word = kind === 'filing' ? 'Drawer' : kind === 'wires' ? 'Port' : 'Box';
  return (
    <ol className="om-places" data-kind={kind} aria-label={`${word}s`}>
      {Array.from({ length: slots }, (_x, s) => {
        const held = items.filter((_it, i) => where[i] === s + 1);
        return (
          <li key={s} className="om-place" data-held={held.length > 0 || undefined}>
            <span className="om-place-no">
              {word} {s + 1}
            </span>
            <span className="om-place-held">{held.length ? held.join(', ') : 'empty'}</span>
          </li>
        );
      })}
    </ol>
  );
}
