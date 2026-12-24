import type { Chip } from './schema';

/** The fact keys a chip's memory and its bandwidth are filed under, in the order they are tried. */
const MEMORY_KEYS = ['Memory', 'On-chip SRAM', 'Memory type'];
const BANDWIDTH_KEYS = ['Bandwidth', 'On-chip bandwidth'];

/** A chip's memory and bandwidth on one line for the comparison table, or a dash when it states neither. */
export function memoryLine(chip: Chip): string {
  const valueOf = (keys: string[]) => chip.facts.find((f) => keys.includes(f.k))?.v;
  const stated = [valueOf(MEMORY_KEYS), valueOf(BANDWIDTH_KEYS)].filter((v) => v !== undefined);
  return stated.length > 0 ? stated.join(' · ') : '—';
}

/** The first figure of a chip's headline metric, which separates its figures with a middle dot. */
export function peakCompute(chip: Chip): string {
  return chip.metric.split('·')[0].trim();
}
