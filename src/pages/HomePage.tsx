import { useState, useEffect, Fragment } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button';
import DynamicIcon from '../components/ui/DynamicIcon';
import { FaqAccordion, Reveal, RichText, SmartLink } from '../components/ui/Cms';
import Particles from '../components/effects/Particles';
import Aurora from '../components/effects/Aurora';
import SEOHead from '../components/seo/SEOHead';
import StructuredData from '../components/seo/StructuredData';
import { supabase, ORG_ID } from '../lib/supabase';
import { soft, serviceAnchor } from '../lib/site';
import { useSite } from '../lib/SiteProvider';
import type { Client, Faq, Testimonial } from '../lib/types';

type TestimonialRow = Testimonial & { org_clients: Client | null };

const Stars = ({ rating }: { rating: number }) => (
  <div className="flex mb-2" aria-label={`${rating} out of 5`}>
    {Array(5).fill(0).map((_, i) => (
      <svg 
        key={i} 
        className={`h-5 w-5 ${i < rating ? 'text-yellow-500' : 'text-gray-400'}`} 
        fill="currentColor" 
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

const HomePage = () => {
  const { section, header, services: allServices, settings } = useSite();
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const heroBg = header('home').image_url;
  const hero = section('home', 'hero');
  const servicesIntro = section('home', 'services_intro');
  const about = section('home', 'about');
  const testimonialsIntro = section('home', 'testimonials_intro');
  const faqIntro = section('home', 'faq_intro');
  const cta = section('home', 'cta');
  const services = allServices.slice(0, 4);

  useEffect(() => {
    const fetchData = async () => {
      const [t, f] = await Promise.all([
        soft(
          supabase
            .from('org_testimonials')
            .select('*, org_clients (*)')
            .eq('org_id', ORG_ID)
            .eq('is_visible', true)
            .order('sort_order')
            .limit(6),
        ),
        soft(
          supabase
            .from('org_faqs')
            .select('id, question, answer')
            .eq('org_id', ORG_ID)
            .eq('is_visible', true)
            .order('sort_order')
            .limit(5),
        ),
      ]);
      setTestimonials((t as TestimonialRow[] | null) ?? []);
      setFaqs((f as Faq[] | null) ?? []);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const heroLines = (hero?.heading ?? '').split('\n').filter(Boolean);

  return (
    <div>
      <SEOHead page="home" />

      {services.length > 0 && (
        <StructuredData
          type="services"
          data={{ name: settings.company_name, description: settings.seo_description, services: allServices }}
        />
      )}
      {faqIntro && faqs.length > 0 && <StructuredData type="faq" data={{ faqs }} />}

      {/* Hero Section */}
      {hero && (
        <section className="relative overflow-hidden bg-gradient-to-br from-brand-pico via-brand-mazarine to-indigo-900 dark:from-night-950 dark:via-night-900 dark:to-brand-pico text-white pt-32 pb-16 md:pb-24 mt-[-60px]">
          {heroBg && (
            <div
              className="absolute inset-0 bg-cover bg-center opacity-20 dark:opacity-10"
              style={{ backgroundImage: `url(${JSON.stringify(heroBg)})` }}
            ></div>
          )}
          <Aurora />
          <Particles forceDark />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-black/20 dark:to-night-950/60" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 divider-gradient" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className={`${hero.image_url ? 'md:w-1/2' : 'md:w-2/3'} mb-8 md:mb-0`}>
                {heroLines.length > 0 && (
                  <motion.h1 
                    className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    {heroLines.length === 1
                      ? heroLines[0]
                      : heroLines.map((line, i) => (
                          <Fragment key={i}>
                            {i === heroLines.length - 1 ? (
                              <span className="bg-brand-gradient bg-[length:200%_auto] animate-gradient-x bg-clip-text text-transparent">{line}</span>
                            ) : (
                              <>
                                {line}
                                <br />
                              </>
                            )}
                          </Fragment>
                        ))}
                  </motion.h1>
                )}
                {hero.subheading && (
                  <motion.p 
                    className="text-xl text-gray-300 mb-8 max-w-lg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                  >
                    {hero.subheading}
                  </motion.p>
                )}
                <RichText html={hero.body} className="prose prose-invert mb-8 max-w-lg" />
                <motion.div 
                  className="flex flex-wrap gap-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                >
                  {hero.cta_label && (
                    <SmartLink to={hero.cta_link} className="group relative inline-block rounded-md">
                      {/* Soft animated halo behind the primary CTA. */}
                      <span aria-hidden="true" className="absolute -inset-1 rounded-lg bg-brand-gradient bg-[length:200%_auto] animate-gradient-x opacity-50 blur-md transition-opacity duration-300 group-hover:opacity-80" />
                      <Button size="lg" className="relative">
                        {hero.cta_label}
                        <ChevronRight className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                      </Button>
                    </SmartLink>
                  )}
                  {hero.cta2_label && (
                    <SmartLink to={hero.cta2_link}>
                      <Button variant="outline" size="lg" className="text-white border-white/70 hover:bg-white/10 hover:border-white backdrop-blur-sm dark:!text-white dark:!border-white/40 dark:hover:!border-brand-protoss dark:hover:!bg-white/10">
                        {hero.cta2_label}
                      </Button>
                    </SmartLink>
                  )}
                </motion.div>
              </div>
              {hero.image_url && (
                <div className="md:w-1/2 relative animate-float">
                  <div aria-hidden="true" className="absolute -inset-4 rounded-3xl bg-brand-gradient opacity-30 blur-2xl" />
                  <motion.img 
                    src={hero.image_url} 
                    alt={heroLines.join(' ') || settings.company_name} 
                    className="relative rounded-xl shadow-2xl w-full ring-1 ring-white/15"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    loading="eager"
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Services Section */}
      {servicesIntro && services.length > 0 && (
        <section className="relative overflow-hidden py-16 md:py-24 section-alt">
          <Aurora intensity="subtle" />
          <Particles density={0.5} maxParticles={60} />
          <div className="container mx-auto px-4 relative">
            <Reveal className="text-center mb-16">
              {servicesIntro.heading && <h2 className="text-3xl md:text-4xl font-bold mb-4">{servicesIntro.heading}</h2>}
              <div aria-hidden="true" className="mx-auto mb-5 h-1 w-16 rounded-full bg-brand-gradient" />
              {servicesIntro.subheading && (
                <p className="text-lg text-gray-600 dark:text-gray-300 max-w-xl mx-auto">{servicesIntro.subheading}</p>
              )}
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {services.map((service, index) => (
                <motion.div 
                  key={service.id} 
                  className="group bg-white glass p-8 rounded-xl shadow-md hover:shadow-lg card-hover"
                  whileHover={{ y: -5 }}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 ring-1 ring-blue-100 dark:bg-brand-protoss/10 dark:ring-brand-protoss/25 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                    <DynamicIcon name={service.lucide_icon} fallback="Code" className="h-8 w-8 text-blue-600 dark:text-brand-protoss" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{service.name}</h3>
                  {service.description && <p className="text-gray-600 dark:text-gray-300 mb-4">{service.description}</p>}
                  <Link to={`/services#${serviceAnchor(service)}`} className="inline-flex items-center text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300">
                    <span className="link-underline">Learn more</span> <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </motion.div>
              ))}
            </div>

            {servicesIntro.cta_label && (
              <div className="text-center mt-12">
                <SmartLink to={servicesIntro.cta_link}>
                  <Button variant="secondary" size="lg">
                    {servicesIntro.cta_label}
                  </Button>
                </SmartLink>
              </div>
            )}
          </div>
        </section>
      )}

      {/* About Section */}
      {about && (
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center">
              {about.image_url && (
                <motion.div 
                  className="md:w-1/2 mb-8 md:mb-0 md:pr-12"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <img 
                    src={about.image_url} 
                    alt={about.heading || settings.company_name} 
                    className="rounded-xl shadow-lg dark:shadow-glow w-full ring-1 ring-black/5 dark:ring-white/10 transition-transform duration-500 hover:scale-[1.02] motion-reduce:transform-none"
                    loading="lazy"
                  />
                </motion.div>
              )}
              <motion.div 
                className={about.image_url ? 'md:w-1/2' : 'max-w-3xl mx-auto'}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                {about.heading && <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gradient">{about.heading}</h2>}
                <RichText html={about.body} className="prose dark:prose-invert dark:prose-a:text-brand-protoss prose-lg text-gray-600 dark:text-gray-300 mb-6 max-w-none" />
                {about.items.length > 0 && (
                  <div className="mb-8">
                    {about.subheading && <h3 className="text-xl font-semibold mb-4">{about.subheading}</h3>}
                    <ul className="space-y-3">
                      {about.items.map((item, i) => (
                        <li key={item.id ?? i} className="flex items-start">
                          <DynamicIcon name={item.icon} fallback="CheckCircle" className="h-6 w-6 text-green-500 dark:text-brand-green mt-0.5 mr-3 flex-shrink-0" />
                          <span className="text-gray-700 dark:text-gray-200">
                            <strong>{item.title}</strong>
                            {item.description && ` - ${item.description}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {about.cta_label && (
                  <SmartLink to={about.cta_link}>
                    <Button>
                      {about.cta_label}
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </Button>
                  </SmartLink>
                )}
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials Section (only real, visible testimonials) */}
      {testimonialsIntro && (isLoading || testimonials.length > 0) && (
        <section className="relative overflow-hidden py-16 md:py-24 bg-gradient-to-br from-brand-pico via-brand-mazarine to-indigo-900 dark:from-night-950 dark:via-night-850 dark:to-brand-pico text-white">
          <Aurora />
          <div className="container mx-auto px-4 relative">
            <Reveal className="text-center mb-16">
              {testimonialsIntro.heading && (
                <h2 className="text-3xl md:text-4xl font-bold mb-4">{testimonialsIntro.heading}</h2>
              )}
              {testimonialsIntro.subheading && (
                <p className="text-lg text-blue-200 max-w-xl mx-auto">{testimonialsIntro.subheading}</p>
              )}
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading
                ? Array(3).fill(0).map((_, i) => (
                    <div key={i} className="bg-white/10 backdrop-blur-sm p-8 rounded-lg animate-pulse">
                      <div className="h-4 bg-white/30 rounded mb-2 w-1/4"></div>
                      <div className="h-6 bg-white/30 rounded mb-4 w-3/4"></div>
                      <div className="h-4 bg-white/30 rounded mb-2"></div>
                      <div className="h-4 bg-white/30 rounded mb-2"></div>
                      <div className="h-4 bg-white/30 rounded w-2/3"></div>
                    </div>
                  ))
                : testimonials.map((testimonial, index) => {
                    const client = testimonial.org_clients;
                    const author = testimonial.author_name;
                    const role = [testimonial.author_role, author ? client?.organization : null].filter(Boolean).join(', ');
                    return (
                      <motion.div 
                        key={testimonial.id} 
                        className="bg-white/10 dark:bg-night-800/50 backdrop-blur-md border border-white/10 shadow-glass p-8 rounded-xl flex flex-col transition-[box-shadow,border-color] duration-300 hover:shadow-glow hover:border-brand-protoss/30"
                        whileHover={{ y: -6 }}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        viewport={{ once: true }}
                      >
                        <Stars rating={testimonial.rating} />
                        {!author && client && <h3 className="text-xl font-bold mb-4">{client.organization}</h3>}
                        <p className="text-blue-100 mb-6 flex-grow">"{testimonial.content}"</p>
                        {author && (
                          <div className="flex items-center gap-3">
                            {testimonial.author_photo_url ? (
                              <img src={testimonial.author_photo_url} alt={author} className="h-12 w-12 rounded-full object-cover" loading="lazy" />
                            ) : client?.logo_url ? (
                              <img src={client.logo_url} alt={client.organization} className="h-12 w-12 rounded-full object-contain bg-white p-1" loading="lazy" />
                            ) : null}
                            <div>
                              <p className="font-bold">{author}</p>
                              {role && <p className="text-sm text-blue-200">{role}</p>}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {faqIntro && faqs.length > 0 && (
        <section className="relative overflow-hidden py-16 md:py-24 section-alt">
          <Aurora intensity="subtle" />
          <div className="container mx-auto px-4 relative">
            <div className="max-w-3xl mx-auto">
              <Reveal className="text-center mb-12">
                {faqIntro.heading && <h2 className="text-3xl md:text-4xl font-bold mb-4">{faqIntro.heading}</h2>}
                <div aria-hidden="true" className="mx-auto mb-5 h-1 w-16 rounded-full bg-brand-gradient" />
                {faqIntro.subheading && <p className="text-lg text-gray-600 dark:text-gray-300">{faqIntro.subheading}</p>}
              </Reveal>
              <FaqAccordion faqs={faqs} />
              {faqIntro.cta_label && (
                <div className="text-center mt-10">
                  <SmartLink to={faqIntro.cta_link} className="inline-flex items-center text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300 font-medium">
                    {faqIntro.cta_label} <ArrowRight className="ml-2 h-4 w-4" />
                  </SmartLink>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      {cta && (
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <Reveal className="relative overflow-hidden bg-brand-gradient-deep bg-[length:200%_200%] animate-gradient-x rounded-2xl p-10 md:p-16 text-white text-center shadow-xl dark:shadow-glow">
              <div aria-hidden="true" className="aurora-blob animate-aurora -top-20 -left-10 h-64 w-64 bg-white/20" />
              <div aria-hidden="true" className="aurora-blob animate-aurora-slow -bottom-24 -right-10 h-72 w-72 bg-brand-periwinkle/40" />
              <div className="relative">
              {cta.heading && <h2 className="text-3xl md:text-4xl font-bold mb-6">{cta.heading}</h2>}
              {cta.subheading && <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">{cta.subheading}</p>}
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                {cta.cta_label && (
                  <SmartLink to={cta.cta_link}>
                    <Button 
                      variant="outline"
                      size="lg" 
                      className="bg-white !text-blue-700 hover:!bg-white/90 hover:shadow-xl !border-white"
                    >
                      {cta.cta_label}
                    </Button>
                  </SmartLink>
                )}
                {cta.cta2_label && (
                  <SmartLink to={cta.cta2_link}>
                    <Button 
                      size="lg" 
                      variant="outline"
                      className="border-white text-white hover:bg-white/10 dark:!text-white dark:!border-white dark:hover:!bg-white/10"
                    >
                      {cta.cta2_label}
                    </Button>
                  </SmartLink>
                )}
              </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
