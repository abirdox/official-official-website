import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import DynamicIcon from '../components/ui/DynamicIcon';
import { CtaBand, IconCard, RichText, SectionIntro } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import { supabase, ORG_ID } from '../lib/supabase';
import { soft } from '../lib/site';
import { useSite } from '../lib/SiteProvider';
import type { CoreValue } from '../lib/types';

const AboutPage = () => {
  const { section, about: info, settings } = useSite();
  const [values, setValues] = useState<CoreValue[] | null>(null);
  const [founderImageOk, setFounderImageOk] = useState(true);

  const intro = section('about', 'intro');
  const story = section('about', 'story');
  const valuesIntro = section('about', 'values_intro');

  useEffect(() => {
    // org_core_values (098); before it exists, the names in org_about.core_values.
    soft(
      supabase
        .from('org_core_values')
        .select('*')
        .eq('org_id', ORG_ID)
        .eq('is_visible', true)
        .order('sort_order'),
    ).then((rows) => {
      if (rows) setValues(rows as CoreValue[]);
      else
        setValues(
          (info?.core_values ?? []).map((title, i) => ({ id: String(i), title, description: null, icon: null })),
        );
    });
  }, [info]);

  const hasStory = !!(story && (info?.story || info?.founder_name || story.body));

  return (
    <div>
      <SEOHead page="about" />

      <PageHeader page="about" />
      
      {/* Intro / Mission Section */}
      {(info || intro) && (
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                {info?.title && <h1 className="text-3xl md:text-4xl font-bold mb-6">{info.title}</h1>}
                {info?.description && (
                  <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-10">{info.description}</p>
                )}
                {intro?.heading && <h2 className="text-2xl md:text-3xl font-bold mb-6">{intro.heading}</h2>}
                {info?.mission && <p className="text-xl text-gray-700 dark:text-gray-200 leading-relaxed">{info.mission}</p>}
                {intro?.subheading && <p className="text-lg text-gray-600 dark:text-gray-300 mt-4">{intro.subheading}</p>}
                <RichText html={intro?.body} className="prose dark:prose-invert dark:prose-a:text-brand-protoss prose-lg mx-auto mt-6 text-gray-600 dark:text-gray-300" />
              </div>
              
              {intro && intro.items.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {intro.items.map((item, i) => (
                    <IconCard key={item.id ?? i} item={item} index={i} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
      
      {/* Story Section */}
      {hasStory && story && (
        <section className="relative overflow-hidden py-16 md:py-24 section-alt">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="flex flex-col md:flex-row items-center">
                {info?.founder_image_url && founderImageOk && (
                  <motion.div 
                    className="md:w-1/2 mb-8 md:mb-0 md:pr-12"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                  >
                    <img 
                      src={info.founder_image_url} 
                      alt={`${info.founder_name || 'Founder'} - ${settings.company_name} founder`}
                      className="rounded-xl shadow-lg object-cover w-full aspect-[4/3]"
                      loading="lazy"
                      onError={() => setFounderImageOk(false)}
                    />
                  </motion.div>
                )}
                <motion.div 
                  className={info?.founder_image_url && founderImageOk ? 'md:w-1/2' : 'max-w-3xl mx-auto'}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  {story.heading && <h2 className="text-3xl md:text-4xl font-bold mb-6">{story.heading}</h2>}
                  {info?.founder_name && (
                    <h3 className="text-2xl font-semibold text-blue-600 dark:text-brand-protoss mb-4">Founded by {info.founder_name}</h3>
                  )}
                  <div className="text-lg text-gray-600 dark:text-gray-300 space-y-4">
                    {info?.story && <p className="whitespace-pre-line">{info.story}</p>}
                    <RichText html={story.body} className="prose dark:prose-invert dark:prose-a:text-brand-protoss prose-lg max-w-none text-gray-600 dark:text-gray-300" />
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Values Section */}
      {valuesIntro && values && values.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <SectionIntro section={valuesIntro} />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {values.map((value, index) => (
                  <motion.div 
                    key={value.id} 
                    className="bg-white glass card-hover p-8 rounded-lg shadow-md hover:shadow-lg"
                    whileHover={{ y: -6 }}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <div className="flex items-start">
                      <DynamicIcon name={value.icon} fallback="CheckCircle" className="h-6 w-6 text-green-500 mt-1 mr-4 flex-shrink-0" />
                      <div>
                        <h3 className="text-xl font-bold mb-3">{value.title}</h3>
                        {value.description && <p className="text-gray-600 dark:text-gray-300">{value.description}</p>}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
      
      <CtaBand section={section('about', 'cta')} />
    </div>
  );
};

export default AboutPage;
