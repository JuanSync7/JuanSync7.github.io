import { useEffect, useState } from 'react';
import FigureCanvas from '../ui/FigureCanvas';
import { figureIds, fixtureIds, loadFigure, templateIds } from '../../figures/registry';
import type { FigureMeta } from '../../figures/types';
import './figure-bench.css';

/** The figure bench. With no query it is a gallery of every figure and template. The audit drives it
 *  with a query: `only=<id>` shows one figure alone at a fixed size, `t=<s>` freezes it,
 *  `at=x,y` holds the pointer, `w=<px>` sets its width, `fixtures=1` adds the broken
 *  fixtures, and `data=<JSON>` hands the solo figure the data a page would (`npm run figure -- <id>
 *  --data=<JSON>`; for a radar day's scene, `--scene=<piece id>` is `data={"scene":"<piece id>"}`). */

interface Query {
  only: string[];
  freezeAt?: number;
  pointerAt?: readonly [number, number];
  width: number;
  fixtures: boolean;
  /** The solo figure's data, as a page hands it; undefined when the query has none or it is not JSON. */
  data?: unknown;
}

function dataOf(raw: string | null): unknown {
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

function readQuery(): Query {
  const q = new URLSearchParams(window.location.search);
  const t = q.get('t');
  const at = q.get('at')?.split(',').map(Number);
  const pointerAt = at && at.length === 2 && at.every(Number.isFinite) ? ([at[0] ?? 0, at[1] ?? 0] as const) : undefined;
  return {
    only: (q.get('only') ?? '').split(',').filter(Boolean),
    freezeAt: t !== null && Number.isFinite(Number(t)) ? Number(t) : undefined,
    pointerAt,
    width: Number(q.get('w')) || 640,
    fixtures: q.get('fixtures') === '1',
    data: dataOf(q.get('data')),
  };
}

export default function FigureBench() {
  const [query, setQuery] = useState<Query | null>(null);
  const [metas, setMetas] = useState<FigureMeta[]>([]);
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    const q = readQuery();
    setQuery(q);
    // The gallery shows each template at seed 1 too, which also warms every module for the audit.
    const ids = q.only.length > 0 ? q.only : [...figureIds(), ...templateIds().map((t) => `${t}~1`), ...(q.fixtures ? fixtureIds() : [])];
    let live = true;
    Promise.all(ids.map((id) => loadFigure(id, q.fixtures, q.data)))
      .then((figs) => {
        if (live) setMetas(figs.map(({ mount: _m, kind: _k, ...meta }) => meta));
      })
      .catch((err: unknown) => {
        console.error('bench:', err);
        if (live) setFailure(err instanceof Error ? err.message : String(err));
      });
    return () => {
      live = false;
    };
  }, []);

  if (!query) return null;
  // The audit waits on this as well as on data-ready, so a module that fails to load is
  // reported at once instead of after the ready timeout.
  if (failure) return <p className="bench-failure" data-bench-error={failure}>{failure}</p>;
  if (query.only.length > 0) {
    return (
      <div className="bench-solo">
        {metas.map((m) => (
          <div key={m.id} className="bench-stage" data-bench-figure={m.id} style={{ width: query.width, aspectRatio: String(m.aspect) }}>
            <FigureCanvas
              id={m.id}
              freezeAt={query.freezeAt}
              pointerAt={query.pointerAt}
              fixtures={query.fixtures}
              data={query.data}
              readout
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="bench-grid">
      {metas.map((m) => (
        <figure key={m.id} className="bench-card">
          <div className="bench-card-stage" style={{ aspectRatio: String(m.aspect) }}>
            <FigureCanvas id={m.id} readout />
          </div>
          <figcaption>
            <span className="bench-card-title">{m.title}</span>
            <span className="bench-card-meta">
              {m.id} · {m.style} · {m.motion} · {m.group}
            </span>
            <span className="bench-card-idea">{m.idea}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
