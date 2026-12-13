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
    <Box bg="#FFD700" minH="calc(100vh - 140px)" py={{ base: 12, md: 20 }} px={4}>
      <Container maxW="container.md">
        <Box
          bg="white"
          p={{ base: 8, md: 12 }}
          borderRadius="2xl"
          boxShadow="0 10px 30px rgba(0,0,0,0.1)"
          border="2px solid"
          borderColor="#0078D4"
          textAlign="center"
        >
          <VStack spacing={5}>
            <Heading as="h1" fontSize={{ base: '5xl', md: '6xl' }} color="#0078D4" fontWeight="black">
              404
            </Heading>
            <Heading as="h2" size="lg" color="#1A202C">
              {t('notFoundTitle')}
            </Heading>
            <Text color="gray.700" fontSize="md" maxW="md">
              {t('notFoundDesc')}
            </Text>
            <HStack spacing={4} pt={2} flexWrap="wrap" justify="center">
              <Button as={RouterLink} to="/" bg="#0078D4" color="white" _hover={{ bg: '#0066B8' }}>
                {t('notFoundHome')}
              </Button>
              <Button as={RouterLink} to="/fix-it" variant="outline" borderColor="#0078D4" color="#0078D4">
                {t('notFoundFixIt')}
              </Button>
            </HStack>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
};

export default NotFound;
