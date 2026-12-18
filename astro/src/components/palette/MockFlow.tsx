/** A flowchart as the sample site would draw one: boxes in the raised ground, ink arrows, the
 *  one step that matters in the accent, and a loop back drawn in the second accent. */

const STEPS = [
  { n: '01', title: 'Pick the ground', text: 'The page, the cards, the panels.' },
  { n: '02', title: 'Set the ink', text: 'Headings, body, captions, lines.' },
  { n: '03', title: 'Spend the accent', text: 'One action per view, a focus ring.', key: true },
  { n: '04', title: 'Check contrast', text: 'Every pair against WCAG 2.2.' },
  { n: '05', title: 'Ship the tokens', text: 'CSS, JSON, or a prompt.' },
];

export default function MockFlow() {
  return (
    <section className="mk-section" aria-labelledby="mk-flow">
      <span className="mk-kicker">{'// 0x03 · the process'}</span>
      <h2 id="mk-flow">From a blank page to a palette.</h2>
      <ol className="mk-flow">
        {STEPS.map((s) => (
          <li key={s.n} className="mk-flow-step" data-key={s.key || undefined}>
            <span className="mk-flow-n">{s.n}</span>
            <strong>{s.title}</strong>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>
      <p className="mk-flow-loop">
        <span aria-hidden="true">↺</span> A pair fails at 04? Back to 02: step the ink, never the ground.
      </p>
    </section>
  );
}
