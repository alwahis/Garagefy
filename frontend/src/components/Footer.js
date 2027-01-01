import React from 'react';
import { Box, Container, Flex, HStack, VStack, Link, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';

const Footer = () => {
  const { t } = useLanguage();
  const { garages } = useGarages();

  return (
    <Box
      as="footer"
      bg="white"
      color="ink.700"
      borderTop="1px solid"
      borderColor="ink.200"
      py={8}
      px={{ base: 4, md: 6 }}
      mt="auto"
    >
      <Container maxW="1120px" p={0}>
        <Flex
          direction={{ base: 'column', md: 'row' }}
          justify="space-between"
          align={{ base: 'flex-start', md: 'center' }}
          gap={6}
        >
          <VStack align="flex-start" spacing={1}>
            <Text fontSize="14px" color="ink.900" fontWeight="700">
              © {new Date().getFullYear()} Garagefy — Luxembourg
            </Text>
            <Text fontSize="13px" color="ink.600" maxW="440px" lineHeight="1.5">
              {t('footerTagline')}
            </Text>
          </VStack>

          <HStack spacing={{ base: 4, md: 6 }} flexWrap="wrap" align="center">
            <Link
              as={RouterLink}
              to="/garages"
              fontSize="14px"
              fontWeight="600"
              color="ink.700"
              _hover={{ color: 'brand.600', textDecoration: 'underline' }}
            >
              {t('navGarages')} ({garages.length})
            </Link>
            <Link
              as={RouterLink}
              to="/privacy"
              fontSize="14px"
              fontWeight="600"
              color="ink.700"
              _hover={{ color: 'brand.600', textDecoration: 'underline' }}
            >
              {t('footerPrivacy')}
            </Link>
            <Link
              as={RouterLink}
              to="/terms"
              fontSize="14px"
              fontWeight="600"
              color="ink.700"
              _hover={{ color: 'brand.600', textDecoration: 'underline' }}
            >
              {t('footerTerms')}
            </Link>
            <Link
              as={RouterLink}
              to="/imprint"
              fontSize="14px"
              fontWeight="600"
              color="ink.700"
              _hover={{ color: 'brand.600', textDecoration: 'underline' }}
            >
              {t('footerImprint')}
            </Link>
            <Link
              href="mailto:info@garagefy.app"
              fontSize="14px"
              fontWeight="600"
              color="ink.700"
              _hover={{ color: 'brand.600', textDecoration: 'underline' }}
            >
              {t('footerContact')}
            </Link>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
};

export default Footer;
