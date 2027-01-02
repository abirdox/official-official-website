import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSite } from '../../lib/SiteProvider';
import { PAGE_LABELS, pagePath } from '../../lib/defaults';

const Header = () => {
  const { settings } = useSite();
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
      isActive ? 'text-blue-600 font-medium' : 'text-gray-700 hover:text-blue-600'
    }`;

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 h-[60px] transition-all duration-300  ${
        scrolled 
          ? 'bg-white shadow-md py-3' 
          : 'bg-white backdrop-blur-md py-3'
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
          </nav>

          {/* Mobile Menu Button */}
          <button className="md:hidden" onClick={toggleMenu} aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}>
            {isMenuOpen ? (
              <X className="h-6 w-6 text-gray-700" />
            ) : (
              <Menu className="h-6 w-6 text-gray-700" />
            )}
          </button>
        </div>
      </div>
      

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white p-4 border-t">
          <nav className="flex flex-col space-y-4">
            {settings.nav_pages.map((page) => (
              <NavLink key={page} to={pagePath(page)} end={page === 'home'} className={navLinkClasses} onClick={closeMenu}>
                {PAGE_LABELS[page]}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
