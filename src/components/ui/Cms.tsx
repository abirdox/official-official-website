// Small building blocks for CMS-driven content.
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import DynamicIcon from './DynamicIcon';
import { isExternal, safeUrl, sanitizeHtml } from '../../lib/utils';
import type { Faq, PageSection, SectionItem } from '../../lib/types';

/** An internal route (<Link>) or an external URL (<a target=_blank>). Renders nothing without a usable link. */
export const SmartLink = ({
  to,
  className,
  children,
  ariaLabel,
}: {
  to: string | null | undefined;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) => {
  const href = safeUrl(to);
  if (!href) return null;
  if (isExternal(href)) {
    const newTab = /^https?:/i.test(href);
    return (
      <a
        href={href}
        className={className}
        aria-label={ariaLabel}
        {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
};

/** Sanitized rich text (HTML) from the CMS. */
export const RichText = ({ html, className }: { html: string | null | undefined; className?: string }) => {
  const clean = sanitizeHtml(html);
  if (!clean) return null;
  return <div className={className} dangerouslySetInnerHTML={{ __html: clean }} />;
};

export const FaqAccordion = ({ faqs, dark = false }: { faqs: Faq[]; dark?: boolean }) => {
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  return (
    <div className="space-y-4">
      {faqs.map((faq) => {
        const isOpen = open === faq.id;
        return (
          <div key={faq.id} className={`rounded-lg shadow-md overflow-hidden ${dark ? 'bg-white/10' : 'bg-white dark:bg-gray-800'}`}>
            <button
              type="button"
              className="w-full flex items-center justify-between text-left px-6 py-4 font-semibold text-lg"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : faq.id)}
            >
              <span>{faq.question}</span>
              <ChevronDown className={`h-5 w-5 flex-shrink-0 ml-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
              <RichText html={faq.answer} className={`px-6 pb-5 prose dark:prose-invert dark:prose-a:text-blue-400 max-w-none ${dark ? 'prose-invert' : 'text-gray-600 dark:text-gray-300'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

/** The full-width gradient call-to-action band at the end of most pages. */
export const CtaBand = ({ section }: { section: PageSection | undefined }) => {
  if (!section) return null;
  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          {section.heading && <h2 className="text-3xl md:text-4xl font-bold mb-6">{section.heading}</h2>}
          {section.subheading && <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">{section.subheading}</p>}
          <RichText html={section.body} className="prose prose-invert mx-auto mb-8" />
          {(section.cta_label || section.cta2_label) && (
            <div className="flex flex-wrap justify-center gap-4">
              {section.cta_label && (
                <SmartLink
                  to={section.cta_link}
                  className="px-8 py-3 bg-white text-blue-600 font-medium rounded-md hover:bg-blue-50 transition-colors"
                >
                  {section.cta_label}
                </SmartLink>
              )}
              {section.cta2_label && (
                <SmartLink
                  to={section.cta2_link}
                  className="px-8 py-3 border border-white text-white font-medium rounded-md hover:bg-white/10 transition-colors"
                >
                  {section.cta2_label}
                </SmartLink>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

/** Centered heading + subheading above a section's content. */
export const SectionIntro = ({
  section,
  as: Tag = 'h2',
  className = 'text-center mb-16',
}: {
  section: PageSection | undefined;
  as?: 'h1' | 'h2';
  className?: string;
}) => {
  if (!section || (!section.heading && !section.subheading && !section.body)) return null;
  return (
    <div className={className}>
      {section.heading && <Tag className="text-3xl md:text-4xl font-bold mb-6">{section.heading}</Tag>}
      {section.subheading && <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300">{section.subheading}</p>}
      <RichText html={section.body} className="prose dark:prose-invert dark:prose-a:text-blue-400 prose-lg mx-auto mt-4 text-gray-600 dark:text-gray-300" />
    </div>
  );
};

/** A card with a round icon (or image), title and description. */
export const IconCard = ({
  item,
  index,
  align = 'center',
}: {
  item: SectionItem;
  index: number;
  align?: 'center' | 'left';
}) => {
  const centered = align === 'center';
  const body = (
    <>
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.title}
          className={`h-16 w-16 rounded-full object-cover mb-6 ${centered ? 'mx-auto' : ''}`}
          loading="lazy"
        />
      ) : (
        <div
          className={`${centered ? 'w-16 h-16 mx-auto' : 'h-14 w-14'} bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-6`}
        >
          <DynamicIcon name={item.icon} className="h-8 w-8 text-blue-600 dark:text-blue-400" />
        </div>
      )}
      <h3 className="text-xl font-bold mb-4">{item.title}</h3>
      {item.description && <p className="text-gray-600 dark:text-gray-300">{item.description}</p>}
    </>
  );
  return (
    <motion.div
      className={`bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md ${centered ? 'text-center' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
    >
      {item.link ? (
        <SmartLink to={item.link} className="block hover:opacity-90">
          {body}
        </SmartLink>
      ) : (
        body
      )}
    </motion.div>
  );
};
