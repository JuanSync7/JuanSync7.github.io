/** A task's view arrives as plain data. These read one field of it, or give null. */
export type Fields = Record<string, unknown>;

export const str = (v: unknown): string | null => (typeof v === "string" ? v : null);
export const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
export const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const strs = (v: unknown): string[] => list(v).flatMap((x) => str(x) ?? []);
export const nums = (v: unknown): number[] => list(v).flatMap((x) => num(x) ?? []);

/** Seconds as m:ss. */
export function clock(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
