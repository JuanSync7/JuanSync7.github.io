export interface Stat {
  value: string | number;
  label: string;
}

/** The row of headline numbers at the top of a tracker. */
export default function StatBar({ stats }: { stats: Stat[] }) {
  return (
    <div className="bar reveal">
      {stats.map((s) => (
        <div className="stat" key={s.label}>
          <div className="n">{s.value}</div>
          <div className="l">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
