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

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `transition-colors duration-200 ${
      isActive ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400'
    }`;

  const isDark = theme === 'dark';
  const themeLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';
  const ThemeIcon = isDark ? Sun : Moon;
  const themeButtonClasses =
    'p-2 rounded-full text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors';

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 h-[60px] transition-all duration-300  ${
        scrolled 
          ? 'bg-white dark:bg-gray-900 shadow-md dark:shadow-black/40 py-3' 
          : 'bg-white dark:bg-gray-900 backdrop-blur-md py-3'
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
                className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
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
        <div className="md:hidden bg-white dark:bg-gray-900 p-4 border-t dark:border-gray-800">
          <nav className="flex flex-col space-y-4">
            {settings.nav_pages.map((page) => (
              <NavLink key={page} to={pagePath(page)} end={page === 'home'} className={navLinkClasses} onClick={closeMenu}>
                {PAGE_LABELS[page]}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-2 text-left text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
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
