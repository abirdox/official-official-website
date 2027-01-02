// Blog helpers shared by the list and the detail page.
import { supabase, ORG_ID } from './supabase';
import { soft } from './site';
import type { Blog, Member } from './types';

export type Author = Pick<Member, 'id' | 'name' | 'profile_image_url' | 'designation'>;

export const blogPath = (post: Pick<Blog, 'id' | 'slug'>) => `/blog/${post.slug || post.id}`;
export const blogDate = (post: Blog) => post.published_at || post.created_at;

/** Authors (org_members) of the given posts, by member id. */
export async function loadAuthors(posts: Blog[]): Promise<Record<string, Author>> {
  const ids = [...new Set(posts.map((p) => p.author_member_id).filter((id): id is string => !!id))];
  if (!ids.length) return {};
  const rows = (await soft(
    supabase.from('org_members').select('id, name, profile_image_url, designation').eq('org_id', ORG_ID).in('id', ids),
  )) as Author[] | null;
  return Object.fromEntries((rows ?? []).map((a) => [a.id, a]));
}
