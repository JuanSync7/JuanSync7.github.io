// Sits down in a real room as a guest, from wherever this runs, and says who is at the table.
// It proves a guest on another network can join a room a person has open. It leaves again at once.
// Usage: node test/join.mjs <room code> [name]     ROOMS and ROOMS_ORIGIN name the server and the site.
import { randomUUID } from 'node:crypto';

const BASE = (process.env.ROOMS ?? 'ws://127.0.0.1:8787').replace(/^http/, 'ws').replace(/\/+$/, '');
const ORIGIN = process.env.ROOMS_ORIGIN ?? 'http://127.0.0.1:4321';
const [raw = '', name = 'Claude (test)'] = process.argv.slice(2);
const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
const say = (text) => console.log(`rooms join (room ${code}): ${text}`);
const where = await fetch('https://api.ipify.org', { signal: AbortSignal.timeout(8000) }).then((r) => r.text(), () => 'unknown');
say(`joining from ${where}`);

const ws = new WebSocket(`${BASE}/room/${code}?role=guest`, { headers: { Origin: ORIGIN } });
const timer = setTimeout(() => {
  say('FAILED: no answer from the host in 20 seconds');
  process.exit(1);
}, 20000);
ws.addEventListener('close', (e) => {
  say(e.code === 4004 ? 'FAILED: no host has that room open on the room server (code 4004)' : `closed with code ${e.code}`);
  process.exit(e.code === 1000 || e.code === 1005 ? 0 : 1);
});
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.t === 'ready') {
    say('the room server has the room; saying hello to the host');
    ws.send(JSON.stringify({ t: 'hello', pid: randomUUID(), name }));
  } else if (m.t === 'view') {
    clearTimeout(timer);
    const seats = (m.view?.seats ?? []).map((s) => `${s.name}${s.host ? ' (host)' : ''}`).join(', ');
    say(`ok: seated. At the table: ${seats}`);
    ws.send(JSON.stringify({ t: 'leave' }));
    setTimeout(() => process.exit(0), 800);
  } else if (m.t === 'error' || m.t === 'closed') {
    clearTimeout(timer);
    say(`the host answered: ${m.message ?? m.reason ?? JSON.stringify(m)}`);
    setTimeout(() => process.exit(0), 300);
  }
});
