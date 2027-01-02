import DOMPurify from 'dompurify';
import dayjs from 'dayjs';

/** Rich text from the CMS, made safe to inject. */
export const sanitizeHtml = (html: string | null | undefined) =>
  html ? DOMPurify.sanitize(html, { USE_PROFILES: { html: true } }) : '';

/** Plain text of some HTML, for excerpts and meta descriptions. */
export const stripHtml = (html: string | null | undefined, max?: number) => {
  if (!html) return '';
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  return max && text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

/** Same rule as the database's org_slugify (migration 098). */
export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string | undefined) => !!value && UUID_RE.test(value);

/** Today as YYYY-MM-DD in the visitor's time zone (for DATE columns). */
export const todayIso = () => dayjs().format('YYYY-MM-DD');

export const formatMoney = (amount: number, currency: string | null | undefined) => {
  const code = (currency || 'USD').toUpperCase();
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${amount.toLocaleString('en-US')} ${code}`;
  }
};

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** Only http(s), mailto and site-relative links reach an href. */
export const safeUrl = (url: string | null | undefined) => {
  if (!url) return undefined;
  const u = url.trim();
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u) ? u : undefined;
};

export const isExternal = (url: string) => /^(https?:)?\/\//i.test(url) || /^(mailto|tel):/i.test(url);
