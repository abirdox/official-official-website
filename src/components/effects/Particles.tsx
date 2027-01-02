import { Suspense, lazy } from 'react';
import { useTheme } from '../../lib/theme';
import type { ParticleFieldProps } from './ParticleField';

// The canvas code loads in its own chunk, after first paint.
const ParticleField = lazy(() => import('./ParticleField'));

/** Lazy, theme-aware particle network. Decorative: pointer-events none, aria-hidden. */
const Particles = (props: Omit<ParticleFieldProps, 'light'> & { forceDark?: boolean }) => {
  const { theme } = useTheme();
  const { forceDark, ...rest } = props;
  return (
    <Suspense fallback={null}>
      <ParticleField {...rest} light={!forceDark && theme === 'light'} />
    </Suspense>
  );
};

export default Particles;
