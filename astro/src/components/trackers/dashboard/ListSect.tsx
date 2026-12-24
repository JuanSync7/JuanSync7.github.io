import Sect from './Sect';

/** A titled list of lines in a sheet. */
export default function ListSect({ title, items, className }: { title: string; items: string[]; className?: string }) {
  return (
    <Sect title={title} className={className}>
      <ul>
        {items.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    </Sect>
  );
}
