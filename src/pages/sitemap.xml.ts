// /sitemap.xml, generated at build time from `site` in astro.config.mjs. Lists the
// public pages only: not the 404 page, and never an unpublished case study.
// scripts/check-dist.mjs checks that every listed page was built.
import type { APIRoute } from 'astro';

const PAGES = ['/', '/guide/', '/security/'];

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('Set `site` in astro.config.mjs');
  const urls = PAGES.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
