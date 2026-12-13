import React from 'react';
import { ChakraProvider, Flex, Box } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import FixIt from './pages/FixIt';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Terms from './pages/Terms';
import Imprint from './pages/Imprint';
import NotFound from './pages/NotFound';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import theme from './theme';
import { LanguageProvider } from './i18n/LanguageContext';

function App() {
  return (
    <Router>
      <ChakraProvider theme={theme}>
        <LanguageProvider>
          <Flex direction="column" minH="100vh" bg="white">
            <Navbar />
            <Box flex="1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/fix-it" element={<FixIt />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/imprint" element={<Imprint />} />
                <Route path="/legal" element={<Imprint />} />
                <Route path="/impressum" element={<Imprint />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Box>
            <Footer />
          </Flex>
        </LanguageProvider>
      </ChakraProvider>
    </Router>
  );
}

export default App;
