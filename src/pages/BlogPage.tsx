import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { Reveal, SectionIntro } from '../components/ui/Cms';
import SEOHead from '../components/seo/SEOHead';
import Button from '../components/ui/Button';
import { supabase, ORG_ID } from '../lib/supabase';
import { useSite } from '../lib/SiteProvider';
import { blogDate, blogPath, loadAuthors, type Author } from '../lib/blog';
import { stripHtml } from '../lib/utils';
import dayjs from 'dayjs';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import type { Blog } from '../lib/types';

const ITEMS_PER_PAGE = 6;

const BlogPage = () => {
  const { section, settings } = useSite();
  const [posts, setPosts] = useState<Blog[]>([]);
  const [authors, setAuthors] = useState<Record<string, Author>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(ITEMS_PER_PAGE);

  const fetchPosts = useCallback(
    async (page: number, search: string = '') => {
      setIsLoading(true);
      setError(null);
      const start = (page - 1) * itemsPerPage;
      const run = (orderBy: string) => {
        let query = supabase
          .from('org_blogs')
          .select('*', { count: 'exact' })
          .eq('org_id', ORG_ID)
          .eq('is_visible', true)
          .order(orderBy, { ascending: false })
          .range(start, start + itemsPerPage - 1);
        if (search) query = query.ilike('title', `%${search}%`);
        return query;
      };

      // published_at comes with migration 098; older databases sort by created_at.
      let res = await run('published_at');
      if (res.error) res = await run('created_at');

      if (res.error) {
        console.error('Error fetching blog posts:', res.error);
        setError('Failed to load blog posts');
        setPosts([]);
      } else {
        const rows = (res.data ?? []) as Blog[];
        setPosts(rows);
        setTotalPosts(res.count ?? rows.length);
        setAuthors(await loadAuthors(rows));
      }
      setIsLoading(false);
    },
    [itemsPerPage],
  );

  useEffect(() => {
    fetchPosts(currentPage, searchTerm);
    // searchTerm is applied on submit only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, fetchPosts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
    fetchPosts(1, searchTerm);
  };

  const totalPages = Math.max(1, Math.ceil(totalPosts / itemsPerPage));

  return (
    <div>
      <SEOHead page="blog" />

      <PageHeader page="blog" />

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <SectionIntro section={section('blog', 'intro')} className="text-center mb-12" />

            {/* Search and Limit Controls */}
            <div className="mb-8 flex flex-col md:flex-row gap-4 justify-between items-center">
              <form onSubmit={handleSearch} className="w-full md:w-auto">
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search posts..."
                    className="w-full md:w-80 px-4 py-2 pr-10 border dark:border-white/15 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-night-950/60 dark:text-gray-100 dark:placeholder-brand-slate dark:focus:ring-brand-protoss/60 dark:focus:border-brand-protoss dark:focus:shadow-glow-sm"
                    aria-label="Search blog posts"
                  />
                  <button
                    type="submit"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-500 dark:hover:text-blue-300"
                    aria-label="Search"
                  >
                    <Search className="h-5 w-5" />
                  </button>
                </div>
              </form>

              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600 dark:text-gray-300" htmlFor="per-page">Posts per page:</label>
                <select
                  id="per-page"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2 py-1 border dark:border-white/15 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-night-950/60 dark:text-gray-100 dark:placeholder-brand-slate dark:focus:ring-brand-protoss/60 dark:focus:border-brand-protoss dark:focus:shadow-glow-sm"
                >
                  <option value={6}>6</option>
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <LoadingSpinner />
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-4 rounded-lg">
                {error}
              </div>
            ) : posts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {posts.map((post, idx) => {
                    const author = post.author_member_id ? authors[post.author_member_id] : undefined;
                    const date = blogDate(post);
                    const excerpt = post.excerpt || stripHtml(post.content, 200);
                    return (
                      <Reveal key={post.id} delay={(idx % 2) * 0.1} className="h-full">
                      <article className="group h-full bg-white glass rounded-xl shadow-md hover:shadow-lg card-hover overflow-hidden flex flex-col">
                        {post.cover_image_url && (
                          <Link to={blogPath(post)} tabIndex={-1} aria-hidden="true">
                            <div className="overflow-hidden">
                              <img src={post.cover_image_url} alt="" className="w-full aspect-video object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" loading="lazy" />
                            </div>
                          </Link>
                        )}
                        <div className="p-8 flex flex-col flex-grow">
                          <h2 className="text-2xl font-bold mb-4">
                            <Link 
                              to={blogPath(post)} 
                              className="text-gray-800 dark:text-gray-100 hover:text-blue-600 dark:hover:text-brand-protoss transition-colors"
                            >
                              {post.title}
                            </Link>
                          </h2>
                          
                          <div className="flex flex-wrap items-center text-gray-600 dark:text-gray-300 mb-4 gap-x-4 gap-y-2">
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-2" />
                              <time dateTime={date}>
                                {dayjs(date).format('MMMM D, YYYY')}
                              </time>
                            </div>
                            <div className="flex items-center">
                              <User className="h-4 w-4 mr-2" />
                              <span>{author?.name || `${settings.company_name} Team`}</span>
                            </div>
                          </div>

                          {post.tags && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {post.tags.map((tag) => (
                                <span key={tag} className="px-2 py-0.5 bg-blue-50 dark:bg-brand-protoss/10 dark:ring-1 dark:ring-brand-protoss/20 text-blue-700 dark:text-blue-300 rounded-full text-xs">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">{excerpt || 'No content available'}</p>
                          
                          <Link 
                            to={blogPath(post)}
                            className="inline-flex items-center text-blue-600 dark:text-brand-protoss hover:text-blue-800 dark:hover:text-blue-300 mt-auto"
                            aria-label={`Read more about ${post.title}`}
                          >
                            Read More <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </div>
                      </article>
                      </Reveal>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav aria-label="Blog pagination" className="mt-12 flex justify-center items-center gap-4">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      icon={<ChevronLeft className="h-4 w-4" />}
                      aria-label="Previous page"
                    >
                      Previous
                    </Button>
                    
                    <span className="text-gray-600 dark:text-gray-300" aria-live="polite">
                      Page {currentPage} of {totalPages}
                    </span>
                    
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      icon={<ChevronRight className="h-4 w-4" />}
                      aria-label="Next page"
                    >
                      Next
                    </Button>
                  </nav>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold mb-2">No Blog Posts Found</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {searchTerm ? 'Try different search terms.' : 'Check back soon for updates and insights from our team.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default BlogPage;
