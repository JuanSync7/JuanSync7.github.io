import { spawn } from 'node:child_process';
import { createServer } from 'node:net';

/** Serve the built site with `astro preview` on a free port, or use the one given with --url=. */
export async function serve(site, url) {
  if (url) return { url, stop: () => undefined };
  const free = createServer();
  await new Promise((ready, fail) => free.once('error', fail).listen(0, '127.0.0.1', ready));
  const address = free.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  await new Promise((ready) => free.close(ready));
  const child = spawn(
    process.execPath,
    ['node_modules/astro/astro.js', 'preview', '--host', '127.0.0.1', '--port', String(port)],
    {
      cwd: site,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  let said = '';
  const hear = (d) => (said = `${said}${d}`.slice(-2000));
  child.stdout.on('data', hear);
  child.stderr.on('data', hear);
  const at = `http://127.0.0.1:${port}`;
  for (const end = Date.now() + 20000; Date.now() < end; ) {
    if (child.exitCode !== null) throw new Error(`preview exited: ${said}`);
    try {
      if ((await fetch(`${at}/games/meltdown/`)).ok) return { url: at, stop: () => child.kill() };
    } catch {
      /* still starting */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  child.kill();
  throw new Error(`preview did not start: ${said}`);
}

/** Into the practice lobby: a name, then the practice table. */
export async function lobby(page, url) {
  await page.goto(`${url}/games/meltdown/`);
  await page.getByPlaceholder('Name at the table').fill('Juan');
  await page.getByRole('button', { name: 'Play the bots' }).click();
  await page.waitForSelector('.pits-preview svg');
}
