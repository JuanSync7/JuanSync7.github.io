/** The labelled values under a card's tagline (version, date, licence). */
export default function VersionRow({ items }: { items: readonly (readonly [label: string, value: string])[] }) {
  return (
    <div className="ver">
      {items.map(([label, value]) => (
        <div className="vk" key={label}>
          <span className="vlabel">{label}</span>
          <span className="vval">{value}</span>
        </div>
      ))}
    </div>
  );
}
