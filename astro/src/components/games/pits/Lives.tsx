/** Lives as one number and one heart: the number is the count, so the tag stays small. The heart
 *  pops as a life is lost. */
export default function Lives({ left, of, lost = false }: { left: number; of: number; lost?: boolean }) {
  return (
    <span className="pits-lives" role="img" aria-label={left > of ? `${left} lives` : `${left} of ${of} lives`}>
      <b aria-hidden="true">{left}</b>
      <span className="pits-heart" data-lost={lost || undefined} aria-hidden="true">
        ♥
      </span>
    </span>
  );
}
