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

const Imprint = () => {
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
              {t('imprintTitle')}
            </Heading>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                Operator
              </Heading>
              <Text color="#475569" fontWeight="600">
                Garagefy — Luxembourg Body Shop Quote Comparison Platform
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                Contact
              </Heading>
              <Text color="#475569">
                Email:{' '}
                <Link href="mailto:info@garagefy.app" color="#0B5ED7" textDecoration="underline">
                  info@garagefy.app
                </Link>
              </Text>
              <Text color="#475569">
                Website:{' '}
                <Link href="https://garagefy.app" isExternal color="#0B5ED7" textDecoration="underline">
                  https://garagefy.app
                </Link>
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#0D1F44" mb={2}>
                Jurisdiction
              </Heading>
              <Text color="#475569">
                Grand Duchy of Luxembourg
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

export default Imprint;
