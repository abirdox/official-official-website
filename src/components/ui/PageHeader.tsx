import { motion } from 'framer-motion';
import { useSite } from '../../lib/SiteProvider';
import type { PageKey } from '../../lib/types';

interface PageHeaderProps {
  /** Reads title, subtitle and background from the page's 'header' section. */
  page?: PageKey;
  /** Overrides (detail pages: a post or job title). */
  title?: string;
  subtitle?: string | null;
  bgImage?: string | null;
}

const FALLBACK_BG =
  'https://images.pexels.com/photos/7130560/pexels-photo-7130560.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=750&w=1260';

const PageHeader = ({ page, title, subtitle, bgImage }: PageHeaderProps) => {
  const { header } = useSite();
  const section = page ? header(page) : undefined;
  const heading = title ?? section?.heading ?? '';
  const sub = subtitle !== undefined ? subtitle : section?.subheading;
  const bg = bgImage || section?.image_url || FALLBACK_BG;

  return (
    <div 
      className="relative h-[40vh] min-h-[320px] flex items-center justify-center overflow-hidden"
      style={{
        backgroundImage: `url(${JSON.stringify(bg)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/60" />
      <div className="container mx-auto px-4 relative z-10 text-center">
        <motion.h1 
          className="text-4xl md:text-5xl font-bold text-white mb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {heading}
        </motion.h1>
        {sub && (
          <motion.p 
            className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {sub}
          </motion.p>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
