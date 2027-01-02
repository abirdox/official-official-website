import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, ArrowLeft, Clock, Send } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import JobTags from '../components/ui/JobTags';
import { Reveal, RichText } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import StructuredData from '../components/seo/StructuredData';
import Button from '../components/ui/Button';
import { useCrumbs } from '../lib/crumbs';
import { useSite } from '../lib/SiteProvider';
import { findJob, jobPath } from '../lib/jobs';
import { SITE_URL } from '../lib/defaults';
import { stripHtml } from '../lib/utils';
import dayjs from 'dayjs';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { Job } from '../lib/types';

const JobDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { settings } = useSite();
  const setLabel = useCrumbs((s) => s.setLabel);
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (!slug) return;
    let alive = true;
    setIsLoading(true);
    findJob(slug).then((res) => {
      if (!alive) return;
      if (res.status === 'redirect') {
        navigate(jobPath(res.job), { replace: true });
        return;
      }
      if (res.status === 'ok') {
        setJob(res.job);
        setError(null);
        setLabel(slug, res.job.title);
      } else {
        setJob(null);
        setError(res.status === 'expired' ? 'This job posting has expired' : 'Job not found');
      }
      setIsLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [slug, navigate, setLabel]);
  
  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }
  
  if (error || !job) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-20">
        <SEOHead title={error || 'Job not found'} noIndex />
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">
            {error || 'Job not found'}
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            The job posting you're looking for is either expired or no longer available.
          </p>
          <Link to="/careers">
            <Button icon={<ArrowLeft size={18} />}>
              Back to Careers
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const url = `${SITE_URL}${jobPath(job)}`;
  
  return (
    <div>
      <SEOHead
        title={`${job.title} | Careers at ${settings.company_name}`}
        description={stripHtml(job.description, 160) || undefined}
        url={url}
      />
      <StructuredData type="jobPosting" data={{ job, url }} />

      <PageHeader page="careers" title={job.title} subtitle="Job Details" />
      
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Reveal className="bg-white glass p-8 md:p-10 rounded-xl shadow-md">
              <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">
                <Link to="/careers" className="inline-flex items-center text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Careers
                </Link>
                
                <div className="flex items-center text-gray-600 dark:text-gray-300">
                  <Calendar className="h-5 w-5 mr-2" />
                  <span>
                    Application Deadline: {job.recruitment_expire_date 
                      ? dayjs(job.recruitment_expire_date).format('MMMM D, YYYY') 
                      : 'Open until filled'}
                  </span>
                </div>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-6">{job.title}</h1>
              
              <div className="flex flex-wrap gap-4 mb-8">
                <JobTags job={job} large />
                <div className="flex items-center px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full">
                  <Clock className="h-5 w-5 mr-2" />
                  <span>Posted {dayjs(job.created_at).format('MMM D, YYYY')}</span>
                </div>
              </div>
              
              {job.description && (
                <div className="mb-12">
                  <h2 className="text-2xl font-bold mb-4">Job Description</h2>
                  <RichText
                    // Plain-text descriptions keep their line breaks.
                    html={/<[a-z][\s\S]*>/i.test(job.description) ? job.description : job.description.replace(/\n/g, '<br />')}
                    className="prose dark:prose-invert dark:prose-a:text-brand-protoss max-w-none text-gray-700 dark:text-gray-200"
                  />
                </div>
              )}
              
              <div className="text-center">
                <Link to={`${jobPath(job)}/apply`}>
                  <Button size="lg" icon={<Send size={18} />}>
                    Apply for this Position
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default JobDetailPage;
