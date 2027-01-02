import { createClient } from '@supabase/supabase-js';

// Content lives in the Bangla Tools Supabase project (org_ tables) and is
// edited there; this site only displays it. Every query is scoped to one
// organization, VITE_ORG_ID (the organization's IAM realm id).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const ORG_ID: string = import.meta.env.VITE_ORG_ID;

if (!supabaseUrl || !supabaseAnonKey || !ORG_ID) {
  throw new Error('Missing VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY or VITE_ORG_ID');
}

// Untyped on purpose: the row shapes live in ./types and tolerate columns
// that a database without migration 098 does not have yet (queries use
// select('*') so they work before and after it).
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Private bucket for CVs from the job form (migration 098). Visitors may
 * upload but not read; files go under `<org_id>/` and the application row
 * stores `org-applications/<path>`.
 */
export const APPLICATIONS_BUCKET = 'org-applications';
