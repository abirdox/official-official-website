import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import DynamicIcon from '../components/ui/DynamicIcon';
import { CtaBand, RichText, SectionIntro, SmartLink } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import StructuredData from '../components/seo/StructuredData';
import Button from '../components/ui/Button';
import { serviceAnchor } from '../lib/site';
import { useSite } from '../lib/SiteProvider';

const ServicesPage = () => {
  const { section, header, services } = useSite();
  const { hash } = useLocation();
  const intro = section('services', 'intro');

  // Jump to /services#<slug> once the sections exist.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }, [hash, services]);

  return (
    <div>
      <SEOHead page="services" />

      {services.length > 0 && (
        <StructuredData
          type="services"
          data={{ name: header('services').heading || 'Services', description: intro?.subheading, services }}
        />
      )}

      <PageHeader page="services" />

      {/* Services Overview */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <SectionIntro section={intro} as="h1" className="max-w-4xl mx-auto text-center mb-16" />

          {services.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mx-auto max-w-5xl">
              {services.map((service, index) => (
                <motion.div
                  key={service.id}
                  className="bg-white glass p-8 rounded-lg shadow-md hover:shadow-lg card-hover"
                  whileHover={{ y: -6 }}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <DynamicIcon name={service.lucide_icon} fallback="Code" className="h-16 w-16 text-blue-600 dark:text-brand-protoss mb-4" />
                  <h2 className="text-2xl font-bold mb-4">
                    <Link to={`#${serviceAnchor(service)}`} className="hover:text-blue-600 dark:hover:text-brand-protoss transition-colors">
                      {service.name}
                    </Link>
                  </h2>
                  {service.description && <p className="text-gray-600 dark:text-gray-300 mb-4">{service.description}</p>}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h3 className="text-xl font-semibold mb-2">Services Coming Soon</h3>
              <p className="text-gray-600 dark:text-gray-300">We're updating our service catalog. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* Detailed Service Sections */}
      {services.map((service, index) => {
        const features = (service.features ?? []).filter(Boolean);
        return (
          <section
            key={service.id}
            id={serviceAnchor(service)}
            className={`py-16 md:py-24 scroll-mt-28 ${index % 2 === 1 ? 'bg-gray-50 dark:bg-night-950' : ''}`}
          >
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <div className={`flex flex-col ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} items-center`}>
                  <motion.div
                    className="md:w-1/2 mb-8 md:mb-0 md:px-8"
                    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                  >
                    {service.image_url ? (
                      <img
                        src={service.image_url}
                        alt={service.name}
                        className="rounded-xl shadow-lg dark:shadow-glow dark:ring-1 dark:ring-white/10 w-full transition-transform duration-500 hover:scale-[1.02] motion-reduce:transform-none"
                        loading="lazy"
                      />
                    ) : (
                      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 dark:from-night-800 to-indigo-100 dark:to-night-700 dark:ring-1 dark:ring-white/10 dark:shadow-glow aspect-[4/3] flex items-center justify-center">
                        <div aria-hidden="true" className="aurora-blob animate-aurora h-48 w-48 bg-brand-protoss/20 dark:bg-brand-protoss/30" />
                        <DynamicIcon name={service.lucide_icon} fallback="Code" className="relative h-24 w-24 text-blue-600 dark:text-brand-protoss animate-float" />
                      </div>
                    )}
                  </motion.div>
                  <motion.div
                    className="md:w-1/2"
                    initial={{ opacity: 0, x: index % 2 === 0 ? 20 : -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                  >
                    <h2 className="text-3xl font-bold mb-6">{service.name}</h2>
                    {service.description && <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">{service.description}</p>}
                    <RichText html={service.long_description} className="prose dark:prose-invert dark:prose-a:text-brand-protoss max-w-none text-gray-600 dark:text-gray-300 mb-6" />

                    {features.length > 0 && (
                      <>
                        <h3 className="text-xl font-semibold mb-4">What We Offer:</h3>
                        <ul className="space-y-3 mb-8">
                          {features.map((feature, i) => (
                            <li key={i} className="flex items-start">
                              <Check className="h-5 w-5 text-green-500 mt-1 mr-3 flex-shrink-0" />
                              <span className="text-gray-700 dark:text-gray-200">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}

                    {intro?.cta_label && (
                      <SmartLink to={intro.cta_link}>
                        <Button>{intro.cta_label}</Button>
                      </SmartLink>
                    )}
                  </motion.div>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <CtaBand section={section('services', 'cta')} />
    </div>
  );
};

export default ServicesPage;
