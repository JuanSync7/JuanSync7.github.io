# Meltdown rooms

**What.** A small server that passes messages between the players of one Meltdown room.
**Why.** Without it a guest's browser must connect straight to the host's, and some networks
(offices, VPNs, mobile data) refuse that: the guest sits at "Connecting" for ever. With it every
player only connects out to this address, as to any website, so a shared link works anywhere.
**Who.** The site's owner deploys it once. Players do nothing.
**Where.** A Cloudflare Worker with one Durable Object a room (`src/index.ts`). The site reads its
address from `PUBLIC_MELTDOWN_ROOMS` (`astro/src/lib/games/pits/transport.ts`).
**When.** A room exists while its host is connected. Nothing is stored.

It runs no game. The host's browser still decides every move and is the only place that holds
the cards. This server sees the messages it passes and keeps none of them.

## Set it up on Cloudflare (once)

1. **Account.** Sign in at dash.cloudflare.com (the free plan is enough).
2. **Token.** My Profile, API Tokens, Create Token, the "Edit Cloudflare Workers" template. Copy
   the token. On the Workers overview page, copy the Account ID.
3. **GitHub secrets.** In this repository: Settings, Secrets and variables, Actions, Secrets.
   Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. **Deploy.** Actions, "Deploy Meltdown rooms", Run workflow. Its log ends with the address,
   like `https://meltdown-rooms.<your-name>.workers.dev`. Opening it shows "Meltdown rooms: up".
5. **Tell the site.** Settings, Secrets and variables, Actions, Variables. Add
   `PUBLIC_MELTDOWN_ROOMS` with that address. Then run "Deploy Astro site to Pages" once (or merge
   anything): the game uses the room server from that build on.

To put it on your own domain (for example `rooms.juansync.dev`), the domain must be on the same
Cloudflare account. Add to `wrangler.jsonc`:
`"routes": [{ "pattern": "rooms.juansync.dev", "custom_domain": true }]`, deploy, and set
`PUBLIC_MELTDOWN_ROOMS` to `https://rooms.juansync.dev`.

To turn it off, delete the `PUBLIC_MELTDOWN_ROOMS` variable and deploy the site. Rooms then run
browser to browser again.

## Who may connect

Only pages from the sites in `ALLOWED_ORIGINS` (`wrangler.jsonc`). A host proves a room is theirs
with a key their browser made, so only that browser can take the room back after a reload.

## Limits

One host and 12 guests a room. A guest's message is at most 8 KB, a host's 256 KB. On the free
plan Cloudflare stops serving for the rest of the day (UTC) past its daily allowance. It does not
charge.

## Work on it

```
npm install
npm run dev      # http://127.0.0.1:8787
npm run check    # types
npm test         # the rules, against the running dev server
```

To play against it locally, start the site with `PUBLIC_MELTDOWN_ROOMS=http://127.0.0.1:8787`.
