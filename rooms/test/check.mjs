// Checks the room server's rules against a running one: npm run dev, then npm test.
const BASE = process.env.ROOMS ?? 'ws://127.0.0.1:8787';
const ORIGIN = process.env.ROOMS_ORIGIN ?? 'http://127.0.0.1:4321';
let failed = 0;
const expect = (name, ok) => {
  console.log(`rooms check: ${ok ? 'ok' : 'FAILED'} - ${name}`);
  if (!ok) failed += 1;
};

/** A socket with its messages and its close code collected. */
function socket(path, origin = ORIGIN) {
  const ws = new WebSocket(`${BASE}${path}`, { headers: { Origin: origin } });
  const s = { ws, heard: [], closed: null, failed: false };
  ws.addEventListener('message', (e) => s.heard.push(e.data === 'pong' ? 'pong' : JSON.parse(e.data)));
  ws.addEventListener('close', (e) => (s.closed = e.code));
  ws.addEventListener('error', () => (s.failed = true));
  return s;
}
const until = async (test, ms = 3000) => {
  for (const end = Date.now() + ms; Date.now() < end; ) {
    if (test()) return true;
    await new Promise((r) => setTimeout(r, 25));
  }
  return false;
};
const KEY_A = 'a'.repeat(32);
const KEY_B = 'b'.repeat(32);
const code = Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');

const lonely = socket(`/room/${code}?role=guest`);
expect('a guest finds no room before a host opens it', await until(() => lonely.closed === 4004));

const host = socket(`/room/${code}?role=host&key=${KEY_A}`);
expect('a host is told the room is ready', await until(() => host.heard.some((m) => m.t === 'ready')));

const thief = socket(`/room/${code}?role=host&key=${KEY_B}`);
expect('a second host with another key finds it taken', await until(() => thief.closed === 4001));

const guest = socket(`/room/${code}?role=guest`);
expect('a guest is told the room is ready', await until(() => guest.heard.some((m) => m.t === 'ready')));
expect('the host hears the guest arrive', await until(() => host.heard.some((m) => m.t === 'open')));
const id = host.heard.find((m) => m.t === 'open')?.id;

guest.ws.send(JSON.stringify({ t: 'hello', name: 'G' }));
expect('a guest message reaches the host with the guest id', await until(() => host.heard.some((m) => m.t === 'data' && m.id === id && m.d?.name === 'G')));
host.ws.send(JSON.stringify({ to: id, d: { t: 'view', n: 1 } }));
expect('the host answer reaches that guest only as it was sent', await until(() => guest.heard.some((m) => m.t === 'view' && m.n === 1)));

const other = socket(`/room/${code}?role=guest`);
await until(() => other.heard.some((m) => m.t === 'ready'));
expect('a second guest does not hear the first one answered', !other.heard.some((m) => m.t === 'view'));

guest.ws.send('ping');
expect('a ping is answered', await until(() => guest.heard.includes('pong')));
guest.ws.send('{not json');
guest.ws.send('x'.repeat(9000));
expect('an oversized guest message closes that guest', await until(() => guest.closed === 4009));
expect('the host hears that guest leave', await until(() => host.heard.some((m) => m.t === 'close' && m.id === id)));

const back = socket(`/room/${code}?role=host&key=${KEY_A}`);
expect('the same host coming back takes the room', await until(() => back.heard.some((m) => m.t === 'ready') && host.closed === 4002));
expect('a guest stays through the host coming back', other.closed === null);
back.ws.close();
// A local server takes a few seconds to tell the others when a socket was closed from Node.
expect('guests are sent away when the host leaves', await until(() => other.closed === 4005, 15000));

const stranger = socket(`/room/${code}?role=guest`, 'https://example.com');
expect('another site cannot open a socket', await until(() => stranger.failed || stranger.closed !== null));
const plain = await fetch(`${BASE.replace(/^ws/, 'http')}/room/${code}`);
expect('a plain request is refused before it wakes a room', plain.status === 426);
expect('a wrong code is no room', (await fetch(`${BASE.replace(/^ws/, 'http')}/room/abc`)).status === 404);

process.exit(failed ? 1 : 0);
