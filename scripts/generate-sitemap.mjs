// Builds public/sitemap.xml from the CMS before `vite build`.
// Pages come from org_settings.nav_pages; blog posts and open jobs are added
// by slug (or id before migration 098). Reads VITE_SUPABASE_URL,
// VITE_SUPABASE_ANON_KEY and VITE_ORG_ID from the environment, else from .env.
// Never fails the build: on any problem it keeps the existing sitemap, or
// writes one with the static pages.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public', 'sitemap.xml');
const SITE = 'https://cryptdox.com';
const DEFAULT_PAGES = ['home', 'about', 'services', 'contact'];
const KNOWN_PAGES = ['home', 'about', 'services', 'products', 'portfolio', 'team', 'blog', 'careers', 'faq', 'contact'];
const PRIORITY = { home: '1.0', services: '0.9', about: '0.8', products: '0.8', portfolio: '0.8', blog: '0.8', careers: '0.7', contact: '0.7' };

function readEnv() {
  const env = {};
  const file = join(ROOT, '.env');
  if (existsSync(file)) {
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
  const get = (k) => process.env[k] || env[k];
  return { url: get('VITE_SUPABASE_URL'), key: get('VITE_SUPABASE_ANON_KEY'), org: get('VITE_ORG_ID') };
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const day = (d) => (d ? String(d).slice(0, 10) : new Date().toISOString().slice(0, 10));
const pagePath = (p) => (p === 'home' ? '/' : `/${p}`);

function render(entries) {
  const body = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${esc(SITE + e.path)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n` +
        `    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

const staticEntries = (pages) =>
  pages.map((p) => ({
    path: pagePath(p),
    lastmod: day(),
    changefreq: p === 'home' || p === 'blog' || p === 'careers' ? 'weekly' : 'monthly',
    priority: PRIORITY[p] || '0.6',
  }));

async function rest(cfg, table, query) {
  const res = await fetch(`${cfg.url}/rest/v1/${table}?org_id=eq.${cfg.org}&${query}`, {
    headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
  return res.json();
}

/** Like rest(), but a failing table (e.g. not created yet) yields `fallback`. */
async function restSoft(cfg, table, query, fallback) {
  try {
    return await rest(cfg, table, query);
  } catch (err) {
    console.warn(`[sitemap] ${err.message}; skipping`);
    return fallback;
  }
}

async function main() {
  const cfg = readEnv();
  if (!cfg.url || !cfg.key || !cfg.org) throw new Error('Supabase env vars missing');

  const settings = await restSoft(cfg, 'org_settings', 'select=nav_pages', []);
  const nav = Array.isArray(settings[0]?.nav_pages) ? settings[0].nav_pages.filter((p) => KNOWN_PAGES.includes(p)) : [];
  const pages = nav.length ? nav : DEFAULT_PAGES;
  const entries = staticEntries(pages);

  // select=* works before and after migration 098 (slug is optional).
  const today = day();
  const [blogs, jobs] = await Promise.all([
    rest(cfg, 'org_blogs', 'select=*&is_visible=eq.true&order=created_at.desc'),
    rest(cfg, 'org_jobs', `select=*&is_visible=eq.true&or=(recruitment_expire_date.is.null,recruitment_expire_date.gte.${today})`),
  ]);
  if (pages.includes('blog')) {
    for (const b of blogs) {
      entries.push({ path: `/blog/${b.slug || b.id}`, lastmod: day(b.updated_at || b.created_at), changefreq: 'monthly', priority: '0.6' });
    }
  }
  if (pages.includes('careers')) {
    for (const j of jobs) {
      entries.push({ path: `/careers/${j.slug || j.id}`, lastmod: day(j.updated_at || j.created_at), changefreq: 'weekly', priority: '0.6' });
    }
  }

  writeFileSync(OUT, render(entries));
  console.log(`[sitemap] wrote ${entries.length} URLs to public/sitemap.xml`);
}

main().catch((err) => {
  console.warn(`[sitemap] could not build from the database (${err.message}).`);
  if (existsSync(OUT)) {
    console.warn('[sitemap] keeping the existing public/sitemap.xml');
  } else {
    writeFileSync(OUT, render(staticEntries(DEFAULT_PAGES)));
    console.warn('[sitemap] wrote a static sitemap');
  }
});
