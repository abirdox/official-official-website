import { BrowserRouter as Router } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import AppRoutes from './routes';
import { Toaster } from './components/ui/Toaster';
import { SiteProvider } from './lib/SiteProvider';
import { ThemeProvider } from './lib/theme';

function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <SiteProvider>
          <Router>
            <AppRoutes />
            <Toaster />
          </Router>
        </SiteProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
