import { Link } from 'react-router-dom';
import { Facebook, Github, Globe, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube, type LucideIcon } from 'lucide-react';
import Logo from '../ui/Logo';
import { useSite } from '../../lib/SiteProvider';
import { PAGE_LABELS, pagePath } from '../../lib/defaults';
import { serviceAnchor } from '../../lib/site';
import { safeUrl, telHref } from '../../lib/utils';
import type { SocialKey } from '../../lib/types';

const SOCIALS: { key: SocialKey; label: string; Icon: LucideIcon }[] = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'github', label: 'GitHub', Icon: Github },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'x', label: 'X (Twitter)', Icon: Twitter },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'website', label: 'Website', Icon: Globe },
];

const Footer = () => {
  const { settings, services } = useSite();
  const currentYear = new Date().getFullYear();
  const socials = SOCIALS.map((s) => ({ ...s, href: safeUrl(settings.socials[s.key]) })).filter((s) => s.href);

  return (
    <footer className="relative overflow-hidden bg-gray-900 dark:bg-night-950 text-white pt-16 pb-8">
      {/* Faint brand line + glow along the top edge. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-protoss/70 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-40 w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-protoss/10 dark:bg-brand-periwinkle/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-brand-mazarine/30 blur-3xl" />
      <div className="container mx-auto px-4 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <Logo inverted />
            {settings.tagline && <p className="mt-4 text-gray-400">{settings.tagline}</p>}
            {socials.length > 0 && (
              <div className="mt-6 flex space-x-4">
                {socials.map(({ key, label, Icon, href }) => (
                  <a
                    key={key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 -m-2 rounded-full text-gray-400 hover:text-white hover:bg-white/5 hover:-translate-y-0.5 hover:shadow-glow-sm motion-reduce:transform-none transition-all duration-300"
                    aria-label={label}
                  >
                    <Icon className="h-6 w-6" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 bg-brand-gradient bg-clip-text text-transparent inline-block">Quick Links</h3>
            <ul className="space-y-2">
              {settings.nav_pages.map((page) => (
                <li key={page}>
                  <Link to={pagePath(page)} className="link-underline text-gray-400 hover:text-white transition-colors">
                    {page === 'about' ? 'About Us' : PAGE_LABELS[page]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          {services.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4 bg-brand-gradient bg-clip-text text-transparent inline-block">Our Services</h3>
              <ul className="space-y-2">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link
                      to={`/services#${serviceAnchor(service)}`}
                      className="link-underline text-gray-400 hover:text-white transition-colors"
                    >
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Contact Info */}
          {(settings.address || settings.phone || settings.email) && (
            <div>
              <h3 className="text-lg font-semibold mb-4 bg-brand-gradient bg-clip-text text-transparent inline-block">Contact Info</h3>
              <ul className="space-y-4">
                {settings.address && (
                  <li className="flex items-start">
                    <MapPin className="h-5 w-5 text-brand-protoss mt-1 mr-3 flex-shrink-0" />
                    <span className="text-gray-400">{settings.address}</span>
                  </li>
                )}
                {settings.phone && (
                  <li className="flex items-center">
                    <Phone className="h-5 w-5 text-brand-protoss mr-3 flex-shrink-0" />
                    <a href={telHref(settings.phone)} className="link-underline text-gray-400 hover:text-white transition-colors">
                      {settings.phone}
                    </a>
                  </li>
                )}
                {settings.email && (
                  <li className="flex items-center">
                    <Mail className="h-5 w-5 text-brand-protoss mr-3 flex-shrink-0" />
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-gray-400 hover:text-white transition-colors break-all"
                    >
                      {settings.email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="divider-gradient mt-12" />
        <div className="pt-8 text-center">
          <p className="text-gray-400">
            &copy; {currentYear} {settings.company_name}.{settings.footer_text ? ` ${settings.footer_text}` : ''}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
