import { Helmet } from 'react-helmet-async';
import { useSite } from '../../lib/SiteProvider';
import { SITE_URL } from '../../lib/defaults';
import { stripHtml } from '../../lib/utils';
import type { Faq, Job } from '../../lib/types';

type Props =
  | { type: 'services'; data: { name: string; description?: string | null; services: { name: string; description?: string | null }[] } }
  | { type: 'article'; data: { title: string; description: string; image?: string | null; author?: string; publishedTime: string; modifiedTime?: string; url: string } }
  | { type: 'jobPosting'; data: { job: Job; url: string } }
  | { type: 'faq'; data: { faqs: Faq[] } };

const StructuredData = (props: Props) => {
  const { settings } = useSite();
  const org = { '@type': 'Organization', name: settings.company_name, url: SITE_URL };

  const schema = (() => {
    switch (props.type) {
      case 'services':
        return {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: props.data.name,
          ...(props.data.description ? { description: props.data.description } : {}),
          provider: org,
          areaServed: 'Worldwide',
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: props.data.name,
            itemListElement: props.data.services.map((s) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: s.name, ...(s.description ? { description: s.description } : {}) },
            })),
          },
        };

      case 'article': {
        const d = props.data;
        return {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: d.title,
          description: d.description,
          ...(d.image ? { image: d.image } : {}),
          author: { '@type': 'Person', name: d.author || `${settings.company_name} Team` },
          publisher: {
            ...org,
            logo: { '@type': 'ImageObject', url: settings.logo_url || `${SITE_URL}/fav.png` },
          },
          datePublished: d.publishedTime,
          dateModified: d.modifiedTime || d.publishedTime,
          mainEntityOfPage: { '@type': 'WebPage', '@id': d.url },
        };
      }

      case 'jobPosting': {
        const { job, url } = props.data;
        const hasSalary = job.salary_min != null || job.salary_max != null;
        return {
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: job.title,
          description: job.description || job.title,
          datePosted: job.created_at.slice(0, 10),
          ...(job.recruitment_expire_date ? { validThrough: job.recruitment_expire_date } : {}),
          employmentType: job.employment_type || 'FULL_TIME',
          url,
          hiringOrganization: { ...org, sameAs: SITE_URL, ...(settings.logo_url ? { logo: settings.logo_url } : {}) },
          ...(job.is_remote ? { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: { '@type': 'Country', name: 'Bangladesh' } } : {}),
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              streetAddress: job.location || settings.address || undefined,
              addressLocality: 'Dhaka',
              addressCountry: 'BD',
            },
          },
          ...(job.department ? { industry: job.department } : {}),
          ...(hasSalary
            ? {
                baseSalary: {
                  '@type': 'MonetaryAmount',
                  currency: job.salary_currency || 'BDT',
                  value: {
                    '@type': 'QuantitativeValue',
                    ...(job.salary_min != null ? { minValue: Number(job.salary_min) } : {}),
                    ...(job.salary_max != null ? { maxValue: Number(job.salary_max) } : {}),
                    unitText: 'MONTH',
                  },
                },
              }
            : {}),
        };
      }

      case 'faq':
        return {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: props.data.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: stripHtml(faq.answer) },
          })),
        };
    }
  })();

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

export default StructuredData;
