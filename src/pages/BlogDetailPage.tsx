import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { Reveal, RichText } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import StructuredData from '../components/seo/StructuredData';
import Button from '../components/ui/Button';
import { supabase, ORG_ID } from '../lib/supabase';
import { soft } from '../lib/site';
import { useSite } from '../lib/SiteProvider';
import { useCrumbs } from '../lib/crumbs';
import { blogDate, blogPath, loadAuthors, type Author } from '../lib/blog';
import { SITE_URL } from '../lib/defaults';
import { isUuid, stripHtml } from '../lib/utils';
import dayjs from 'dayjs';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { Blog } from '../lib/types';

const BlogDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { header, settings } = useSite();
  const setLabel = useCrumbs((s) => s.setLabel);
  const [post, setPost] = useState<Blog | null>(null);
  const [author, setAuthor] = useState<Author | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    const fetchPost = async () => {
      setIsLoading(true);
      const base = () => supabase.from('org_blogs').select('*').eq('org_id', ORG_ID).eq('is_visible', true);
      // Old links use the post id; new ones the slug (migration 098).
      const row = (await soft(
        isUuid(slug) ? base().eq('id', slug).maybeSingle() : base().eq('slug', slug).maybeSingle(),
      )) as Blog | null;
      if (!alive) return;

      if (row && isUuid(slug) && row.slug) {
        navigate(blogPath(row), { replace: true });
        return;
      }
      setPost(row);
      if (row) {
        setLabel(slug, row.title);
        const authors = await loadAuthors([row]);
        if (alive) setAuthor(row.author_member_id ? authors[row.author_member_id] ?? null : null);
      }
      if (alive) setIsLoading(false);
    };

    fetchPost();
    return () => {
      alive = false;
    };
  }, [slug, navigate, setLabel]);

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!post) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-20">
        <SEOHead title="Blog post not found" noIndex />
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">Blog post not found</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            The blog post you're looking for might have been removed or is temporarily unavailable.
          </p>
          <Link to="/blog">
            <Button icon={<ArrowLeft size={18} />}>Back to Blog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const date = blogDate(post);
  const authorName = author?.name || `${settings.company_name} Team`;
  const description = post.seo_description || post.excerpt || stripHtml(post.content, 160);
  const url = `${SITE_URL}${blogPath(post)}`;
  const image = post.cover_image_url || header('blog').image_url;

  return (
    <div>
      <SEOHead 
        title={post.seo_title || `${post.title} | ${settings.company_name} Blog`}
        description={description}
        keywords={post.tags?.length ? post.tags.join(', ') : undefined}
        url={url}
        image={image}
        type="article"
        publishedTime={date}
        modifiedTime={post.updated_at}
        author={authorName}
        tags={post.tags ?? []}
      />

      <StructuredData 
        type="article" 
        data={{ title: post.title, description, image, author: authorName, publishedTime: date, modifiedTime: post.updated_at, url }}
      />

      <PageHeader page="blog" title={post.title} subtitle={post.excerpt || 'Blog Post'} bgImage={image} />

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <Link
                to="/blog"
                className="inline-flex items-center px-4 py-2 rounded-md text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Blog
              </Link>
            </div>

            <Reveal>
            <article className="bg-white glass p-8 md:p-10 rounded-xl shadow-md">
              <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">{post.title}</h1>
                <div className="flex flex-wrap items-center text-gray-600 dark:text-gray-300 gap-x-6 gap-y-2">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <time dateTime={date}>{dayjs(date).format('MMMM D, YYYY')}</time>
                  </div>
                  <div className="flex items-center">
                    {author?.profile_image_url ? (
                      <img src={author.profile_image_url} alt={authorName} className="h-8 w-8 rounded-full object-cover mr-2" />
                    ) : (
                      <User className="h-4 w-4 mr-2" />
                    )}
                    <span>
                      {authorName}
                      {author?.designation && <span className="text-gray-500 dark:text-gray-400"> · {author.designation}</span>}
                    </span>
                  </div>
                </div>
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {post.tags.map((tag) => (
                      <span key={tag} className="px-3 py-1 bg-blue-50 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 text-blue-700 dark:text-blue-300 rounded-full text-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </header>

              {post.content ? (
                <RichText html={post.content} className="prose dark:prose-invert dark:prose-a:text-brand-protoss prose-lg max-w-none" />
              ) : (
                <p className="text-gray-600 dark:text-gray-300">No content available</p>
              )}
            </article>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BlogDetailPage;
