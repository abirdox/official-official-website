import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Code, Cloud, Film, BrainCircuit } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { CtaBand, SectionIntro } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import { supabase, ORG_ID } from '../lib/supabase';
import { soft } from '../lib/site';
import { useSite } from '../lib/SiteProvider';
import { safeUrl } from '../lib/utils';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { Project } from '../lib/types';

// Only used for projects without an image.
const getProjectIcon = (technologies: string[] | null) => {
  const tech = (technologies ?? []).join(' ').toLowerCase();
  if (tech.includes('cloud') || tech.includes('aws') || tech.includes('azure')) {
    return <Cloud className="h-8 w-8 text-blue-600 dark:text-brand-protoss" />;
  } else if (tech.includes('ai') || tech.includes('ml') || tech.includes('tensorflow')) {
    return <BrainCircuit className="h-8 w-8 text-blue-600 dark:text-brand-protoss" />;
  } else if (tech.includes('video') || tech.includes('media') || tech.includes('animation')) {
    return <Film className="h-8 w-8 text-blue-600 dark:text-brand-protoss" />;
  }
  return <Code className="h-8 w-8 text-blue-600 dark:text-brand-protoss" />;
};

const PortfolioPage = () => {
  const { section } = useSite();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    soft(
      supabase
        .from('org_projects')
        .select('*')
        .eq('org_id', ORG_ID)
        .eq('is_visible', true)
        .order('sort_order'),
    ).then((rows) => {
      if (rows) setProjects(rows as Project[]);
      else setError('Failed to load projects');
      setIsLoading(false);
    });
  }, []);

  return (
    <div>
      <SEOHead page="portfolio" />

      <PageHeader page="portfolio" />

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <SectionIntro section={section('portfolio', 'intro')} />

            {isLoading ? (
              <LoadingSpinner />
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-4 rounded-lg">
                {error}
              </div>
            ) : projects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {projects.map((project, index) => {
                  const link = safeUrl(project.link);
                  return (
                    <motion.div
                      key={project.id}
                      className="bg-white glass rounded-lg shadow-md hover:shadow-lg card-hover overflow-hidden"
                      whileHover={{ y: -6 }}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                    >
                      {project.image_url && (
                        <img
                          src={project.image_url}
                          alt={project.title}
                          className="w-full aspect-video object-cover"
                          loading="lazy"
                        />
                      )}
                      <div className="p-8">
                        <div className="flex items-start justify-between mb-4 gap-4">
                          {project.image_url ? (
                            <h3 className="text-xl font-bold">{project.title}</h3>
                          ) : (
                            <div className="bg-blue-100 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 p-3 rounded-lg">{getProjectIcon(project.technology_used)}</div>
                          )}
                          {link && (
                            <a 
                              href={link} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300 flex-shrink-0"
                              aria-label={`Open ${project.title}`}
                            >
                              <ExternalLink className="h-6 w-6" />
                            </a>
                          )}
                        </div>

                        {!project.image_url && <h3 className="text-xl font-bold mb-4">{project.title}</h3>}
                        {project.description && <p className="text-gray-600 dark:text-gray-300 mb-6">{project.description}</p>}

                        {project.technology_used && project.technology_used.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {project.technology_used.map((tech, i) => (
                              <span 
                                key={i}
                                className="px-3 py-1 bg-gray-100 dark:bg-night-700 text-gray-700 dark:text-gray-200 rounded-full text-sm"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold mb-2">Portfolio Coming Soon</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  We're currently updating our portfolio. Check back soon to see our latest work!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBand section={section('portfolio', 'cta')} />
    </div>
  );
};

export default PortfolioPage;
