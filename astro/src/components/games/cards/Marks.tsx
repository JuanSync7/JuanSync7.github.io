import type { Mark } from '../../../figures/kit/cards/geometry';

/** The card kit's marks as SVG paths; playing-card.css gives each role its ink. */
export default function Marks({ marks }: { marks: readonly Mark[] }) {
  return (
    <>
      {marks.map((m, i) => (
        <path
          key={i}
          d={m.d}
          strokeOpacity={m.ink}
          className={`pc-${m.role}${m.accent ? ' pc-accent' : ''}${m.ink ? ' pc-fade' : ''}`}
        />
      ))}
    </>
  );
}
