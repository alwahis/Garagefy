import React from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  Link,
  Button,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

const Terms = () => {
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
              {t('termsTitle')}
            </Heading>
            <Text fontSize="sm" color="#64748B">
              Last updated: December 2026
            </Text>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                1. Intermediary Service
              </Heading>
              <Text color="#475569">
                Garagefy operates as a free online quote-comparison intermediary in Luxembourg, helping vehicle owners
                collect body shop repair estimates from partner garages.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                2. No Repair Contract with Garagefy
              </Heading>
              <Text color="#475569">
                Garagefy does not perform vehicle repairs and is not a party to any repair agreement. Any repair
                contract is concluded directly between you and the body shop you choose.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                3. No Obligation
              </Heading>
              <Text color="#475569">
                Submitting a request through Garagefy is 100% free and carries no obligation to accept any quote
                received.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                4. Quote Turnaround Timeframe (Business Days)
              </Heading>
              <Text color="#475569">
                The estimated 48-hour (2 business days) quote turnaround timeframe is calculated exclusively in
                business days (Monday to Friday), excluding weekends (Saturday and Sunday) and official Luxembourg
                public holidays. If you submit a request during a weekend or a public holiday, the 48-hour timeframe
                begins on the next business day.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                5. User Responsibility
              </Heading>
              <Text color="#475569">
                You are responsible for providing accurate vehicle details (brand, VIN, license plate) and clear,
                truthful photos and descriptions of the damage so garages can provide reliable estimates.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                6. Contact
              </Heading>
              <Text color="#475569">
                For questions regarding these Terms of Service, contact us at{' '}
                <Link href="mailto:info@garagefy.app" color="#0B5ED7" textDecoration="underline">
                  info@garagefy.app
                </Link>.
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

export default Terms;
