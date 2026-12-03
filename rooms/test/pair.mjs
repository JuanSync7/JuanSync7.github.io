// One end of a room on the deployed server, so two machines on different networks can prove a
// host and a guest reach each other through it. Usage:
//   node test/pair.mjs host <seed> [guests]    waits for that many guests and answers each
//   node test/pair.mjs guest <seed>            joins, says hello, waits for the answer
// Both ends make the same room code from the seed. ROOMS and ROOMS_ORIGIN name the server and the site.
import { createHash, randomBytes } from 'node:crypto';

const BASE = (process.env.ROOMS ?? 'ws://127.0.0.1:8787').replace(/^http/, 'ws').replace(/\/+$/, '');
const ORIGIN = process.env.ROOMS_ORIGIN ?? 'http://127.0.0.1:4321';
const [role, seed = 'local', want = '1'] = process.argv.slice(2);
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code = Array.from(createHash('sha256').update(seed).digest().subarray(0, 5), (b) => LETTERS[b % LETTERS.length]).join('');
const DEADLINE = Date.now() + 5 * 60 * 1000;
const say = (text) => console.log(`rooms pair (${role}, room ${code}): ${text}`);
const open = (query) => new WebSocket(`${BASE}/room/${code}?${query}`, { headers: { Origin: ORIGIN } });

// Where this machine reaches the internet from, as evidence that the two ends differ.
const where = await fetch('https://api.ipify.org', { signal: AbortSignal.timeout(8000) }).then((r) => r.text(), () => 'unknown');
say(`this machine's public address is ${where}, platform ${process.platform}`);

if (role === 'host') {
  const need = Number(want);
  const met = new Set();
  const ws = open(`role=host&key=${randomBytes(16).toString('hex')}`);
  ws.addEventListener('close', (e) => {
    say(`the server closed the host socket with code ${e.code}`);
    process.exit(1);
  });
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.t === 'ready') say('room open, waiting for guests');
    if (m.t === 'data' && m.d?.t === 'hello') {
      met.add(m.id);
      say(`heard a guest at ${m.d.from} (${m.d.platform}); answering`);
      ws.send(JSON.stringify({ to: m.id, d: { t: 'welcome', host: where } }));
      if (met.size >= need) {
        say(`ok: ${met.size} guests on other machines reached the host through the server`);
        setTimeout(() => process.exit(0), 1500);
      }
    }
  });
  setTimeout(() => {
    say(`FAILED: only ${met.size} of ${need} guests arrived in time`);
    process.exit(1);
  }, DEADLINE - Date.now());
} else {
  // The host may not be up yet: 4004 means no room has that code, so try again until it is.
  for (;;) {
    const answer = await new Promise((resolve) => {
      const ws = open('role=guest');
      ws.addEventListener('close', (e) => resolve({ closed: e.code }));
      ws.addEventListener('error', () => resolve({ closed: 'error' }));
      ws.addEventListener('message', (e) => {
        const m = JSON.parse(e.data);
        if (m.t === 'ready') ws.send(JSON.stringify({ t: 'hello', from: where, platform: process.platform }));
        if (m.t === 'welcome') resolve({ welcome: m.host });
      });
    });
    if (answer.welcome) {
      say(`ok: the host at ${answer.welcome} answered through the server`);
      process.exit(0);
    }
    if (Date.now() > DEADLINE) {
      say(`FAILED: no answer from a host in time (last close: ${answer.closed})`);
      process.exit(1);
    }
    if (answer.closed !== 4004) say(`closed with ${answer.closed}, trying again`);
    await new Promise((r) => setTimeout(r, 3000));
  }
}
