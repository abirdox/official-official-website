import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import { FaqAccordion, SectionIntro } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import StructuredData from '../components/seo/StructuredData';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import { supabase, ORG_ID } from '../lib/supabase';
import { soft } from '../lib/site';
import { useSite } from '../lib/SiteProvider';
import type { Faq } from '../lib/types';

const FaqPage = () => {
  const { section } = useSite();
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    soft(
      supabase
        .from('org_faqs')
        .select('id, question, answer')
        .eq('org_id', ORG_ID)
        .eq('is_visible', true)
        .order('sort_order'),
    ).then((rows) => {
      setFaqs((rows as Faq[] | null) ?? []);
      setIsLoading(false);
    });
  }, []);

  return (
    <div>
      <SEOHead page="faq" />
      {faqs.length > 0 && <StructuredData type="faq" data={{ faqs }} />}

      <PageHeader page="faq" />

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <SectionIntro section={section('faq', 'intro')} className="text-center mb-12" />

            {isLoading ? (
              <LoadingSpinner />
            ) : faqs.length > 0 ? (
              <FaqAccordion faqs={faqs} />
            ) : (
              <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="text-xl font-semibold mb-2">No questions yet</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">Have a question? We're happy to answer it directly.</p>
                <Link to="/contact">
                  <Button>Contact Us</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default FaqPage;
