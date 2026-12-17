import React from 'react';
import { Box, Container, Flex, HStack, Link, Text } from '@chakra-ui/react';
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
      color="#475569"
      borderTop="1px solid"
      borderColor="rgba(13, 31, 68, 0.10)"
      py={6}
      px={4}
      mt="auto"
    >
      <Container maxW="container.xl">
        <Flex
          direction={{ base: 'column', md: 'row' }}
          justify="space-between"
          align="center"
          gap={4}
        >
          <Text fontSize="sm" color="#0D1F44" fontWeight="600" textAlign="center">
            © {new Date().getFullYear()} Garagefy — Luxembourg
          </Text>

          <HStack spacing={{ base: 4, md: 6 }} flexWrap="wrap" justify="center">
            <Link
              as={RouterLink}
              to="/garages"
              fontSize="sm"
              fontWeight="500"
              color="#475569"
              _hover={{ color: '#0B5ED7', textDecoration: 'underline' }}
            >
              {t('navGarages')} ({garages.length})
            </Link>
            <Link
              as={RouterLink}
              to="/privacy"
              fontSize="sm"
              fontWeight="500"
              color="#475569"
              _hover={{ color: '#0B5ED7', textDecoration: 'underline' }}
            >
              {t('footerPrivacy')}
            </Link>
            <Link
              as={RouterLink}
              to="/terms"
              fontSize="sm"
              fontWeight="500"
              color="#475569"
              _hover={{ color: '#0B5ED7', textDecoration: 'underline' }}
            >
              {t('footerTerms')}
            </Link>
            <Link
              as={RouterLink}
              to="/imprint"
              fontSize="sm"
              fontWeight="500"
              color="#475569"
              _hover={{ color: '#0B5ED7', textDecoration: 'underline' }}
            >
              {t('footerImprint')}
            </Link>
            <Link
              href="mailto:info@garagefy.app"
              fontSize="sm"
              fontWeight="500"
              color="#475569"
              _hover={{ color: '#0B5ED7', textDecoration: 'underline' }}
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
