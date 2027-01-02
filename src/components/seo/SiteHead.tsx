import { Helmet } from 'react-helmet-async';
import { useSite } from '../../lib/SiteProvider';
import { SITE_URL } from '../../lib/defaults';

/** Site-wide head tags: the CMS favicon and the Organization / WebSite schema. */
const SiteHead = () => {
  const { settings, about } = useSite();
  const name = settings.company_name;
  const logo = settings.logo_url || `${SITE_URL}/fav.png`;
  const sameAs = Object.values(settings.socials).filter(Boolean);

  const organizationSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url: SITE_URL,
    logo,
    ...(settings.seo_description ? { description: settings.seo_description } : {}),
    ...(settings.founding_year ? { foundingDate: String(settings.founding_year) } : {}),
    ...(about?.founder_name ? { founder: { '@type': 'Person', name: about.founder_name } } : {}),
    ...(settings.address
      ? { address: { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'BD' } }
      : {}),
    ...(settings.phone || settings.email
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            ...(settings.phone ? { telephone: settings.phone } : {}),
            ...(settings.email ? { email: settings.email } : {}),
          },
        }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url: SITE_URL,
    publisher: { '@type': 'Organization', name },
  };

  return (
    <Helmet>
      {/* index.html links /fav.svg, /fav.png and the manifest; a CMS favicon overrides them. */}
      {settings.favicon_url && <link rel="icon" href={settings.favicon_url} />}
      {settings.favicon_url && <link rel="apple-touch-icon" href={settings.favicon_url} />}
      <script type="application/ld+json">{JSON.stringify(organizationSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
    </Helmet>
  );
};

export default SiteHead;
