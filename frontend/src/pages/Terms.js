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
    <Box bg="#FFD700" minH="calc(100vh - 140px)" py={{ base: 8, md: 12 }} px={4}>
      <Container maxW="container.md">
        <Box
          bg="white"
          p={{ base: 6, md: 10 }}
          borderRadius="2xl"
          boxShadow="0 10px 30px rgba(0,0,0,0.1)"
          border="2px solid"
          borderColor="#0078D4"
        >
          <VStack align="start" spacing={5}>
            <Heading as="h1" size="xl" color="#1A202C">
              {t('termsTitle')}
            </Heading>
            <Text fontSize="sm" color="gray.600">
              Last updated: December 2026
            </Text>

            <Box>
              <Heading as="h2" size="md" color="#1A202C" mb={2}>
                1. Intermediary Service
              </Heading>
              <Text color="gray.700">
                Garagefy operates as a free online quote-comparison intermediary in Luxembourg, helping vehicle owners
                collect body shop repair estimates from partner garages.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#1A202C" mb={2}>
                2. No Repair Contract with Garagefy
              </Heading>
              <Text color="gray.700">
                Garagefy does not perform vehicle repairs and is not a party to any repair agreement. Any repair
                contract is concluded directly between you and the body shop you choose.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#1A202C" mb={2}>
                3. No Obligation
              </Heading>
              <Text color="gray.700">
                Submitting a request through Garagefy is 100% free and carries no obligation to accept any quote
                received.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#1A202C" mb={2}>
                4. User Responsibility
              </Heading>
              <Text color="gray.700">
                You are responsible for providing accurate vehicle details (brand, VIN, license plate) and clear,
                truthful photos and descriptions of the damage so garages can provide reliable estimates.
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#1A202C" mb={2}>
                5. Contact
              </Heading>
              <Text color="gray.700">
                For questions regarding these Terms of Service, contact us at{' '}
                <Link href="mailto:info@garagefy.app" color="blue.600" textDecoration="underline">
                  info@garagefy.app
                </Link>.
              </Text>
            </Box>

            <Button as={RouterLink} to="/" bg="#0078D4" color="white" _hover={{ bg: '#0066B8' }} mt={2}>
              {t('legalBackHome')}
            </Button>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
};

export default Terms;
