import RichText from './RichText';
import SectionHead from './SectionHead';
import type { UseCase } from './schema';

interface Props {
  /** What the guide chooses between: "model", "chip". */
  noun?: string;
  sub: string;
  usecases: UseCase[];
}

/** The decision guide: a scenario and what to pick for it. */
export default function UseCases({ noun, sub, usecases }: Props) {
  return (
    <>
      <SectionHead title={noun ? `Which ${noun} should` : 'Which one should'} em="I use?" sub={sub} />
      <div className="uc uc-one">
        {usecases.map((u, i) => (
          <div className="uccard" key={i}>
            <div className="q">{u.q}</div>
            <div className="a">
              <RichText segments={u.a} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
