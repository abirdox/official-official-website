import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Upload, File, X } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import { Reveal } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import { supabase, ORG_ID, APPLICATIONS_BUCKET } from '../lib/supabase';
import { useCrumbs } from '../lib/crumbs';
import { useSite } from '../lib/SiteProvider';
import { findJob, jobPath } from '../lib/jobs';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { Job } from '../lib/types';

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const ALLOWED_EXT = /\.(pdf|docx?)$/i;

/** A storage-safe version of the uploaded file's name. */
const safeFileName = (name: string) => {
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
  const stem = (dot > 0 ? name.slice(0, dot) : name)
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'cv';
  return ext ? `${stem}.${ext}` : stem;
};

interface ApplicationFormData {
  applicant_name: string;
  email: string;
  objective: string;
}

const JobApplicationPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { settings } = useSite();
  const setLabel = useCrumbs((s) => s.setLabel);
  
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  
  const { 
    register, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<ApplicationFormData>();
  
  useEffect(() => {
    if (!slug) return;
    let alive = true;
    findJob(slug).then((res) => {
      if (!alive) return;
      if (res.status === 'redirect') {
        navigate(`${jobPath(res.job)}/apply`, { replace: true });
        return;
      }
      if (res.status === 'ok') {
        setJob(res.job);
        setLabel(slug, res.job.title);
      } else {
        setError(res.status === 'expired' ? 'This job posting has expired' : 'Job not found');
      }
      setIsLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [slug, navigate, setLabel]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    setFileError(null);
    
    if (files && files.length > 0) {
      const file = files[0];
      
      // Validate file type
      if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXT.test(file.name)) {
        setFileError('Please upload a PDF or Word document');
        setCvFile(null);
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setFileError('File size must be less than 5MB');
        setCvFile(null);
        return;
      }
      
      setCvFile(file);
    }
  };
  
  const onSubmit = async (data: ApplicationFormData) => {
    if (!job) return;
    
    if (!cvFile) {
      setFileError('Please upload your CV');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // 1. Upload the CV to the private bucket (visitors can write, not read).
      const filePath = `${ORG_ID}/${Date.now()}-${safeFileName(cvFile.name)}`;
      const contentType = ALLOWED_TYPES.includes(cvFile.type)
        ? cvFile.type
        : /\.pdf$/i.test(cvFile.name)
          ? 'application/pdf'
          : /\.docx$/i.test(cvFile.name)
            ? ALLOWED_TYPES[2]
            : ALLOWED_TYPES[1];
      const { error: uploadError } = await supabase.storage
        .from(APPLICATIONS_BUCKET)
        .upload(filePath, cvFile, { contentType, upsert: false });
      if (uploadError) throw uploadError;

      // 2. Record the application. No .select() afterwards: visitors may add
      //    applications but not read them back.
      const { error: submitError } = await supabase.from('org_job_applications').insert({
        org_id: ORG_ID,
        job_id: job.id,
        applicant_name: data.applicant_name,
        email: data.email,
        objective: data.objective,
        cv_url: `${APPLICATIONS_BUCKET}/${filePath}`,
        is_reviewed: false,
        is_approved: false,
      });
      if (submitError) throw submitError;
      
      setSubmitSuccess(true);
    } catch (err) {
      console.error('Error submitting application:', err);
      setError('There was an error submitting your application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }
  
  if (error && !job) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-20">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">
            {error}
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
  
  if (submitSuccess) {
    return (
      <div>
        <PageHeader page="careers" title="Application Submitted" subtitle="Thank you for applying" />
        
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <Reveal className="bg-white glass p-8 md:p-10 rounded-xl shadow-md">
                <div className="w-20 h-20 mx-auto bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6">
                  <svg className="h-10 w-10 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-4">Application Submitted Successfully!</h2>
                <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
                  Thank you for applying for the {job?.title} position at {settings.company_name}. We will review your application and get back to you soon.
                </p>
                
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link to="/careers">
                    <Button variant="secondary" icon={<ArrowLeft size={18} />}>
                      Back to Careers
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button>
                      Go to Homepage
                    </Button>
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </div>
    );
  }
  
  return (
    <div>
      <SEOHead title={`Apply for ${job?.title || 'Job'}`} noIndex />
      <PageHeader page="careers" title={`Apply for ${job?.title || 'Job'}`} subtitle="Submit your application" />
      
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <Link to={job ? jobPath(job) : '/careers'} className="inline-flex items-center text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Job Details
              </Link>
            </div>
            
            <Reveal className="bg-white glass p-8 md:p-10 rounded-xl shadow-md">
              <h2 className="text-2xl font-bold mb-6">Application Form</h2>
              
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-4 rounded-lg mb-6">
                  {error}
                </div>
              )}
              
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-6">
                  <label htmlFor="applicant_name" className="block text-gray-700 dark:text-gray-200 font-medium mb-2">Full Name</label>
                  <input
                    type="text"
                    id="applicant_name"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-night-950/60 dark:text-gray-100 dark:placeholder-brand-slate dark:focus:ring-brand-protoss/60 dark:focus:border-brand-protoss dark:focus:shadow-glow-sm transition ${errors.applicant_name ? 'border-red-500' : 'border-gray-300 dark:border-white/15'}`}
                    placeholder="John Doe"
                    {...register('applicant_name', { required: 'Name is required' })}
                  />
                  {errors.applicant_name && (
                    <p className="mt-1 text-red-500 dark:text-red-400 text-sm">{errors.applicant_name.message}</p>
                  )}
                </div>
                
                <div className="mb-6">
                  <label htmlFor="email" className="block text-gray-700 dark:text-gray-200 font-medium mb-2">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-night-950/60 dark:text-gray-100 dark:placeholder-brand-slate dark:focus:ring-brand-protoss/60 dark:focus:border-brand-protoss dark:focus:shadow-glow-sm transition ${errors.email ? 'border-red-500' : 'border-gray-300 dark:border-white/15'}`}
                    placeholder="john@example.com"
                    {...register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                  />
                  {errors.email && (
                    <p className="mt-1 text-red-500 dark:text-red-400 text-sm">{errors.email.message}</p>
                  )}
                </div>
                
                <div className="mb-6">
                  <label htmlFor="objective" className="block text-gray-700 dark:text-gray-200 font-medium mb-2">Objective / Cover Letter</label>
                  <textarea
                    id="objective"
                    rows={5}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-night-950/60 dark:text-gray-100 dark:placeholder-brand-slate dark:focus:ring-brand-protoss/60 dark:focus:border-brand-protoss dark:focus:shadow-glow-sm transition ${errors.objective ? 'border-red-500' : 'border-gray-300 dark:border-white/15'}`}
                    placeholder="Tell us why you're interested in this position and what makes you a good fit..."
                    {...register('objective', { 
                      required: 'Objective is required',
                      minLength: {
                        value: 50,
                        message: 'Objective must be at least 50 characters'
                      }
                    })}
                  ></textarea>
                  {errors.objective && (
                    <p className="mt-1 text-red-500 dark:text-red-400 text-sm">{errors.objective.message}</p>
                  )}
                </div>
                
                <div className="mb-8">
                  <label className="block text-gray-700 dark:text-gray-200 font-medium mb-2">Upload CV</label>
                  
                  {!cvFile ? (
                    <div 
                      className={`border-2 border-dashed rounded-lg p-6 text-center ${
                        fileError ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20' : 'border-gray-300 dark:border-white/15 hover:border-blue-500 dark:hover:border-blue-400'
                      } transition cursor-pointer`}
                      onClick={() => document.getElementById('cv')?.click()}
                    >
                      <Upload className="h-10 w-10 text-gray-400 mx-auto mb-4" />
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Click to upload or drag and drop</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">PDF or Word Document (Max 5MB)</p>
                      
                      <input
                        type="file"
                        id="cv"
                        className="hidden"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={handleFileChange}
                      />
                    </div>
                  ) : (
                    <div className="border dark:border-white/10 rounded-lg p-4 flex items-center justify-between">
                      <div className="flex items-center">
                        <File className="h-6 w-6 text-blue-500 dark:text-brand-protoss mr-3" />
                        <div>
                          <p className="text-sm font-medium">{cvFile.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{(cvFile.size / 1024).toFixed(0)} KB</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCvFile(null)}
                        aria-label="Remove file"
                        className="p-1 bg-gray-100 dark:bg-night-700 rounded-full hover:bg-gray-200 dark:hover:bg-white/15 transition"
                      >
                        <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                      </button>
                    </div>
                  )}
                  
                  {fileError && (
                    <p className="mt-1 text-red-500 dark:text-red-400 text-sm">{fileError}</p>
                  )}
                </div>
                
                <Button 
                  type="submit" 
                  size="lg" 
                  fullWidth
                  isLoading={isSubmitting}
                >
                  Submit Application
                </Button>
              </form>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default JobApplicationPage;