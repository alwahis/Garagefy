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
    <Box bg="ink.50" minH="calc(100vh - 64px)">
      <Box as="section" bg="sun.400" borderBottom="1px solid" borderColor="border.onYellow">
        <Container maxW="768px" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
          <Heading as="h1" textStyle="h1">
            {t('imprintTitle')}
          </Heading>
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
                Operator
              </Heading>
              <Text textStyle="body" color="ink.700" fontWeight="600">
                Garagefy — Luxembourg Body Shop Quote Comparison Platform
              </Text>
            </Box>

            <Box>
              <Heading as="h2" textStyle="h3" mb={2}>
                Contact
              </Heading>
              <Text textStyle="body" color="ink.700">
                Email:{' '}
                <Link href="mailto:info@garagefy.app" color="brand.600" fontWeight="600" textDecoration="underline">
                  info@garagefy.app
                </Link>
              </Text>
              <Text textStyle="body" color="ink.700">
                Website:{' '}
                <Link href="https://garagefy.app" isExternal color="brand.600" fontWeight="600" textDecoration="underline">
                  https://garagefy.app
                </Link>
              </Text>
            </Box>

            <Box>
              <Heading as="h2" textStyle="h3" mb={2}>
                Jurisdiction
              </Heading>
              <Text textStyle="body" color="ink.700">
                Grand Duchy of Luxembourg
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

export default Imprint;
