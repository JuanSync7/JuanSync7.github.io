/**
 * The radar's ledger as the site holds it: src/data/radar/ledger.json. The experience vault builds it
 * (repo_radar.py public) from its published days; publicLedger reads what came back a second time and gives
 * the text of the site's file, or throws. It refuses and never repairs: a field it does not know (a query, a
 * Library id), markup in a text, a list the days do not bear out. A refusal names a place, never the text.
 */
import { REPO, VERDICTS, isDay, isRecord, plain, plainText, strictJson } from './rules.mjs';

export const SCHEMA = 'radar-public/1';
const TOP = ['schema', 'days', 'catalogue', 'seen', 'featured'];
const DAY = ['day', 'focus', 'main', 'search', 'subs', 'sources', 'picks', 'followUps'];
const SOURCE = ['name', 'reached', 'candidates', 'picks'];
const PICK = ['repo', 'url', 'what', 'language', 'license', 'stars', 'lastActivity', 'area', 'fit', 'fitWhy', 'verdict', 'caution', 'featured'];
const FOLLOW = ['repo', 'note'];
const CATALOGUE = ['repo', 'url', 'what', 'area', 'verdict', 'firstSeen'];
const MAX_FIT = 5;
const PIECE = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WEB = /^https:\/\/[^\s<>"'`\\]+$/;

const whole = (value) => Number.isInteger(value) && value >= 0;
const pickOut = (value, keys) => Object.fromEntries(keys.filter((key) => key in value).map((key) => [key, value[key]]));

function exact(value, keys, where, optional = []) {
  if (!isRecord(value)) throw new Error(where + ' is not a record');
  const missing = keys.some((key) => !(key in value) && !optional.includes(key));
  if (missing || Object.keys(value).some((key) => !keys.includes(key))) throw new Error(where + ' does not hold exactly the public fields');
}

function texts(value, keys, where) {
  for (const key of keys) {
    const wrong = key in value ? plain(value[key]) : undefined;
    if (wrong) throw new Error(where + ': ' + key + ' ' + wrong);
  }
}

function web(url, where) {
  let parsed;
  // Held to plain text as the vault's kernel holds it: an address is one line with no markup, link or comment mark.
  try { parsed = typeof url === 'string' && WEB.test(url) && !plainText(url) ? new URL(url) : undefined; }
  catch { parsed = undefined; }
  if (!parsed || parsed.username || parsed.password) throw new Error(where + ': url is not an https address');
}

function checkDay(day, where) {
  exact(day, DAY, where);
  if (!isDay(day.day)) throw new Error(where + ': day is not a day');
  texts(day, ['focus'], where);
  const own = (id) => typeof id === 'string' && PIECE.test(id) && id.startsWith(day.day + '-');
  const search = day.day + '-search';
  if (!own(day.main) || day.main === search) throw new Error(where + ': main is not a piece of the day');
  if (day.search !== null && day.search !== search) throw new Error(where + ': search is neither null nor the day\'s search report');
  if (!Array.isArray(day.subs) || new Set(day.subs).size !== day.subs.length || day.subs.some((id) => !own(id) || id === day.main || id === search)) {
    throw new Error(where + ': subs is not a list of further pieces of the day');
  }
  if (!Array.isArray(day.sources) || !day.sources.length) throw new Error(where + ': no source');
  const names = new Set();
  day.sources.forEach((source, i) => {
    const at = where + ', source ' + (i + 1);
    exact(source, SOURCE, at);
    texts(source, ['name'], at);
    if (names.has(source.name)) throw new Error(at + ': the source is listed twice');
    names.add(source.name);
    if (typeof source.reached !== 'boolean') throw new Error(at + ': reached is neither true nor false');
    if (!whole(source.candidates) || !whole(source.picks) || source.picks > source.candidates) throw new Error(at + ': candidates and picks are not counts, picks at most candidates');
    if (!source.reached && source.candidates) throw new Error(at + ': a source that was not reached has candidates');
  });
  if (!Array.isArray(day.picks) || !day.picks.length) throw new Error(where + ': no pick');
  const repos = new Set();
  day.picks.forEach((pick, i) => {
    const at = where + ', pick ' + (i + 1);
    exact(pick, PICK, at, ['caution']);
    if (typeof pick.repo !== 'string' || !REPO.test(pick.repo)) throw new Error(at + ': repo is not owner/name');
    if (repos.has(pick.repo.toLowerCase())) throw new Error(at + ': the repo is picked twice that day');
    repos.add(pick.repo.toLowerCase());
    web(pick.url, at);
    texts(pick, ['what', 'language', 'license', 'area', 'fitWhy', 'caution'], at);
    if (!whole(pick.stars)) throw new Error(at + ': stars is not a count');
    if (!isDay(pick.lastActivity)) throw new Error(at + ': lastActivity is not a day');
    if (!whole(pick.fit) || pick.fit > MAX_FIT) throw new Error(at + ': fit is not a whole number from 0 to ' + MAX_FIT);
    if (!VERDICTS.includes(pick.verdict)) throw new Error(at + ': unknown verdict');
    if (typeof pick.featured !== 'boolean') throw new Error(at + ': featured is neither true nor false');
  });
  if (day.picks.filter((pick) => pick.featured).length !== 1) throw new Error(where + ': not exactly one featured pick');
  if (!Array.isArray(day.followUps)) throw new Error(where + ': followUps is not a list');
  day.followUps.forEach((item, i) => {
    const at = where + ', follow-up ' + (i + 1);
    exact(item, FOLLOW, at);
    if (typeof item.repo !== 'string' || !REPO.test(item.repo)) throw new Error(at + ': repo is not owner/name');
    texts(item, ['note'], at);
  });
  return {
    ...pickOut(day, DAY),
    sources: day.sources.map((source) => pickOut(source, SOURCE)),
    picks: day.picks.map((pick) => pickOut(pick, PICK)),
    followUps: day.followUps.map((item) => pickOut(item, FOLLOW)),
  };
}

/** What the days alone say of the radar's memory: every repo with its first day and its latest pick, and each
 *  day's featured repo with its main piece. The ledger's own lists must agree with it. */
function memory(days) {
  const first = new Map();
  const featured = [];
  for (const day of days) {
    for (const pick of day.picks) {
      const key = pick.repo.toLowerCase();
      if (!first.has(key)) first.set(key, { repo: pick.repo, day: day.day });
      first.get(key).latest = pick;
      if (pick.featured) featured.push({ repo: pick.repo, day: day.day, id: day.main });
    }
  }
  return { first, featured, seen: [...first.values()].map(({ repo, day }) => ({ repo, day })) };
}

/** The vault's output, as text or bytes -> the parsed ledger and the text of the site's file. */
export function publicLedger(given) {
  let text = given;
  if (typeof given !== 'string') {
    // Bytes are UTF-8 or refused: a decoder that mends a broken byte would publish a text the vault never wrote.
    try { text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(given); }
    catch { throw new Error('the ledger is not UTF-8'); }
  }
  let data;
  try { data = strictJson(text); }
  catch (error) { throw new Error(error.message.includes('twice') ? 'the ledger gives a field twice' : 'the ledger is not JSON'); }
  exact(data, TOP, 'the ledger');
  if (data.schema !== SCHEMA) throw new Error('the ledger is not ' + SCHEMA);
  if (!Array.isArray(data.days) || !data.days.length) throw new Error('the ledger holds no day; refusing an empty ledger');
  const days = data.days.map((day, i) => checkDay(day, 'day ' + (i + 1)));
  if (days.some((day, i) => i > 0 && day.day <= days[i - 1].day)) throw new Error('the ledger\'s days are not in order, oldest first, each once');
  const known = memory(days);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  for (const [key, keys] of [['seen', ['repo', 'day']], ['featured', ['repo', 'day', 'id']]]) {
    if (!Array.isArray(data[key])) throw new Error('the ledger\'s ' + key + ' is not a list');
    data[key].forEach((item, i) => exact(item, keys, key + ' ' + (i + 1)));
    if (!same(data[key].map((item) => pickOut(item, keys)), known[key])) throw new Error('the ledger\'s ' + key + ' list is not what its days say');
  }
  if (!Array.isArray(data.catalogue)) throw new Error('the ledger\'s catalogue is not a list');
  const listed = new Set();
  const catalogue = data.catalogue.map((entry, i) => {
    const at = 'catalogue ' + (i + 1);
    exact(entry, CATALOGUE, at);
    const held = typeof entry.repo === 'string' ? known.first.get(entry.repo.toLowerCase()) : undefined;
    if (!held || listed.has(held)) throw new Error(at + ': not a repo of the days, or listed twice');
    listed.add(held);
    const { url, what, area, verdict } = held.latest;
    if (!same(pickOut(entry, CATALOGUE), { repo: held.repo, url, what, area, verdict, firstSeen: held.day })) throw new Error(at + ': not what the days say of the repo');
    return pickOut(entry, CATALOGUE);
  });
  const ledger = { schema: SCHEMA, days, catalogue, seen: known.seen, featured: known.featured };
  return { ledger, text: JSON.stringify(ledger, null, 2) + '\n' };
}
