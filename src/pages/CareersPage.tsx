import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';
import JobTags from '../components/ui/JobTags';
import PageHeader from '../components/ui/PageHeader';
import { IconCard, Reveal, SectionIntro, SmartLink } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import Button from '../components/ui/Button';
import { supabase, ORG_ID } from '../lib/supabase';
import { soft } from '../lib/site';
import { useSite } from '../lib/SiteProvider';
import { jobPath } from '../lib/jobs';
import { stripHtml, todayIso } from '../lib/utils';
import dayjs from 'dayjs';
import type { Job } from '../lib/types';

const CareersPage = () => {
  const { section } = useSite();
  const whyJoin = section('careers', 'why_join');
  const cta = section('careers', 'cta');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Open jobs: no deadline ("open until filled") or a deadline today or later.
    soft(
      supabase
        .from('org_jobs')
        .select('*')
        .eq('org_id', ORG_ID)
        .eq('is_visible', true)
        .or(`recruitment_expire_date.is.null,recruitment_expire_date.gte.${todayIso()}`)
        .order('created_at', { ascending: false }),
    ).then((rows) => {
      if (rows) setJobs(rows as Job[]);
      else setError('Failed to load job listings');
      setIsLoading(false);
    });
  }, []);

  return (
    <div>
      <SEOHead page="careers" />

      <PageHeader page="careers" />
      
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <SectionIntro section={section('careers', 'intro')} />
            
            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white glass p-8 rounded-lg shadow-md animate-pulse">
                    <div className="h-8 bg-gray-200 dark:bg-night-700 rounded w-3/4 mb-4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-night-700 rounded mb-6 w-1/2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-night-700 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-night-700 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-night-700 rounded mb-6 w-3/4"></div>
                    <div className="h-10 bg-gray-200 dark:bg-night-700 rounded w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-4 rounded-lg">
                {error}
              </div>
            ) : jobs.length > 0 ? (
              <div className="space-y-6">
                {jobs.map((job, idx) => {
                  const summary = stripHtml(job.description, 300);
                  return (
                    <Reveal key={job.id} delay={Math.min(idx, 4) * 0.08}>
                    <div className="bg-white glass p-8 rounded-xl shadow-md hover:shadow-lg card-hover">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                          <Link to={jobPath(job)} className="hover:text-blue-600 dark:hover:text-brand-protoss transition-colors">{job.title}</Link>
                        </h3>
                        
                        <div className="flex items-center text-gray-600 dark:text-gray-300 mt-2 md:mt-0">
                          <Calendar className="h-5 w-5 mr-2" />
                          <span>
                            Deadline: {job.recruitment_expire_date 
                              ? dayjs(job.recruitment_expire_date).format('MMM D, YYYY') 
                              : 'Open until filled'}
                          </span>
                        </div>
                      </div>
                      
                      {summary && <p className="text-gray-600 dark:text-gray-300 mb-6 line-clamp-3">{summary}</p>}
                      
                      <div className="flex flex-wrap gap-4 mb-8">
                        <JobTags job={job} />
                      </div>
                      
                      <div className="flex gap-4">
                        <Link to={jobPath(job)}>
                          <Button variant="secondary">
                            View Details
                          </Button>
                        </Link>
                        <Link to={`${jobPath(job)}/apply`}>
                          <Button>
                            Apply Now
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                    </Reveal>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 glass rounded-lg">
                <h3 className="text-xl font-semibold mb-2">No Open Positions</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  We don't have any open positions at the moment, but we're always looking for talent.
                </p>
                <Link to="/contact">
                  <Button>
                    Contact Us
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
      
      {/* Why Join Section */}
      {whyJoin && whyJoin.items.length > 0 && (
        <section className="relative overflow-hidden py-16 md:py-24 section-alt">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <SectionIntro section={whyJoin} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {whyJoin.items.map((item, i) => (
                  <IconCard key={item.id ?? i} item={item} index={i} align="left" />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* CTA Section */}
      {cta && (
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <Reveal className="relative overflow-hidden max-w-4xl mx-auto bg-brand-gradient-deep bg-[length:200%_200%] animate-gradient-x rounded-2xl p-10 md:p-16 text-white text-center shadow-xl dark:shadow-glow">
              <div aria-hidden="true" className="aurora-blob animate-aurora -top-20 -left-10 h-64 w-64 bg-white/20" />
              <div aria-hidden="true" className="aurora-blob animate-aurora-slow -bottom-24 -right-10 h-72 w-72 bg-brand-periwinkle/40" />
              <div className="relative">
              {cta.heading && <h2 className="text-3xl md:text-4xl font-bold mb-6">{cta.heading}</h2>}
              {cta.subheading && <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">{cta.subheading}</p>}
              <div className="flex flex-wrap justify-center gap-4">
                {cta.cta_label && (
                  <SmartLink to={cta.cta_link}>
                    <Button size="lg" className="!bg-none !bg-white !text-blue-700 hover:!bg-white/90 hover:shadow-xl">
                      {cta.cta_label}
                    </Button>
                  </SmartLink>
                )}
                {cta.cta2_label && (
                  <SmartLink to={cta.cta2_link}>
                    <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 dark:!text-white dark:!border-white dark:hover:!bg-white/10">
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

export default CareersPage;
