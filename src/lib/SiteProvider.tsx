import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { EMPTY_SITE, loadSite, resolveSection, type SiteData } from './site';
import type { PageKey, PageSection } from './types';

interface SiteContextValue extends SiteData {
  section: (page: PageKey, key: string) => PageSection | undefined;
  /** The page's 'header' section (always present). */
  header: (page: PageKey) => PageSection;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export const SiteProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<SiteData | null>(null);

  useEffect(() => {
    let alive = true;
    loadSite()
      .catch(() => EMPTY_SITE)
      .then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, []);

  const value = useMemo<SiteContextValue | null>(() => {
    if (!data) return null;
    const section = (page: PageKey, key: string) => resolveSection(data, page, key);
    return {
      ...data,
      section,
      header: (page) => section(page, 'header') ?? { page, section_key: 'header', heading: '', items: [] },
    };
  }, [data]);

  if (!value) return <LoadingSpinner fullScreen />;
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
};

export const useSite = () => {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>');
  return ctx;
};
