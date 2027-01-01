import React from 'react';
import {
  Box,
  Flex,
  HStack,
  VStack,
  Link,
  Container,
  Icon,
  Button,
  Text,
  Image,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerCloseButton,
  useDisclosure,
} from '@chakra-ui/react';
import { FiMenu, FiGlobe, FiChevronDown, FiArrowRight, FiMapPin, FiHome } from 'react-icons/fi';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';

const LANGUAGES = [
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'fr', short: 'FR', name: 'Français' },
  { code: 'de', short: 'DE', name: 'Deutsch' },
  { code: 'lb', short: 'LB', name: 'Lëtzebuergesch' },
];

const Navbar = () => {
  const { language, changeLanguage, t } = useLanguage();
  const { garages } = useGarages();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const location = useLocation();
  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <Box
      as="nav"
      bg="sun.400"
      color="ink.900"
      borderBottom="1px solid"
      borderColor="border.onYellow"
      position="sticky"
      top="0"
      zIndex="999"
    >
      <Container maxW="1120px" h="64px" px={{ base: 4, md: 6 }}>
        <Flex align="center" justify="space-between" h="100%" gap={4}>
          {/* Garagefy Brand Emblem + Wordmark */}
          <Link
            as={RouterLink}
            to="/"
            display="flex"
            alignItems="center"
            _hover={{ opacity: 0.85, textDecoration: 'none' }}
            flexShrink={0}
          >
            <Image
              src="/garagefy-logo.svg"
              alt="Garagefy"
              h={{ base: '32px', md: '32px' }}
              w="auto"
            />
          </Link>

          {/* Desktop Navigation Pills */}
          <HStack spacing={2} display={{ base: 'none', md: 'flex' }}>
            <Button
              as={RouterLink}
              to="/"
              variant="ghost"
              size="sm"
              px={4}
              borderRadius="full"
              color="ink.900"
              bg={isActive('/') ? 'rgba(17, 17, 17, 0.10)' : 'transparent'}
              fontWeight={isActive('/') ? '700' : '600'}
              aria-current={isActive('/') ? 'page' : undefined}
            >
              {t('navHome')}
            </Button>
            <Button
              as={RouterLink}
              to="/garages"
              variant="ghost"
              size="sm"
              px={4}
              borderRadius="full"
              color="ink.900"
              bg={isActive('/garages') ? 'rgba(17, 17, 17, 0.10)' : 'transparent'}
              fontWeight={isActive('/garages') ? '700' : '600'}
              aria-current={isActive('/garages') ? 'page' : undefined}
            >
              {t('navGarages')} ({garages.length})
            </Button>
          </HStack>

          {/* Right Controls: Language Selector, Primary Blue CTA, Mobile Menu */}
          <HStack spacing={2} flexShrink={0}>
            <Menu placement="bottom-end" isLazy>
              <MenuButton
                as={Button}
                size="sm"
                px={3}
                bg="white"
                color="ink.900"
                border="1.5px solid"
                borderColor="border.onYellow"
                borderRadius="xl"
                boxShadow="none"
                _hover={{ bg: 'sun.50', borderColor: 'brand.800' }}
                _active={{ bg: 'brand.50' }}
                leftIcon={<Icon as={FiGlobe} boxSize={4} color="brand.800" aria-hidden="true" />}
                rightIcon={<Icon as={FiChevronDown} boxSize={4} color="ink.700" aria-hidden="true" />}
                aria-label={t('navLanguage')}
              >
                <Text as="span" fontSize="12px" fontWeight="700" letterSpacing="0.04em">
                  {currentLang.short}
                </Text>
              </MenuButton>
              <MenuList
                bg="white"
                borderColor="ink.200"
                borderRadius="xl"
                color="ink.900"
                minW="192px"
                py={2}
                boxShadow="floating"
                zIndex={1500}
              >
                {LANGUAGES.map((lang) => (
                  <MenuItem
                    key={lang.code}
                    bg={lang.code === language ? 'brand.50' : 'transparent'}
                    color={lang.code === language ? 'brand.800' : 'ink.900'}
                    _hover={{ bg: 'ink.50' }}
                    onClick={() => changeLanguage(lang.code)}
                    fontSize="14px"
                    fontWeight={lang.code === language ? '700' : '500'}
                    justifyContent="space-between"
                    px={4}
                    py={2}
                  >
                    <Text as="span">{lang.name}</Text>
                    <Text as="span" fontSize="12px" color="ink.600" fontWeight="700">
                      {lang.short}
                    </Text>
                  </MenuItem>
                ))}
              </MenuList>
            </Menu>

            <Button
              as={RouterLink}
              to="/fix-it"
              variant="primary"
              size="sm"
              display={{ base: 'none', md: 'inline-flex' }}
              rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
            >
              {t('navGetQuotes')}
            </Button>

            <IconButton
              display={{ base: 'inline-flex', md: 'none' }}
              aria-label={t('navOpenMenu')}
              icon={<Icon as={FiMenu} boxSize={5} />}
              onClick={onOpen}
              h="40px"
              w="40px"
              minW="40px"
              bg="white"
              color="ink.900"
              border="1.5px solid"
              borderColor="border.onYellow"
              borderRadius="xl"
              boxShadow="none"
              _hover={{ bg: 'sun.50', borderColor: 'brand.800' }}
            />
          </HStack>
        </Flex>
      </Container>

      {/* Mobile Drawer */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay bg="rgba(17, 17, 17, 0.45)" />
        <DrawerContent bg="white" color="ink.900" borderTop="4px solid" borderColor="sun.400">
          <DrawerCloseButton aria-label={t('navCloseMenu')} size="lg" top={3} right={3} color="ink.900" />
          <DrawerHeader borderBottom="1px solid" borderColor="ink.200" py={4} px={6}>
            <Image src="/garagefy-logo.svg" alt="Garagefy" h="32px" w="auto" />
          </DrawerHeader>
          <DrawerBody p={6}>
            <VStack spacing={2} align="stretch">
              <Button
                as={RouterLink}
                to="/"
                onClick={onClose}
                justifyContent="flex-start"
                leftIcon={<Icon as={FiHome} boxSize={4} color={isActive('/') ? 'brand.800' : 'ink.700'} aria-hidden="true" />}
                size="md"
                px={4}
                bg={isActive('/') ? 'brand.50' : 'transparent'}
                color={isActive('/') ? 'brand.800' : 'ink.900'}
                fontWeight={isActive('/') ? '700' : '600'}
                _hover={{ bg: 'ink.50' }}
              >
                {t('navHome')}
              </Button>
              <Button
                as={RouterLink}
                to="/garages"
                onClick={onClose}
                justifyContent="space-between"
                leftIcon={<Icon as={FiMapPin} boxSize={4} color={isActive('/garages') ? 'brand.800' : 'ink.700'} aria-hidden="true" />}
                size="md"
                px={4}
                bg={isActive('/garages') ? 'brand.50' : 'transparent'}
                color={isActive('/garages') ? 'brand.800' : 'ink.900'}
                fontWeight={isActive('/garages') ? '700' : '600'}
                _hover={{ bg: 'ink.50' }}
              >
                <Text as="span" flex="1" textAlign="left">
                  {t('navGarages')}
                </Text>
                <Text
                  as="span"
                  fontSize="12px"
                  fontWeight="700"
                  color="brand.800"
                  bg="brand.50"
                  border="1px solid"
                  borderColor="brand.200"
                  px={2}
                  py={1}
                  borderRadius="full"
                  className="tabular-nums"
                >
                  {garages.length}
                </Text>
              </Button>
              <Box pt={4}>
                <Button
                  as={RouterLink}
                  to="/fix-it"
                  onClick={onClose}
                  variant="primary"
                  size="md"
                  w="100%"
                  rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
                >
                  {t('navGetQuotes')}
                </Button>
              </Box>
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
};

export default Navbar;
