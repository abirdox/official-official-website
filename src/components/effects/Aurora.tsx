/**
 * CSS-only aurora: slow-drifting, heavily blurred brand blobs. Decorative and non-interactive.
 * Stronger in dark mode, softer in light; frozen under prefers-reduced-motion (see index.css).
 */
const Aurora = ({ className = '', intensity = 'normal' }: { className?: string; intensity?: 'normal' | 'subtle' }) => {
  const dim = intensity === 'subtle';
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div
        className={`aurora-blob animate-aurora -top-24 -left-16 h-[26rem] w-[26rem] bg-brand-protoss ${
          dim ? 'opacity-[0.14] dark:opacity-20' : 'opacity-20 dark:opacity-30'
        }`}
      />
      <div
        className={`aurora-blob animate-aurora-slow top-1/4 -right-24 h-[30rem] w-[30rem] bg-brand-periwinkle ${
          dim ? 'opacity-[0.14] dark:opacity-[0.18]' : 'opacity-20 dark:opacity-25'
        }`}
      />
      <div
        className={`aurora-blob animate-aurora -bottom-32 left-1/3 h-[24rem] w-[34rem] bg-brand-mazarine ${
          dim ? 'opacity-[0.08] dark:opacity-30' : 'opacity-[0.12] dark:opacity-50'
        }`}
        style={{ animationDelay: '-8s' }}
      />
    </div>
  );
};

export default Aurora;
