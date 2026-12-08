import { Box } from '@chakra-ui/react';
import { Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { EnterprisePage } from './features/enterprise/EnterprisePage';
import { LandingPage } from './features/landing/LandingPage';
import { AppDashboardPage } from './features/modes/AppDashboardPage';
import { PricingPage } from './features/pricing/PricingPage';

export function App() {
  return (
    <Box minH="100dvh" display="flex" flexDirection="column">
      <Navbar />
      <Box as="main" flex={1}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/enterprise" element={<EnterprisePage />} />
          <Route path="/app" element={<AppDashboardPage />} />
        </Routes>
      </Box>
      <Footer />
    </Box>
  );
}
