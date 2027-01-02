import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { PAGE_LABELS, SITE_URL } from '../../lib/defaults';
import { useCrumbs } from '../../lib/crumbs';

const NAMES: Record<string, string> = { ...PAGE_LABELS, about: 'About Us', apply: 'Apply' };

const Breadcrumbs = () => {
  const location = useLocation();
  const labels = useCrumbs((s) => s.labels);
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length === 0) return null;

  const crumbs = pathnames.map((segment, index) => {
    const decoded = decodeURIComponent(segment);
    return {
      to: `/${pathnames.slice(0, index + 1).join('/')}`,
      // Detail pages register their title; until then show the readable slug.
      name:
        labels[decoded] ||
        NAMES[decoded] ||
        decoded.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()),
    };
  });

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      ...crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 2, name: c.name, item: `${SITE_URL}${c.to}` })),
    ],
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      
      <nav aria-label="Breadcrumb" className="fixed bg-gray-50/90 dark:bg-night-950/80 backdrop-blur-md border-b border-gray-200/60 dark:border-white/10 py-3 top-[60px] z-30 left-0 right-0">
        <div className="container mx-auto px-4">
          <ol className="flex items-center space-x-2 text-sm overflow-hidden">
            <li>
              <Link 
                to="/" 
                className="flex items-center text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-brand-protoss transition-colors"
                aria-label="Go to homepage"
              >
                <Home className="h-4 w-4 mr-1" />
                Home
              </Link>
            </li>
            
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              return (
                <li key={crumb.to} className="flex items-center min-w-0">
                  <ChevronRight className="h-4 w-4 text-gray-400 dark:text-gray-500 mx-2 flex-shrink-0" />
                  {isLast ? (
                    <span className="text-gray-900 dark:text-white font-medium truncate" aria-current="page">
                      {crumb.name}
                    </span>
                  ) : (
                    <Link 
                      to={crumb.to} 
                      className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-brand-protoss transition-colors truncate"
                    >
                      {crumb.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
    </>
  );
};

export default Breadcrumbs;
