// Built-in content, used when the database has no row for it (migration 098
// not applied yet, or the organization has not set the page up). These are
// the texts the site used to hard-code; batools' seed
// (supabase/data/org_site_seed_cryptdox.sql) writes the same values.
import type { OrgSettings, PageSection, SectionItem } from './types';

const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2`;

export const SITE_URL = 'https://cryptdox.com';

export const DEFAULT_NAV = ['home', 'about', 'services', 'contact'];

export const PAGE_LABELS: Record<string, string> = {
  home: 'Home',
  about: 'About',
  services: 'Services',
  products: 'Products',
  portfolio: 'Portfolio',
  team: 'Team',
  blog: 'Blog',
  careers: 'Careers',
  faq: 'FAQ',
  contact: 'Contact',
};

export const pagePath = (page: string) => (page === 'home' ? '/' : `/${page}`);

export const DEFAULT_SETTINGS: OrgSettings = {
  company_name: 'CryptDox',
  tagline:
    'Specializing in software development, media production, and AI-powered solutions to help businesses grow and innovate.',
  logo_url: null,
  favicon_url: null,
  footer_text: 'All rights reserved.',
  address: 'C-8 #54, Green Model Town, Dhaka',
  phone: '+880 1310 685 450',
  email: 'cryptdox.ethos@gmail.com',
  map_embed_url:
    'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d435.6634906011182!2d90.44821593274474!3d23.724314344993285!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1sen!2sbd!4v1746384322211!5m2!1sen!2sbd',
  founding_year: 2023,
  socials: {
    linkedin: 'https://www.linkedin.com/company/108141662',
    github: 'https://github.com/cryptdox',
    x: 'https://twitter.com/cryptdox',
  },
  nav_pages: DEFAULT_NAV,
  seo_title: 'CryptDox - Software Development, Media Production & AI Solutions',
  seo_description:
    'CryptDox specializes in custom software development, cloud infrastructure, media production, and AI-powered solutions. Transform your business with cutting-edge technology.',
  seo_keywords: [
    'software development', 'web development', 'mobile apps', 'cloud infrastructure', 'AI solutions',
    'media production', 'custom software', 'technology consulting', 'digital transformation',
  ],
  og_image_url:
    'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1200&h=630&dpr=2',
};

type SectionDefault = Omit<PageSection, 'page' | 'section_key' | 'items'> & { items?: SectionItem[] };

// `${page}.${section_key}` → default content. Exported for the batools seed;
// the app reads it through defaultSection().
export const SECTION_DEFAULTS: Record<string, SectionDefault> = {
  // ---------------------------------------------------------------- home
  'home.header': {
    heading: 'Home',
    image_url:
      'https://images.pexels.com/photos/373543/pexels-photo-373543.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    seo_title: 'CryptDox - Leading Software Development & AI Solutions Company',
    seo_description:
      "Transform your business with CryptDox's expert software development, cloud infrastructure, media production, and AI solutions.",
  },
  'home.hero': {
    // A line break in the heading puts the last line in the accent colour.
    heading: 'Transforming Ideas into\nDigital Excellence',
    subheading:
      'CryptDox specializes in software development, media production, and AI-powered solutions to help your business thrive in the digital age.',
    image_url:
      'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    cta_label: 'Explore Our Services',
    cta_link: '/services',
    cta2_label: 'Get in Touch',
    cta2_link: '/contact',
  },
  'home.services_intro': {
    heading: 'Our Services',
    subheading: 'We offer a range of technology solutions to help your business succeed in the digital landscape.',
    cta_label: 'View All Services',
    cta_link: '/services',
  },
  'home.about': {
    heading: 'About CryptDox',
    subheading: 'Our Core Values',
    body:
      '<p>CryptDox is a technology startup specializing in software development, media production, and AI-powered solutions. Our mission is to help businesses leverage technology to grow and innovate.</p>',
    image_url: pexels(3184405),
    cta_label: 'Learn More About Us',
    cta_link: '/about',
    items: [
      { title: 'Innovation', description: 'Constantly exploring new technologies and approaches', icon: 'CheckCircle' },
      { title: 'Excellence', description: 'Delivering high-quality solutions in everything we do', icon: 'CheckCircle' },
      { title: 'Integrity', description: 'Building trust through honest relationships', icon: 'CheckCircle' },
    ],
  },
  'home.testimonials_intro': {
    heading: 'What Our Clients Say',
    subheading: "Don't just take our word for it. Here's what our clients have to say about working with CryptDox.",
  },
  'home.faq_intro': {
    heading: 'Frequently Asked Questions',
    cta_label: 'View All FAQs',
    cta_link: '/faq',
  },
  'home.cta': {
    heading: 'Ready to Transform Your Business?',
    subheading:
      "Let's work together to bring your vision to life with our expertise in software, media, and AI solutions.",
    cta_label: 'Contact Us Today',
    cta_link: '/contact',
  },

  // --------------------------------------------------------------- about
  'about.header': {
    heading: 'About Us',
    subheading: 'Our mission and values',
    image_url: pexels(3182773),
    seo_title: 'About CryptDox - Leading Software Development Company',
    seo_description:
      'Learn about CryptDox, a technology company founded by Abir Hosen Ashik, specializing in software development, media production, and AI solutions. Discover our mission, values, and story.',
  },
  'about.intro': {
    heading: 'Our Mission',
    items: [
      {
        title: 'Innovative Solutions',
        description: 'We create cutting-edge technology solutions that address complex challenges and drive growth.',
        icon: 'Lightbulb',
      },
      {
        title: 'Excellence in Delivery',
        description:
          'We are committed to delivering high-quality solutions that exceed expectations and create lasting value.',
        icon: 'Medal',
      },
      {
        title: 'Client Partnerships',
        description: 'We build lasting relationships with our clients, working collaboratively to achieve their goals.',
        icon: 'Users',
      },
    ],
  },
  'about.story': { heading: 'Our Story' },
  'about.values_intro': {
    heading: 'Our Core Values',
    subheading: 'These principles guide everything we do at CryptDox',
  },
  'about.cta': {
    heading: 'Ready to Work With Us?',
    subheading: "Let's collaborate to bring your vision to life with innovative technology solutions.",
    cta_label: 'Contact Us',
    cta_link: '/contact',
    cta2_label: 'Explore Our Services',
    cta2_link: '/services',
  },

  // ------------------------------------------------------------ services
  'services.header': {
    heading: 'Our Services',
    subheading: 'Comprehensive technology solutions for your business',
    image_url: pexels(3861958),
    seo_title: 'CryptDox Technology Services - Software Development, Cloud & AI Solutions',
    seo_description:
      "Explore CryptDox's comprehensive technology services: custom software development, cloud infrastructure, media production, and AI solutions. Transform your business with cutting-edge technology.",
  },
  'services.intro': {
    heading: 'How We Can Help You',
    subheading:
      'We offer a comprehensive range of technology services designed to help your business thrive in the digital landscape.',
    cta_label: 'Discuss Your Project',
    cta_link: '/contact',
  },
  'services.cta': {
    heading: 'Ready to Get Started?',
    subheading: 'Reach out to us today to discuss how we can help with your technology needs.',
    cta_label: 'Contact Us Today',
    cta_link: '/contact',
  },

  // ------------------------------------------------------------ products
  'products.header': {
    heading: 'Our Products',
    subheading: 'Discover our innovative solutions',
    image_url: pexels(3913025),
  },
  'products.intro': {
    heading: 'Innovative Solutions for Modern Challenges',
    subheading: 'Explore our range of products designed to help businesses thrive in the digital age',
  },
  'products.cta': {
    heading: 'Ready to Transform Your Business?',
    subheading: "Let's discuss how our products can help you achieve your business goals.",
    cta_label: 'Schedule a Demo',
    cta_link: '/contact',
    cta2_label: 'View All Services',
    cta2_link: '/services',
  },

  // ----------------------------------------------------------- portfolio
  'portfolio.header': {
    heading: 'Our Portfolio',
    subheading: 'Explore our latest projects and success stories',
    image_url: pexels(3183150),
  },
  'portfolio.intro': {
    heading: 'Featured Projects',
    subheading: "Discover how we've helped businesses transform and grow through technology",
  },
  'portfolio.cta': {
    heading: 'Ready to Start Your Project?',
    subheading:
      "Let's work together to bring your vision to life with our expertise in software, media, and AI solutions.",
    cta_label: 'Get in Touch',
    cta_link: '/contact',
  },

  // ---------------------------------------------------------------- team
  'team.header': {
    heading: 'Our Team',
    subheading: 'Meet the talented individuals behind CryptDox',
    image_url: pexels(3184291),
  },
  'team.intro': {
    heading: 'Meet Our Experts',
    subheading:
      'Our diverse team of professionals brings together expertise in software development, media production, and AI solutions.',
  },
  'team.values': {
    heading: 'Our Values',
    subheading: 'The principles that guide our work and collaboration',
    items: [
      { title: 'Innovation', description: 'We embrace creativity and forward-thinking approaches to solve complex challenges.', icon: 'Zap' },
      { title: 'Excellence', description: 'We strive for the highest quality in everything we do, consistently exceeding expectations.', icon: 'CheckCircle' },
      { title: 'Collaboration', description: 'We believe in the power of teamwork and open communication to achieve great results.', icon: 'Users' },
    ],
  },

  // ---------------------------------------------------------------- blog
  'blog.header': {
    heading: 'Blog',
    subheading: 'Insights, tutorials, and updates from our team',
    image_url: pexels(3861958),
    seo_title: 'Blog - Technology Insights & Tutorials | CryptDox',
    seo_description:
      "Stay updated with the latest insights, tutorials, and industry trends from CryptDox's technology experts. Learn about software development, AI, cloud solutions, and more.",
  },

  // ------------------------------------------------------------- careers
  'careers.header': {
    heading: 'Careers at CryptDox',
    subheading: 'Join our innovative team',
    image_url: pexels(3184306),
  },
  'careers.intro': {
    heading: 'Current Job Openings',
    subheading: 'Join our team of innovators and help shape the future of technology',
  },
  'careers.why_join': {
    heading: 'Why Join CryptDox?',
    subheading: 'Be part of a forward-thinking team working on cutting-edge technologies',
    items: [
      {
        title: 'Innovative Projects',
        description: 'Work on cutting-edge technologies and challenging projects that make a real impact in the industry.',
        icon: 'ClipboardList',
      },
      {
        title: 'Flexible Work Environment',
        description: 'Enjoy a flexible work schedule and the ability to work remotely or in our collaborative office space.',
        icon: 'SlidersHorizontal',
      },
      {
        title: 'Growth Opportunities',
        description: 'Continuous learning and career advancement opportunities with mentorship from industry experts.',
        icon: 'Building',
      },
      {
        title: 'Collaborative Culture',
        description:
          'Join a diverse team of talented professionals who inspire and support each other in a positive work culture.',
        icon: 'Users',
      },
    ],
  },
  'careers.cta': {
    heading: 'No Open Positions That Match Your Skills?',
    subheading:
      "We're always looking for talented individuals to join our team. Send us your resume and we'll keep it on file for future opportunities.",
    cta_label: 'Get in Touch',
    cta_link: '/contact',
  },

  // ----------------------------------------------------------------- faq
  'faq.header': {
    heading: 'Frequently Asked Questions',
    subheading: 'Answers to common questions about working with us',
  },

  // ------------------------------------------------------------- contact
  'contact.header': {
    heading: 'Contact Us',
    subheading: 'Get in touch with our team',
    image_url: pexels(1181304),
    seo_title: 'Contact CryptDox - Get in Touch for Technology Solutions',
    seo_description:
      'Contact CryptDox for custom software development, AI solutions, cloud infrastructure, and media production services. Get in touch with our expert team today.',
  },
  'contact.intro': {
    heading: 'Get In Touch',
    subheading:
      "Have a question or want to work with us? We'd love to hear from you. Fill out the form or reach out through our contact information.",
  },
  'contact.form': { heading: 'Send Us a Message' },
};

export const defaultSection = (page: string, key: string): PageSection | undefined => {
  const d = SECTION_DEFAULTS[`${page}.${key}`];
  return d ? { page, section_key: key, ...d, items: d.items ?? [] } : undefined;
};
