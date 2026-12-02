# Meltdown: the relay for networks that refuse a direct line

**What.** An optional address that hands the game short-lived relay (TURN) credentials.
**Why.** Meltdown connects each guest's browser straight to the host's. Most home networks allow
that. Some office networks, VPNs and mobile networks refuse it, and then the two browsers need a
relay that both can reach. A relay needs a secret, and a static site cannot keep one.
**Who.** The site's owner sets it up once. Players do nothing.
**Where.** A small function outside this site (a Cloudflare Worker below), named to the build by
`PUBLIC_PITS_RELAY`. The reading side is `src/lib/games/pits/transport.ts` (`iceServersNow`).
**When.** It is asked once when a player opens or joins a room, and again after 30 minutes.

Without `PUBLIC_PITS_RELAY`, or when it does not answer within 4 seconds, the game uses public
address servers and PeerJS's shared public relay. That relay answers only on port 3478, which
many firewalls close, so it does not help on a strict network.

## What the address must return

`GET` returns JSON, with `Access-Control-Allow-Origin` set to the site:

```json
{ "iceServers": [{ "urls": ["turn:…", "turns:…"], "username": "…", "credential": "…" }] }
```

`iceServers` may be one object or a list. Anything else in the answer is ignored.

## A Cloudflare Worker that does it

Cloudflare's relay has a free allowance and answers on port 443, which strict networks leave open.
Create a TURN key in the Cloudflare dashboard (Realtime, TURN), then deploy this Worker with two
secrets, `TURN_KEY_ID` and `TURN_KEY_API_TOKEN`:

```js
const ORIGINS = ['https://juansync.dev', 'https://juansync7.github.io'];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') ?? '';
    const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], Vary: 'Origin' };
    if (request.method !== 'GET') return new Response('GET only', { status: 405, headers: cors });
    const made = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl: 7200 }),
    });
    if (!made.ok) return new Response('relay unavailable', { status: 502, headers: cors });
    return new Response(await made.text(), { headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  },
};
```

Then set `PUBLIC_PITS_RELAY` to the Worker's address as a repository variable for the Pages build
and deploy the site. Credentials last two hours, which covers a long game.

## Checking it

- Open the Worker's address in a browser: it shows `iceServers` with a `username`.
- Open a room on one network and join from another (a phone on mobile data is the easy test).
- In Chrome, `chrome://webrtc-internals` shows the chosen pair. `relay` means the relay carried it.

## What it does not do

The relay carries encrypted data between two browsers. It does not see hands or decide moves.
The host's browser still runs the table.
