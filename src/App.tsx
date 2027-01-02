import { BrowserRouter as Router } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import AppRoutes from './routes';
import { Toaster } from './components/ui/Toaster';
import { SiteProvider } from './lib/SiteProvider';

function App() {
  return (
    <HelmetProvider>
      <SiteProvider>
        <Router>
          <AppRoutes />
          <Toaster />
        </Router>
      </SiteProvider>
    </HelmetProvider>
  );
}

export default App;