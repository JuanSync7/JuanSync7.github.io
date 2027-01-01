import { z } from 'astro/zod';
import { parseRich } from './rich';

/** The shape of every tracker snapshot in `src/data/trackers/`, checked once where the JSON enters the
 *  build (`readSnapshots`). The dashboards take these types and never see a raw snapshot. Zod stays at
 *  the build: components import the types only. A key no schema names is dropped, so it is not sent
 *  to the browser with the island's props. */

const text = z.string().min(1);
const lines = z.array(text);
const link = z.object({ label: text, url: z.string().url() });
const fact = z.object({ k: text, v: text });

const meta = z.object({ lastUpdated: text, cadence: text, summary: z.string() });
/** An answer, split into plain and bold runs; markup `parseRich` refuses is an issue on the field. */
const answer = text.transform((source, ctx) => {
  try {
    return parseRich(source);
  } catch (err) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: err instanceof Error ? err.message : String(err) });
    return z.NEVER;
  }
});
const useCase = z.object({ q: text, a: answer });
const watch = z.object({ name: text, link: z.string().url(), note: text, why: text });
const planned = z.object({ name: text, tag: text, note: text });

/** What the three kinds of entry share: the card's head and the lists its sheet shows. */
const entry = z.object({
  id: text,
  name: text,
  category: text,
  tagline: text,
  perfNote: text,
  strengths: lines,
  tradeoffs: lines,
  bestUseCases: lines.min(1),
  recent: lines,
});
const released = entry.extend({ latestVersion: text, releaseDate: text, license: text, maintainer: text });

export const ENGINE_TIERS = ['server', 'local', 'legacy'] as const;
export const MODEL_TIERS = ['proprietary', 'open', 'small', 'agentic', 'encoder'] as const;
export const CHIP_TIERS = ['gpu', 'wafer', 'dataflow', 'asic', 'riscv', 'cloud'] as const;
export const CHIP_STATUSES = ['GA', 'Sampling', 'Pre-GA', 'Cloud-only'] as const;

const engine = released.extend({
  tier: z.enum(ENGINE_TIERS),
  hardware: lines,
  keyFeatures: lines,
  links: z.object({ repo: z.string().url(), docs: z.string().url() }),
});
const model = released.extend({
  tier: z.enum(MODEL_TIERS),
  metric: z.string(),
  facts: z.array(fact),
  keyFeatures: lines,
  pipeline: lines.default([]),
  links: z.object({ primary: link, secondary: link }),
});
const chip = entry.extend({
  tier: z.enum(CHIP_TIERS),
  company: text,
  status: z.enum(CHIP_STATUSES),
  process: text,
  metric: text,
  facts: z.array(fact),
  keyInnovations: lines,
  links: z.object({ primary: link, secondary: link }),
});

const base = z.object({ meta, usecases: z.array(useCase), watchlist: z.array(watch) });
export const enginesSchema = base.extend({ engines: z.array(engine).min(1) });
export const modelsSchema = base.extend({ models: z.array(model).min(1), pipeline: z.array(planned) });
export const chipsSchema = base.extend({ chips: z.array(chip).min(1), pipeline: z.array(planned) });

export type EnginesData = z.infer<typeof enginesSchema>;
export type ModelsData = z.infer<typeof modelsSchema>;
export type ChipsData = z.infer<typeof chipsSchema>;
export type Engine = z.infer<typeof engine>;
export type Model = z.infer<typeof model>;
export type Chip = z.infer<typeof chip>;
export type UseCase = z.infer<typeof useCase>;
export type WatchItem = z.infer<typeof watch>;
export type PlannedItem = z.infer<typeof planned>;
export type Fact = z.infer<typeof fact>;
export type LabelledLink = z.infer<typeof link>;
export type TrackerMeta = z.infer<typeof meta>;
