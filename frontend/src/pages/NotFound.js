import React from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

const NotFound = () => {
  const { t } = useLanguage();

  return (
    <Box bg="#F8FAFC" minH="calc(100vh - 140px)" py={{ base: 12, md: 20 }} px={4}>
      <Container maxW="container.md">
        <Box
          bg="white"
          p={{ base: 8, md: 12 }}
          borderRadius="2xl"
          boxShadow="0 10px 30px rgba(15, 23, 42, 0.06)"
          border="1px solid"
          borderColor="#E2E8F0"
          textAlign="center"
        >
          <VStack spacing={5}>
            <Heading as="h1" fontSize={{ base: '5xl', md: '6xl' }} color="#EA580C" fontWeight="700">
              404
            </Heading>
            <Heading as="h2" size="lg" color="#0F172A">
              {t('notFoundTitle')}
            </Heading>
            <Text color="#475569" fontSize="md" maxW="md">
              {t('notFoundDesc')}
            </Text>
            <HStack spacing={4} pt={2} flexWrap="wrap" justify="center">
              <Button as={RouterLink} to="/" variant="primary" h="46px" px={6}>
                {t('notFoundHome')}
              </Button>
              <Button as={RouterLink} to="/garages" variant="outline" borderColor="#CBD5E1" color="#0F172A" h="46px" px={6}>
                {t('navGarages')}
              </Button>
            </HStack>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
};

export default NotFound;
