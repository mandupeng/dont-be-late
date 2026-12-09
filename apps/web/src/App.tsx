import { Box } from '@chakra-ui/react';
import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { EnterprisePage } from './features/enterprise/EnterprisePage';
import { LandingPage } from './features/landing/LandingPage';
import { PrivacyPage } from './features/legal/PrivacyPage';
import { TermsPage } from './features/legal/TermsPage';
import { AppDashboardPage } from './features/modes/AppDashboardPage';
import { PricingPage } from './features/pricing/PricingPage';
import { initGA, trackPageView } from './lib/analytics';
import { useAppStore } from './stores/useAppStore';

export function App() {
  const location = useLocation();

  const colorMode = useAppStore((s) => s.colorMode);

  useEffect(() => {
    initGA();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', colorMode);
  }, [colorMode]);

  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
    const isEnterprise =
      location.pathname.startsWith('/enterprise') || location.search.includes('mode=enterprise');
    document.documentElement.setAttribute('data-mode', isEnterprise ? 'enterprise' : 'personal');
  }, [location.pathname, location.search]);

  return (
    <Box minH="100dvh" display="flex" flexDirection="column">
      <Navbar />
      <Box as="main" flex={1}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/enterprise" element={<EnterprisePage />} />
          <Route path="/app" element={<AppDashboardPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
        </Routes>
      </Box>
      <Footer />
      <CookieConsentBanner />
    </Box>
  );
}
