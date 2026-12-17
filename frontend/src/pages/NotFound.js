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
    <Box className="garagefy-yellow-canvas" minH="calc(100vh - 64px)" py={{ base: 12, md: 20 }} px={4}>
      <Container maxW="container.md">
        <Box
          className="garagefy-card"
          p={{ base: 8, md: 12 }}
          borderRadius="2xl"
          borderTop="4px solid #0B5ED7"
          textAlign="center"
        >
          <VStack spacing={5}>
            <Heading as="h1" fontSize={{ base: '5xl', md: '6xl' }} color="#0B5ED7" fontWeight="800">
              404
            </Heading>
            <Heading as="h2" size="lg" color="#0D1F44">
              {t('notFoundTitle')}
            </Heading>
            <Text color="#475569" fontSize="md" maxW="md">
              {t('notFoundDesc')}
            </Text>
            <HStack spacing={4} pt={2} flexWrap="wrap" justify="center">
              <Button as={RouterLink} to="/" variant="primary" h="46px" px={6}>
                {t('notFoundHome')}
              </Button>
              <Button as={RouterLink} to="/garages" variant="outline" h="46px" px={6}>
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
