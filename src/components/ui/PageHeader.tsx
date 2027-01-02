import { motion } from 'framer-motion';
import { useSite } from '../../lib/SiteProvider';
import type { PageKey } from '../../lib/types';
import Particles from '../effects/Particles';
import Aurora from '../effects/Aurora';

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
      <div className="absolute inset-0 bg-black/60 dark:bg-gradient-to-b dark:from-night-950/85 dark:via-night-900/80 dark:to-night-900" />
      <div className="absolute inset-0 bg-gradient-to-br from-brand-pico/40 via-transparent to-brand-purple/20 mix-blend-multiply dark:mix-blend-normal" />
      <Aurora intensity="subtle" />
      <Particles forceDark density={0.7} maxParticles={70} />
      <div className="absolute inset-x-0 bottom-0 divider-gradient" />
      <div className="container mx-auto px-4 relative z-10 text-center">
        <motion.h1 
          className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-[0_2px_12px_rgba(0,168,255,0.25)]"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {heading}
        </motion.h1>
        <motion.div
          aria-hidden="true"
          className="mx-auto mb-5 h-1 w-20 rounded-full bg-brand-gradient"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        />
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
