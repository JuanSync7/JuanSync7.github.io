import ListSect from './ListSect';

/** Strengths beside trade-offs. */
export default function ProsAndCons({ strengths, tradeoffs }: { strengths: string[]; tradeoffs: string[] }) {
  return (
    <div className="cols2">
      <ListSect title="Strengths" items={strengths} />
      <ListSect title="Trade-offs" items={tradeoffs} />
    </div>
  );
}
