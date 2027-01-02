// Job helpers shared by the careers list, job detail and application pages.
import { supabase, ORG_ID } from './supabase';
import { soft } from './site';
import { formatMoney, isUuid, todayIso } from './utils';
import type { EmploymentType, Job } from './types';

export const jobPath = (job: Pick<Job, 'id' | 'slug'>) => `/careers/${job.slug || job.id}`;

export const EMPLOYMENT_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  INTERN: 'Internship',
  TEMPORARY: 'Temporary',
};

/** Open = no deadline, or the deadline is today or later (the whole day counts). */
export const isOpen = (job: Pick<Job, 'recruitment_expire_date'>) =>
  !job.recruitment_expire_date || job.recruitment_expire_date.slice(0, 10) >= todayIso();

/** "Remote", "Dhaka", "Dhaka · Remote" — or null when nothing is set. */
export const jobWhere = (job: Job) =>
  [job.location, job.is_remote ? 'Remote' : null].filter(Boolean).join(' · ') || null;

export const jobSalary = (job: Job) => {
  const cur = job.salary_currency || 'BDT';
  const min = job.salary_min != null ? Number(job.salary_min) : null;
  const max = job.salary_max != null ? Number(job.salary_max) : null;
  if (min != null && max != null) return min === max ? formatMoney(min, cur) : `${formatMoney(min, cur)} – ${formatMoney(max, cur)}`;
  if (min != null) return `From ${formatMoney(min, cur)}`;
  if (max != null) return `Up to ${formatMoney(max, cur)}`;
  return null;
};

export type JobLookup =
  | { status: 'ok'; job: Job }
  | { status: 'redirect'; job: Job }
  | { status: 'expired' | 'missing' };

/** A visible job by slug, or by id for old links (→ redirect when it has a slug). */
export async function findJob(param: string): Promise<JobLookup> {
  const base = () => supabase.from('org_jobs').select('*').eq('org_id', ORG_ID).eq('is_visible', true);
  const job = (await soft(
    isUuid(param) ? base().eq('id', param).maybeSingle() : base().eq('slug', param).maybeSingle(),
  )) as Job | null;
  if (!job) return { status: 'missing' };
  if (!isOpen(job)) return { status: 'expired' };
  if (isUuid(param) && job.slug) return { status: 'redirect', job };
  return { status: 'ok', job };
}
