// Site-wide content loaded once: settings, page sections (+ items), about,
// services. Every query fails soft: an error (e.g. a table migration 098 has
// not created yet) counts as "no data" and the built-in defaults are used.
import { supabase, ORG_ID } from './supabase';
import { DEFAULT_NAV, DEFAULT_SETTINGS, PAGE_LABELS, defaultSection } from './defaults';
import { slugify } from './utils';
import type { OrgAbout, OrgSettings, PageSection, SectionItem, Service } from './types';

export interface SiteData {
  settings: OrgSettings;
  /** DB sections keyed `${page}.${section_key}` (visible ones only). */
  sections: Record<string, PageSection>;
  /** Pages that have at least one section row in the DB. */
  pagesInDb: Set<string>;
  about: OrgAbout | null;
  services: Service[];
}

/** Runs a query; any error or exception becomes `null`. */
export async function soft<T>(query: PromiseLike<{ data: T | null; error: unknown }>): Promise<T | null> {
  try {
    const { data, error } = await query;
    if (error) {
      console.warn('[site] query failed, using defaults:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.warn('[site] query failed, using defaults:', err);
    return null;
  }
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null);

function normalizeSettings(row: Record<string, unknown> | null): OrgSettings {
  if (!row) return DEFAULT_SETTINGS;
  const socialsRaw = (row.socials && typeof row.socials === 'object' ? row.socials : {}) as Record<string, unknown>;
  const socials: OrgSettings['socials'] = {};
  for (const [k, v] of Object.entries(socialsRaw)) {
    const url = str(v);
    if (url) socials[k as keyof OrgSettings['socials']] = url;
  }
  const nav = Array.isArray(row.nav_pages)
    ? (row.nav_pages as unknown[]).filter((p): p is string => typeof p === 'string' && p in PAGE_LABELS)
    : [];
  return {
    company_name: str(row.company_name) ?? DEFAULT_SETTINGS.company_name,
    tagline: str(row.tagline),
    logo_url: str(row.logo_url),
    favicon_url: str(row.favicon_url),
    footer_text: str(row.footer_text),
    address: str(row.address),
    phone: str(row.phone),
    email: str(row.email),
    map_embed_url: str(row.map_embed_url),
    founding_year: typeof row.founding_year === 'number' ? row.founding_year : null,
    socials,
    nav_pages: nav.length ? nav : DEFAULT_NAV,
    seo_title: str(row.seo_title),
    seo_description: str(row.seo_description),
    seo_keywords: Array.isArray(row.seo_keywords) ? (row.seo_keywords as string[]) : [],
    og_image_url: str(row.og_image_url),
  };
}

export async function loadSite(): Promise<SiteData> {
  const [settingsRow, sectionRows, itemRows, about, services] = await Promise.all([
    soft(supabase.from('org_settings').select('*').eq('org_id', ORG_ID).maybeSingle()),
    soft(supabase.from('org_page_sections').select('*').eq('org_id', ORG_ID).order('sort_order')),
    soft(supabase.from('org_section_items').select('*').eq('org_id', ORG_ID).order('sort_order')),
    soft(supabase.from('org_about').select('*').eq('org_id', ORG_ID).maybeSingle()),
    soft(supabase.from('org_services').select('*').eq('org_id', ORG_ID).eq('is_visible', true).order('sort_order')),
  ]);

  // Editors (signed in) may see hidden rows too; the site never shows them.
  const visible = <T extends { is_visible?: boolean }>(rows: T[] | null) => (rows ?? []).filter((r) => r.is_visible !== false);

  const itemsBySection = new Map<string, SectionItem[]>();
  for (const item of visible(itemRows as (SectionItem & { section_id: string; is_visible?: boolean })[] | null)) {
    const list = itemsBySection.get(item.section_id) ?? [];
    list.push(item);
    itemsBySection.set(item.section_id, list);
  }

  const sections: Record<string, PageSection> = {};
  const pagesInDb = new Set<string>();
  for (const row of (sectionRows ?? []) as (PageSection & { is_visible?: boolean })[]) {
    pagesInDb.add(row.page);
    if (row.is_visible === false) continue;
    sections[`${row.page}.${row.section_key}`] = { ...row, items: row.id ? itemsBySection.get(row.id) ?? [] : [] };
  }

  return {
    settings: normalizeSettings(settingsRow as Record<string, unknown> | null),
    sections,
    pagesInDb,
    about: (about as OrgAbout | null) ?? null,
    services: (services as Service[] | null) ?? [],
  };
}

/**
 * The section to render, or undefined when it should not be shown.
 * - A row in the DB wins as a whole (cleared fields stay cleared).
 * - A page with no rows at all in the DB uses the built-in defaults.
 * - A page that has rows but not this one: the section was hidden/removed.
 *   (Hidden rows are not readable by visitors once 098 is applied.)
 * - 'header' always falls back to its default, so every page has a title.
 */
export function resolveSection(data: SiteData, page: string, key: string): PageSection | undefined {
  const row = data.sections[`${page}.${key}`];
  if (row) return row;
  if (key === 'header' || !data.pagesInDb.has(page)) return defaultSection(page, key);
  return undefined;
}

export const serviceAnchor = (s: Pick<Service, 'name' | 'slug'>) => s.slug || slugify(s.name);

export const EMPTY_SITE: SiteData = {
  settings: DEFAULT_SETTINGS,
  sections: {},
  pagesInDb: new Set(),
  about: null,
  services: [],
};
