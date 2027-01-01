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
    <Box bg="ink.50" minH="calc(100vh - 64px)" py={{ base: 12, md: 20 }} px={{ base: 4, md: 6 }}>
      <Container maxW="768px" p={0}>
        <Box
          bg="white"
          border="1px solid"
          borderColor="ink.200"
          borderTop="4px solid"
          borderTopColor="brand.600"
          p={{ base: 8, md: 12 }}
          borderRadius="2xl"
          textAlign="center"
        >
          <VStack spacing={6}>
            <Heading as="h1" fontSize={{ base: '48px', md: '64px' }} color="brand.600" fontWeight="800" lineHeight="1">
              404
            </Heading>
            <Heading as="h2" textStyle="h2">
              {t('notFoundTitle')}
            </Heading>
            <Text textStyle="body" color="ink.700" maxW="480px">
              {t('notFoundDesc')}
            </Text>
            <HStack spacing={4} pt={2} flexWrap="wrap" justify="center">
              <Button as={RouterLink} to="/" variant="primary" size="md">
                {t('notFoundHome')}
              </Button>
              <Button as={RouterLink} to="/garages" variant="outline" size="md">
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
