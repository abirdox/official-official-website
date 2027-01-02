import { BrowserRouter as Router } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';
import AppRoutes from './routes';
import { Toaster } from './components/ui/Toaster';
import { SiteProvider } from './lib/SiteProvider';
import { ThemeProvider } from './lib/theme';

function App() {
  return (
    <HelmetProvider>
      {/* Honour the OS "reduce motion" setting for every framer-motion animation. */}
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <SiteProvider>
            <Router>
              <AppRoutes />
              <Toaster />
            </Router>
          </SiteProvider>
        </ThemeProvider>
      </MotionConfig>
    </HelmetProvider>
  );
}

export default App;
