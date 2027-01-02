import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ExternalLink, Package, Tag, ArrowUpRight } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { CtaBand } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import { supabase, ORG_ID } from '../lib/supabase';
import { soft } from '../lib/site';
import { useSite } from '../lib/SiteProvider';
import { formatMoney, safeUrl } from '../lib/utils';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { Product } from '../lib/types';

type ProductRow = Product & { org_services: { name: string } | null };

const ProductsPage = () => {
  const { section } = useSite();
  const intro = section('products', 'intro');
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    soft(
      supabase
        .from('org_products')
        .select('*, org_services (name)')
        .eq('org_id', ORG_ID)
        .eq('is_visible', true)
        .order('sort_order'),
    ).then((rows) => {
      if (rows) setProducts(rows as ProductRow[]);
      else setError('Failed to load products');
      setIsLoading(false);
    });
  }, []);

  return (
    <div>
      <SEOHead page="products" />

      <PageHeader page="products" />

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {intro && (
              <div className="text-center mb-16">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  viewport={{ once: true }}
                >
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 text-blue-600 dark:text-brand-protoss text-sm font-medium mb-4">
                    <Package className="h-4 w-4 mr-2" />
                    Product Catalog
                  </span>
                  {intro.heading && <h2 className="text-3xl md:text-4xl font-bold mb-6">{intro.heading}</h2>}
                  {intro.subheading && <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">{intro.subheading}</p>}
                </motion.div>
              </div>
            )}

            {isLoading ? (
              <LoadingSpinner />
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-4 rounded-lg">
                {error}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map((product, index) => {
                  const site = safeUrl(product.site_url);
                  return (
                    <motion.div
                      key={product.id}
                      className="group relative bg-white glass rounded-2xl shadow-lg overflow-hidden hover:shadow-xl card-hover flex flex-col"
                      whileHover={{ y: -6 }}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                    >
                      {/* Availability (batools 099): nothing for live products */}
                      {product.status === 'beta' || product.status === 'coming_soon' ? (
                        <span className={`absolute top-3 left-3 z-10 text-xs font-semibold px-3 py-1 rounded-full shadow ${
                          product.status === 'beta' ? 'bg-amber-400 text-amber-950' : 'bg-gray-900/80 dark:bg-night-950/80 dark:ring-1 dark:ring-white/20 text-white'
                        }`}>
                          {product.status === 'beta' ? 'Beta' : 'Coming soon'}
                        </span>
                      ) : null}

                      {/* Product Image */}
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full aspect-video object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full aspect-video bg-gradient-to-br from-blue-50 dark:from-night-800 to-indigo-100 dark:to-night-700 flex items-center justify-center">
                          <Package className="h-16 w-16 text-blue-600 dark:text-brand-protoss" />
                        </div>
                      )}

                      {/* Product Content */}
                      <div className="p-6 flex flex-col flex-grow">
                        <div className="flex items-center justify-between mb-4">
                          {product.org_services?.name ? (
                            <span className="text-sm font-medium text-blue-600 dark:text-brand-protoss bg-blue-50 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 px-3 py-1 rounded-full">
                              {product.org_services.name}
                            </span>
                          ) : (
                            <span />
                          )}
                          {product.is_free ? (
                            <span className="text-green-600 dark:text-green-400 font-medium">Free</span>
                          ) : product.price != null ? (
                            <span className="text-gray-900 dark:text-white font-bold">
                              {formatMoney(Number(product.price), product.currency)}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-500 dark:text-gray-400">Contact for pricing</span>
                          )}
                        </div>

                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {product.name}
                        </h3>

                        {product.description && (
                          <p className="text-gray-600 dark:text-gray-300 mb-6 line-clamp-3">{product.description}</p>
                        )}

                        <div className="flex items-center justify-between mt-auto gap-4">
                          {site ? (
                            <a
                              href={site}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-brand-protoss"
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Visit site
                            </a>
                          ) : product.org_services?.name ? (
                            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                              <Tag className="h-4 w-4 mr-2" />
                              <span>{product.org_services.name}</span>
                            </div>
                          ) : (
                            <span />
                          )}
                          <Link 
                            to={`/contact?product=${encodeURIComponent(product.name)}`}
                            className="inline-flex items-center text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                          >
                            {product.status === 'coming_soon' ? 'Join the waitlist' : 'Learn More'}
                            <ArrowUpRight className="h-4 w-4 ml-1" />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 bg-white glass rounded-lg shadow-md">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Products Available</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-8">
                  We're currently updating our product catalog. Check back soon for our latest offerings!
                </p>
                <Link 
                  to="/contact"
                  className="btn-shimmer inline-flex items-center px-6 py-3 bg-brand-gradient-deep text-white rounded-lg shadow-md shadow-brand-protoss/20 hover:shadow-glow-sm hover:-translate-y-0.5 motion-reduce:transform-none transition-all duration-300"
                >
                  Contact Sales Team
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBand section={section('products', 'cta')} />
    </div>
  );
};

export default ProductsPage;
