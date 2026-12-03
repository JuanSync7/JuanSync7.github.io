/** Lives as a row of marks with the number beside them, so the count reads at a glance. The
 *  life just lost pops as it goes out. */
export default function Lives({ left, of, lost = false }: { left: number; of: number; lost?: boolean }) {
  return (
    <span className="pits-lives" role="img" aria-label={`${left} of ${of} lives`}>
      <span className="pits-life-row" aria-hidden="true">
        {Array.from({ length: of }, (_, i) => (
          <span key={i} className="pits-life" data-on={i < left || undefined} data-lost={(lost && i === left) || undefined} />
        ))}
      </span>
      <b aria-hidden="true">{left}</b>
    </span>
  );
}
