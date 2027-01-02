import { Briefcase, MapPin, Building2, Wallet } from 'lucide-react';
import { EMPLOYMENT_LABELS, jobSalary, jobWhere } from '../../lib/jobs';
import type { Job } from '../../lib/types';

/** Employment type, location / remote, department and salary (each only when set). */
const JobTags = ({ job, large = false }: { job: Job; large?: boolean }) => {
  const where = jobWhere(job);
  const salary = jobSalary(job);
  const pill = large ? 'px-4 py-2' : 'px-3 py-1';
  const icon = large ? 'h-5 w-5 mr-2' : 'h-4 w-4 mr-2';
  return (
    <>
      {job.employment_type && (
        <div className={`flex items-center ${pill} bg-blue-100 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 text-blue-800 dark:text-blue-300 rounded-full`}>
          <Briefcase className={icon} />
          <span>{EMPLOYMENT_LABELS[job.employment_type] ?? job.employment_type}</span>
        </div>
      )}
      {where && (
        <div className={`flex items-center ${pill} bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full`}>
          <MapPin className={icon} />
          <span>{where}</span>
        </div>
      )}
      {job.department && (
        <div className={`flex items-center ${pill} bg-gray-100 dark:bg-night-700 text-gray-800 dark:text-gray-100 rounded-full`}>
          <Building2 className={icon} />
          <span>{job.department}</span>
        </div>
      )}
      {salary && (
        <div className={`flex items-center ${pill} bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 rounded-full`}>
          <Wallet className={icon} />
          <span>{salary}</span>
        </div>
      )}
    </>
  );
};

export default JobTags;
