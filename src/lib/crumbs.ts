import { create } from 'zustand';

/**
 * Readable names for URL segments the breadcrumbs cannot know (a blog or job
 * slug → its title). Detail pages register their title here.
 */
interface CrumbState {
  labels: Record<string, string>;
  setLabel: (segment: string, label: string) => void;
}

export const useCrumbs = create<CrumbState>((set) => ({
  labels: {},
  setLabel: (segment, label) =>
    set((s) => (s.labels[segment] === label ? s : { labels: { ...s.labels, [segment]: label } })),
}));
