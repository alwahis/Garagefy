import React from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  UnorderedList,
  ListItem,
  Link,
  Button,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

const PrivacyPolicy = () => {
  const { t } = useLanguage();

  return (
    <Box className="garagefy-yellow-canvas" minH="calc(100vh - 64px)" py={{ base: 8, md: 12 }} px={4}>
      <Container maxW="container.md">
        <Box
          className="garagefy-card"
          p={{ base: 6, md: 10 }}
          borderRadius="2xl"
          borderTop="4px solid #0B5ED7"
        >
          <VStack align="start" spacing={5}>
            <Heading as="h1" size="xl" color="#0D1F44">
              {t('privacyTitle')}
            </Heading>
            <Text fontSize="sm" color="#64748B">
              Last updated: December 2026
            </Text>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                1. Data Controller
              </Heading>
              <Text color="#475569">
                Garagefy — Luxembourg. For any privacy-related questions or requests, please contact us at{' '}
                <Link href="mailto:info@garagefy.app" color="#0B5ED7" textDecoration="underline">
                  info@garagefy.app
                </Link>.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                2. Personal Data We Collect
              </Heading>
              <Text color="#475569" mb={2}>
                When you submit a repair quote request on Garagefy, we collect the following information:
              </Text>
              <UnorderedList spacing={1} pl={4} color="#475569">
                <ListItem>Full name and email address</ListItem>
                <ListItem>Optional phone number</ListItem>
                <ListItem>Vehicle details: car brand, Vehicle Identification Number (VIN), and license plate number</ListItem>
                <ListItem>Damage description notes and uploaded photos of the vehicle damage</ListItem>
              </UnorderedList>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                3. Purpose of Processing &amp; Privacy Shield
              </Heading>
              <Text color="#475569">
                Your data is used strictly to obtain body repair quotes on your behalf. To protect your privacy, your
                personal contact details (name, email address, and phone number) are <strong>never</strong> shared with
                garages when we request quotes. Garages only receive vehicle details, damage descriptions, and damage
                photos needed to prepare an estimate.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                4. Third-Party Service Providers (Processors)
              </Heading>
              <Text color="#475569" mb={2}>
                We rely on trusted infrastructure providers to operate the platform:
              </Text>
              <UnorderedList spacing={1} pl={4} color="#475569">
                <ListItem>Netlify — frontend web hosting</ListItem>
                <ListItem>Render — backend API hosting</ListItem>
                <ListItem>Baserow — database storage for quote requests</ListItem>
                <ListItem>Cloudinary — image hosting and delivery (CDN) for damage photos</ListItem>
                <ListItem>Resend — transactional email delivery</ListItem>
                <ListItem>Cloudflare Web Analytics — cookieless, privacy-first site traffic analytics</ListItem>
              </UnorderedList>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                5. Data Retention &amp; Your GDPR Rights
              </Heading>
              <Text color="#475569" mb={2}>
                We retain your request data only for as long as necessary to provide quote comparisons and follow up on
                your inquiry. Under the EU General Data Protection Regulation (GDPR), you have the right to access,
                rectify, or request deletion of your personal data at any time by emailing{' '}
                <Link href="mailto:info@garagefy.app" color="#0B5ED7" textDecoration="underline">
                  info@garagefy.app
                </Link>.
              </Text>
              <Text color="#475569">
                Garagefy does not use advertising or third-party tracking cookies.
              </Text>
            </Box>

            <Button as={RouterLink} to="/" variant="primary" mt={2}>
              {t('legalBackHome')}
            </Button>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
};

export default PrivacyPolicy;
