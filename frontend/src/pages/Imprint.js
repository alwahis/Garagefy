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
              {t('imprintTitle')}
            </Heading>

            <Box>
              <Heading as="h2" size="md" color="#1A202C" mb={2}>
                Operator
              </Heading>
              <Text color="gray.700" fontWeight="semibold">
                Garagefy — Luxembourg Body Shop Quote Comparison Platform
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#1A202C" mb={2}>
                Contact
              </Heading>
              <Text color="gray.700">
                Email:{' '}
                <Link href="mailto:info@garagefy.app" color="blue.600" textDecoration="underline">
                  info@garagefy.app
                </Link>
              </Text>
              <Text color="gray.700">
                Website:{' '}
                <Link href="https://garagefy.app" isExternal color="blue.600" textDecoration="underline">
                  https://garagefy.app
                </Link>
              </Text>
            </Box>

            <Box>
              <Heading as="h2" size="md" color="#1A202C" mb={2}>
                Jurisdiction
              </Heading>
              <Text color="gray.700">
                Grand Duchy of Luxembourg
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

export default Imprint;
