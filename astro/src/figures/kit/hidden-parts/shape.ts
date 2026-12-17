// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { ACTION_NAMES } from './actions.ts';

/** Whether a value has the shape of a `Spec` (compose.ts) at all, field by field, before any check reads it:
 *  a spec written by hand or by a model may leave a field out or give it the wrong type, and the checks must
 *  say so as a finding (code `spec`), never throw. `links` and the other optional fields may be left out. */

type Say = (code: string, m: string) => void;

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === 'string';
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isNums = (x: unknown, n: number): boolean => Array.isArray(x) && x.length === n && x.every(isNum);
const CHANNELS = ['moveX', 'moveY', 'moveZ', 'turnX', 'turnY', 'turnZ', 'scaleY', 'reveal'];

/** Checks that `x[key]` passes `ok`, saying what it should be when it does not; `optional` lets it be absent. */
function field(
  x: Record<string, unknown>,
  key: string,
  at: string,
  ok: (v: unknown) => boolean,
  what: string,
  say: Say,
  optional = false,
): boolean {
  // prettier-ignore
  const v = x[key];
  if (v === undefined && optional) return true;
  if (ok(v)) return true;
  say('spec', `${at}${key} must be ${what}${optional ? ' (or left out)' : ''}`);
  return false;
}

/** A list at `x[key]` whose every item passes `item`; false when it is no list. */
function list(
  x: Record<string, unknown>,
  key: string,
  at: string,
  item: (v: Record<string, unknown>, at: string) => void,
  say: Say,
  optional = false,
): boolean {
  // prettier-ignore
  const v = x[key];
  if (v === undefined && optional) return true;
  if (!Array.isArray(v)) return void say('spec', `${at}${key} must be a list${optional ? ' (or left out)' : ''}`), false; // prettier-ignore
  v.forEach((e, i) => (isObj(e) ? item(e, `${at}${key}[${i}].`) : say('spec', `${at}${key}[${i}] must be an object`)));
  return true;
}

/** Every way `x` is not shaped like a Spec; none means every check may read it. */
export function shapeIssues(x: unknown): string[] {
  const out: string[] = [];
  const say: Say = (code, m) => void out.push(`[${code}] ${m}`);
  if (!isObj(x)) return ['[spec] a spec is an object: { id, day, source, concepts, floor, parts, hot, motion }'];
  for (const k of ['id', 'day', 'source', 'hot']) field(x, k, '', isStr, 'a string', say);
  field(x, 'floor', '', isNum, 'a number (metres, 2.6)', say);
  list(x, 'concepts', '', (c, at) => {
    field(c, 'concept', at, isStr, 'a string', say);
    field(c, 'why', at, isStr, 'a string', say);
    field(c, 'parts', at, (v) => Array.isArray(v) && v.every(isStr), 'a list of instance names', say);
  }, say); // prettier-ignore
  list(x, 'parts', '', (p, at) => {
    for (const k of ['id', 'part', 'means']) field(p, k, at, isStr, 'a string', say);
    field(p, 'at', at, (v) => isNums(v, 2), '[x, z] in metres', say);
    field(p, 'yaw', at, isNum, 'a number of degrees', say, true);
    for (const k of ['on', 'in']) field(p, k, at, isStr, "'<instance>.<name>'", say, true);
    field(p, 'params', at, (v) => isObj(v) && Object.values(v).every(isNum), 'an object of numbers', say, true);
    field(p, 'carried', at, (v) => typeof v === 'boolean', 'true or false', say, true);
    field(p, 'role', at, (v) => v === 'host', "'host'", say, true);
  }, say); // prettier-ignore
  list(x, 'links', '', (l, at) => {
    for (const k of ['name', 'from', 'to']) field(l, k, at, isStr, 'a string', say);
    field(l, 'via', at, (v) => Array.isArray(v) && v.every((c) => isNums(c, 3)), 'a list of [x, y, z] corners', say);
    field(l, 'r', at, isNum, 'a number', say, true);
  }, say, true); // prettier-ignore
  field(x, 'origin', '', (v) => v === true, 'true (the one scene a run was founded on)', say, true);
  if (field(x, 'signature', '', isObj, '{ part, noun }', say, true) && isObj(x.signature))
    for (const k of ['part', 'noun']) field(x.signature, k, 'signature.', isStr, 'a string', say);
  if (field(x, 'motion', '', isObj, '{ cycle, says, tracks }', say) && isObj(x.motion)) {
    const m = x.motion;
    field(m, 'cycle', 'motion.', isNum, 'a number of seconds', say);
    field(m, 'says', 'motion.', isStr, 'a string', say);
    field(m, 'lead', 'motion.', isStr, `the action the scene is about, one of ${ACTION_NAMES.join(', ')}`, say);
    list(m, 'tracks', 'motion.', (t, at) => {
      field(t, 'mover', at, isStr, "'<instance>.<mover>'", say);
      field(t, 'action', at, (v) => isStr(v) && ACTION_NAMES.some((a) => a === v), `one of ${ACTION_NAMES.join(', ')}`, say);
      field(t, 'channel', at, (v) => isStr(v) && CHANNELS.includes(v), `one of ${CHANNELS.join(', ')}`, say, true);
      field(t, 'keys', at, (v) => Array.isArray(v) && v.every((k) => isNums(k, 2)), 'a list of [seconds, value]', say);
      field(t, 'ease', at, (v) => v === 'smooth' || v === 'steady', "'smooth' or 'steady'", say, true);
      if ('shown' in t) say('spec', `${at}shown is gone: a mover is never popped in or out; its track closes instead (code loop)`);
    }, say); // prettier-ignore
  }
  return out;
}
