import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSite } from '../../lib/SiteProvider';
import { PAGE_LABELS, pagePath } from '../../lib/defaults';
import { useTheme } from '../../lib/theme';

const Header = () => {
  const { settings } = useSite();
  const { theme, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  // 'contact' is shown as the button at the end of the menu.
  const pages = settings.nav_pages.filter((p) => p !== 'contact');
  const showContact = settings.nav_pages.includes('contact');

  // Active link: brand gradient text + gradient underline; others get an animated underline on hover.
  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `relative py-1 transition-colors duration-200 after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-gradient after:transition-all after:duration-300 ${
      isActive
        ? 'text-gradient font-semibold after:w-full'
        : 'text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-brand-protoss after:w-0 hover:after:w-full'
    }`;
  const mobileLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `transition-colors duration-200 ${
      isActive ? 'text-gradient font-semibold' : 'text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-brand-protoss'
    }`;

  const isDark = theme === 'dark';
  const themeLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';
  const ThemeIcon = isDark ? Sun : Moon;
  const themeButtonClasses =
    'p-2 rounded-full text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-brand-protoss hover:bg-gray-100 dark:hover:bg-white/10 hover:rotate-12 motion-reduce:hover:rotate-0 transition-all duration-300';

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 h-[60px] py-3 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-night-900/70 backdrop-blur-xl border-b border-gray-200/70 dark:border-white/10 shadow-md dark:shadow-black/30'
          : 'bg-white dark:bg-night-900 border-b border-transparent'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          <Logo onClick={closeMenu} />

          {/* Desktop Menu */}
          <nav className="hidden md:flex items-center space-x-8">
            {pages.map((page) => (
              <NavLink key={page} to={pagePath(page)} end={page === 'home'} className={navLinkClasses}>
                {PAGE_LABELS[page]}
              </NavLink>
            ))}
            {showContact && (
              <NavLink
                to="/contact"
                className="btn-shimmer px-5 py-2 bg-brand-gradient-deep text-white rounded-md shadow-md shadow-brand-protoss/20 hover:shadow-glow-sm hover:-translate-y-0.5 motion-reduce:transform-none transition-all duration-300"
              >
                Contact Us
              </NavLink>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              className={themeButtonClasses}
              aria-label={themeLabel}
              title={themeLabel}
            >
              <ThemeIcon className="h-5 w-5" />
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={toggleMenu} aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}>
            {isMenuOpen ? (
              <X className="h-6 w-6 text-gray-700 dark:text-gray-200" />
            ) : (
              <Menu className="h-6 w-6 text-gray-700 dark:text-gray-200" />
            )}
          </button>
        </div>
      </div>
      

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white/95 dark:bg-night-900/95 backdrop-blur-xl p-4 border-t border-b border-gray-200 dark:border-white/10 shadow-lg">
          <nav className="flex flex-col space-y-4">
            {settings.nav_pages.map((page) => (
              <NavLink key={page} to={pagePath(page)} end={page === 'home'} className={mobileLinkClasses} onClick={closeMenu}>
                {PAGE_LABELS[page]}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-2 text-left text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-brand-protoss transition-colors"
              aria-label={themeLabel}
            >
              <ThemeIcon className="h-5 w-5" />
              {isDark ? 'Light theme' : 'Dark theme'}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
