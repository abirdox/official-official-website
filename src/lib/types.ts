// Row shapes of the org_ tables the site reads (batools migrations 030 + 098).
// Columns added by 098 are optional: before that migration they are absent.

export type PageKey =
  | 'home' | 'about' | 'services' | 'products' | 'portfolio'
  | 'team' | 'blog' | 'careers' | 'faq' | 'contact';

export type SocialKey = 'linkedin' | 'github' | 'facebook' | 'x' | 'youtube' | 'instagram' | 'website';

export interface OrgSettings {
  company_name: string;
  tagline: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  footer_text: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  map_embed_url: string | null;
  founding_year: number | null;
  socials: Partial<Record<SocialKey, string>>;
  nav_pages: string[];
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string[];
  og_image_url: string | null;
}

export interface SectionItem {
  id?: string;
  title: string;
  description?: string | null;
  icon?: string | null;
  image_url?: string | null;
  link?: string | null;
  sort_order?: number;
}

export interface PageSection {
  id?: string;
  page: string;
  section_key: string;
  heading?: string | null;
  subheading?: string | null;
  body?: string | null;
  image_url?: string | null;
  cta_label?: string | null;
  cta_link?: string | null;
  cta2_label?: string | null;
  cta2_link?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  sort_order?: number;
  items: SectionItem[];
}

export interface OrgAbout {
  title: string;
  founder_name: string | null;
  mission: string | null;
  description: string | null;
  story: string | null;
  core_values: string[] | null;
  founder_image_url: string | null;
}

export interface Service {
  id: string;
  name: string;
  description: string | null;
  lucide_icon: string | null;
  sort_order: number;
  slug?: string | null;
  long_description?: string | null;
  features?: string[] | null;
  image_url?: string | null;
}

export interface CoreValue {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  service_id: string | null;
  site_url: string | null;
  image_url: string | null;
  is_free: boolean;
  price: number | null;
  currency?: string | null;
  /** live | beta | coming_soon (batools 099); missing = live. */
  status?: string | null;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export interface Client {
  id: string;
  organization: string;
  logo_url?: string | null;
  website_url?: string | null;
}

export interface Testimonial {
  id: string;
  client_id: string | null;
  content: string;
  rating: number;
  author_name?: string | null;
  author_role?: string | null;
  author_photo_url?: string | null;
}

export interface Project {
  id: string;
  title: string;
  description: string | null;
  technology_used: string[] | null;
  link: string | null;
  image_url?: string | null;
}

export interface Member {
  id: string;
  name: string;
  designation: string | null;
  objective: string | null;
  profile_image_url: string | null;
  email?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  website_url?: string | null;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
}

export interface Education {
  id: string;
  member_id: string;
  degree: string;
  institution: string;
  start_date: string | null;
  end_date: string | null;
}

export interface Experience {
  id: string;
  member_id: string;
  company: string;
  position: string;
  start_date: string | null;
  end_date: string | null;
}

export interface Blog {
  id: string;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
  slug?: string | null;
  excerpt?: string | null;
  cover_image_url?: string | null;
  author_member_id?: string | null;
  published_at?: string | null;
  tags?: string[] | null;
  seo_title?: string | null;
  seo_description?: string | null;
}

export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN' | 'TEMPORARY';

export interface Job {
  id: string;
  title: string;
  description: string | null;
  recruitment_expire_date: string | null;
  created_at: string;
  slug?: string | null;
  employment_type?: EmploymentType | null;
  location?: string | null;
  is_remote?: boolean | null;
  department?: string | null;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
}
