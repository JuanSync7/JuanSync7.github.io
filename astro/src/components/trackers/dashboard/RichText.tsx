import type { RichSegment } from './rich';

/** An answer from a snapshot, its bold runs as elements (see `parseRich`). */
export default function RichText({ segments }: { segments: RichSegment[] }) {
  return <>{segments.map((s, i) => (s.bold ? <b key={i}>{s.text}</b> : s.text))}</>;
}
