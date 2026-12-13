import React from 'react';
import { Box, Container, Flex, HStack, Link, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();

  return (
    <Box
      as="footer"
      bg="white"
      borderTop="1px solid"
      borderColor="gray.200"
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
          <Text fontSize="sm" color="gray.700" fontWeight="medium" textAlign="center">
            © {new Date().getFullYear()} Garagefy — Luxembourg
          </Text>
          <HStack spacing={{ base: 4, md: 6 }} flexWrap="wrap" justify="center">
            <Link as={RouterLink} to="/privacy" fontSize="sm" color="gray.700" _hover={{ color: '#0078D4', textDecoration: 'underline' }}>
              {t('footerPrivacy')}
            </Link>
            <Link as={RouterLink} to="/terms" fontSize="sm" color="gray.700" _hover={{ color: '#0078D4', textDecoration: 'underline' }}>
              {t('footerTerms')}
            </Link>
            <Link as={RouterLink} to="/imprint" fontSize="sm" color="gray.700" _hover={{ color: '#0078D4', textDecoration: 'underline' }}>
              {t('footerImprint')}
            </Link>
            <Link href="mailto:info@garagefy.app" fontSize="sm" color="gray.700" _hover={{ color: '#0078D4', textDecoration: 'underline' }}>
              {t('footerContact')}
            </Link>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
};

export default Footer;
