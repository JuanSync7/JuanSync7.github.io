interface Props {
  /** The heading's plain words, then the words it sets in italics. */
  title: string;
  em: string;
  sub: string;
}

/** A dashboard section's heading and the line under it. */
export default function SectionHead({ title, em, sub }: Props) {
  return (
    <>
      <h2 className="section">
        {title} <em>{em}</em>
      </h2>
      <p className="section-sub">{sub}</p>
    </>
  );
}
