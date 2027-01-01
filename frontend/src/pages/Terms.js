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
    <Box bg="ink.50" minH="calc(100vh - 64px)">
      <Box as="section" bg="sun.400" borderBottom="1px solid" borderColor="border.onYellow">
        <Container maxW="768px" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
          <VStack align="flex-start" spacing={2}>
            <Heading as="h1" textStyle="h1">
              {t('termsTitle')}
            </Heading>
            <Text fontSize="14px" fontWeight="600" color="ink.800">
              Last updated: December 2026
            </Text>
          </VStack>
        </Container>
      </Box>

      <Container maxW="768px" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
        <Box
          bg="white"
          border="1px solid"
          borderColor="ink.200"
          borderTop="4px solid"
          borderTopColor="brand.600"
          p={{ base: 6, md: 8 }}
          borderRadius="2xl"
        >
          <VStack align="flex-start" spacing={6}>
            <Box>
              <Heading as="h2" textStyle="h3" mb={2}>
                1. Intermediary Service
              </Heading>
              <Text textStyle="body" color="ink.700">
                Garagefy operates as a free online quote-comparison intermediary in Luxembourg, helping vehicle owners
                collect body shop repair estimates from partner garages.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" textStyle="h3" mb={2}>
                2. No Repair Contract with Garagefy
              </Heading>
              <Text textStyle="body" color="ink.700">
                Garagefy does not perform vehicle repairs and is not a party to any repair agreement. Any repair
                contract is concluded directly between you and the body shop you choose.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" textStyle="h3" mb={2}>
                3. No Obligation
              </Heading>
              <Text textStyle="body" color="ink.700">
                Submitting a request through Garagefy is 100% free and carries no obligation to accept any quote
                received.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" textStyle="h3" mb={2}>
                4. Quote Turnaround Timeframe (Business Days)
              </Heading>
              <Text textStyle="body" color="ink.700">
                The estimated 48-hour (2 business days) quote turnaround timeframe is calculated exclusively in
                business days (Monday to Friday), excluding weekends (Saturday and Sunday) and official Luxembourg
                public holidays. If you submit a request during a weekend or a public holiday, the 48-hour timeframe
                begins on the next business day.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" textStyle="h3" mb={2}>
                5. User Responsibility
              </Heading>
              <Text textStyle="body" color="ink.700">
                You are responsible for providing accurate vehicle details (brand, VIN, license plate) and clear,
                truthful photos and descriptions of the damage so garages can provide reliable estimates.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" textStyle="h3" mb={2}>
                6. Contact
              </Heading>
              <Text textStyle="body" color="ink.700">
                For questions regarding these Terms of Service, contact us at{' '}
                <Link href="mailto:info@garagefy.app" color="brand.600" fontWeight="600" textDecoration="underline">
                  info@garagefy.app
                </Link>.
              </Text>
            </Box>

            <Button as={RouterLink} to="/" variant="primary" size="md">
              {t('legalBackHome')}
            </Button>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
};

export default Terms;
