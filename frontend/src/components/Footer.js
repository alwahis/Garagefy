import React from 'react';
import { Box, Container, SimpleGrid, VStack, HStack, Link, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();

  return (
    <Box
      as="footer"
      bg="#0B1120"
      color="gray.300"
      borderTop="1px solid"
      borderColor="#1E293B"
      py={10}
      px={4}
      mt="auto"
    >
      <Container maxW="container.xl">
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8} pb={8}>
          <VStack align="start" spacing={3}>
            <Text fontFamily="heading" fontWeight="700" fontSize="xl" color="white">
              Garage<Box as="span" color="#FB923C">fy</Box>
            </Text>
            <Text fontSize="sm" color="gray.400" maxW="320px" lineHeight="1.6">
              {t('footerTagline')}
            </Text>
          </VStack>

          <VStack align="start" spacing={2}>
            <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em" color="gray.400" mb={1}>
              {t('footerMarketplace')}
            </Text>
            <Link as={RouterLink} to="/" fontSize="sm" color="gray.300" _hover={{ color: 'white' }}>
              {t('navHome')}
            </Link>
            <Link as={RouterLink} to="/garages" fontSize="sm" color="gray.300" _hover={{ color: 'white' }}>
              {t('navGarages')}
            </Link>
            <Link as={RouterLink} to="/fix-it" fontSize="sm" color="gray.300" _hover={{ color: 'white' }}>
              {t('navGetQuotes')}
            </Link>
          </VStack>

          <VStack align="start" spacing={2}>
            <Text fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em" color="gray.400" mb={1}>
              {t('footerLegal')}
            </Text>
            <Link as={RouterLink} to="/privacy" fontSize="sm" color="gray.300" _hover={{ color: 'white' }}>
              {t('footerPrivacy')}
            </Link>
            <Link as={RouterLink} to="/terms" fontSize="sm" color="gray.300" _hover={{ color: 'white' }}>
              {t('footerTerms')}
            </Link>
            <Link as={RouterLink} to="/imprint" fontSize="sm" color="gray.300" _hover={{ color: 'white' }}>
              {t('footerImprint')}
            </Link>
            <Link href="mailto:info@garagefy.app" fontSize="sm" color="gray.300" _hover={{ color: 'white' }}>
              {t('footerContact')}: info@garagefy.app
            </Link>
          </VStack>
        </SimpleGrid>

        <Box borderTop="1px solid" borderColor="#1E293B" pt={5}>
          <HStack justify="space-between" flexWrap="wrap" gap={2}>
            <Text fontSize="xs" color="gray.500">
              © {new Date().getFullYear()} Garagefy — Luxembourg
            </Text>
            <Text fontSize="xs" color="gray.500">
              LU · BE · FR · DE
            </Text>
          </HStack>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
