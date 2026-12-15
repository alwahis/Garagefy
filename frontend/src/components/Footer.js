import React from 'react';
import { Box, Container, SimpleGrid, VStack, HStack, Link, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();

  return (
    <Box
      as="footer"
      bg="#0F213D"
      color="#CBD5E1"
      borderTop="1px solid"
      borderColor="#1B3154"
      py={10}
      px={4}
      mt="auto"
    >
      <Container maxW="container.xl">
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8} pb={8}>
          <VStack align="start" spacing={3}>
            <Text fontFamily="heading" fontWeight="800" fontSize="xl" color="white" letterSpacing="-0.03em">
              Garage<Box as="span" color="#60A5FA">fy</Box>
            </Text>
            <Text fontSize="sm" color="#94A3B8" maxW="340px" lineHeight="1.6">
              {t('footerTagline')}
            </Text>
          </VStack>

          <VStack align="start" spacing={2}>
            <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.06em" color="#94A3B8" mb={1}>
              {t('footerMarketplace')}
            </Text>
            <Link as={RouterLink} to="/" fontSize="sm" color="#E2E8F0" _hover={{ color: 'white' }}>
              {t('navHome')}
            </Link>
            <Link as={RouterLink} to="/garages" fontSize="sm" color="#E2E8F0" _hover={{ color: 'white' }}>
              {t('navGarages')}
            </Link>
            <Link as={RouterLink} to="/fix-it" fontSize="sm" color="#E2E8F0" _hover={{ color: 'white' }}>
              {t('navGetQuotes')}
            </Link>
          </VStack>

          <VStack align="start" spacing={2}>
            <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.06em" color="#94A3B8" mb={1}>
              {t('footerLegal')}
            </Text>
            <Link as={RouterLink} to="/privacy" fontSize="sm" color="#E2E8F0" _hover={{ color: 'white' }}>
              {t('footerPrivacy')}
            </Link>
            <Link as={RouterLink} to="/terms" fontSize="sm" color="#E2E8F0" _hover={{ color: 'white' }}>
              {t('footerTerms')}
            </Link>
            <Link as={RouterLink} to="/imprint" fontSize="sm" color="#E2E8F0" _hover={{ color: 'white' }}>
              {t('footerImprint')}
            </Link>
            <Link href="mailto:info@garagefy.app" fontSize="sm" color="#E2E8F0" _hover={{ color: 'white' }}>
              {t('footerContact')}: info@garagefy.app
            </Link>
          </VStack>
        </SimpleGrid>

        <Box borderTop="1px solid" borderColor="#1B3154" pt={5}>
          <HStack justify="space-between" flexWrap="wrap" gap={2}>
            <Text fontSize="xs" color="#8B9BB0">
              © {new Date().getFullYear()} Garagefy — Luxembourg
            </Text>
            <Text fontSize="xs" color="#8B9BB0">
              LU · BE · FR · DE
            </Text>
          </HStack>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
