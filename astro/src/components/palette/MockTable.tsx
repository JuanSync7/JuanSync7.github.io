import { contrast } from '../../lib/palette/color';
import { pick, type Token } from '../../lib/palette/shades';

const ROWS = [
  { part: 'Headings', fg: 'ink-strong', bg: 'ground', share: '30', floor: 3 },
  { part: 'Body text', fg: 'ink', bg: 'ground', share: '30', floor: 4.5 },
  { part: 'Captions', fg: 'ink-muted', bg: 'ground', share: '30', floor: 4.5 },
  { part: 'Body on a card', fg: 'ink', bg: 'ground-raised', share: '30', floor: 4.5 },
  { part: 'Button label', fg: 'on-accent', bg: 'accent', share: '10', floor: 4.5 },
  { part: 'Small accent text', fg: 'accent-text', bg: 'ground', share: '10', floor: 4.5 },
  { part: 'Second accent text', fg: 'accent2-text', bg: 'ground', share: '10', floor: 4.5 },
];

/** A data table on the sample site: header row, sunk zebra rows, numbers in mono, a status badge.
 *  Its ratios are the reader's own, worked out live from their tokens. */
export default function MockTable({ tokens }: { tokens: Token[] }) {
  return (
    <section className="mk-section" aria-labelledby="mk-table">
      <span className="mk-kicker">{'// 0x05 · the numbers'}</span>
      <h2 id="mk-table">Every pair, measured.</h2>
      <div className="mk-table-wrap">
        <table className="mk-table">
          <thead>
            <tr>
              <th scope="col">Part</th>
              <th scope="col">Text on</th>
              <th scope="col">Share</th>
              <th scope="col">Ratio</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => {
              const ratio = contrast(pick(tokens, r.fg), pick(tokens, r.bg));
              const grade = ratio >= 7 ? 'AAA' : ratio >= r.floor ? 'AA' : 'fails';
              return (
                <tr key={r.part}>
                  <th scope="row">{r.part}</th>
                  <td>
                    <code>
                      {r.fg} / {r.bg}
                    </code>
                  </td>
                  <td>{r.share}</td>
                  <td className="mk-num">{ratio.toFixed(2)}:1</td>
                  <td>
                    <span className="mk-grade" data-grade={grade}>
                      {grade}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
