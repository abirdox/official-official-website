import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSite } from '../../lib/SiteProvider';
import { SITE_URL } from '../../lib/defaults';
import type { PageKey } from '../../lib/types';

interface SEOHeadProps {
  /** Takes title / description from the page's 'header' section SEO fields. */
  page?: PageKey;
  title?: string | null;
  description?: string | null;
  keywords?: string | null;
  image?: string | null;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
  tags?: string[];
  noIndex?: boolean;
}

const SEOHead = ({
  page,
  title,
  description,
  keywords,
  image,
  url,
  type = 'website',
  publishedTime,
  modifiedTime,
  author,
  section,
  tags = [],
  noIndex = false,
}: SEOHeadProps) => {
  const { settings, header } = useSite();
  const { pathname } = useLocation();
  const h = page ? header(page) : undefined;
  const company = settings.company_name;

  const baseTitle = title || h?.seo_title || (page && page !== 'home' ? h?.heading : null) || settings.seo_title || company;
  const fullTitle = baseTitle.includes(company) ? baseTitle : `${baseTitle} | ${company}`;
  const desc = description || h?.seo_description || settings.seo_description || settings.tagline || '';
  const keys = keywords ?? settings.seo_keywords.join(', ');
  const img = image || (page && page !== 'home' ? h?.image_url : null) || settings.og_image_url || `${SITE_URL}/fav.png`;
  const currentUrl = url || `${SITE_URL}${pathname === '/' ? '' : pathname}`;
  const by = author || `${company} Team`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {desc && <meta name="description" content={desc} />}
      {keys && <meta name="keywords" content={keys} />}
      <meta name="author" content={by} />
      <meta name="robots" content={noIndex ? 'noindex,nofollow' : 'index,follow'} />
      <link rel="canonical" href={currentUrl} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      {desc && <meta property="og:description" content={desc} />}
      <meta property="og:image" content={img} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={company} />
      <meta property="og:locale" content="en_US" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {desc && <meta name="twitter:description" content={desc} />}
      <meta name="twitter:image" content={img} />

      {/* Article */}
      {type === 'article' && publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {type === 'article' && modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
      {type === 'article' && <meta property="article:author" content={by} />}
      {type === 'article' && section && <meta property="article:section" content={section} />}
      {type === 'article' && tags.map((tag) => <meta key={tag} property="article:tag" content={tag} />)}
    </Helmet>
  );
};

export default SEOHead;
