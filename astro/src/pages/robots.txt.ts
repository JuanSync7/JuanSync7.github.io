import type { APIContext } from 'astro';

/** robots.txt, with the sitemap at the site's own address (`site` in `astro.config.mjs`), so the
 *  two cannot name different hosts. */
export function GET({ site }: APIContext): Response {
  if (!site) throw new Error('robots.txt needs `site` in astro.config.mjs to give the sitemap its address');
  const sitemap = new URL('sitemap-index.xml', site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
