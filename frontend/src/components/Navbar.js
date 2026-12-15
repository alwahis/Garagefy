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
      bg="white"
      color="#0F213D"
      borderBottom="1px solid"
      borderColor="#E2E7EE"
      position="sticky"
      top="0"
      zIndex="999"
    >
      <Container maxW="container.xl" py={3} px={{ base: 4, md: 6 }}>
        <Flex align="center" justify="space-between" gap={3}>
          {/* Crisp Architectural Brand Mark + Wordmark */}
          <Link
            as={RouterLink}
            to="/"
            display="flex"
            alignItems="center"
            gap={2.5}
            _hover={{ textDecoration: 'none', opacity: 0.9 }}
            flexShrink={0}
          >
            <Box
              w="34px"
              h="34px"
              borderRadius="lg"
              bg="#0F213D"
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4.5 13.8L6.5 8.8C6.9 7.8 7.8 7.2 8.9 7.2H15.1C16.2 7.2 17.1 7.8 17.5 8.8L19.5 13.8"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <rect x="3" y="13.5" width="18" height="4.5" rx="1.8" stroke="white" strokeWidth="2" />
                <circle cx="7.2" cy="18.2" r="1.4" fill="#38BDF8" />
                <circle cx="16.8" cy="18.2" r="1.4" fill="#38BDF8" />
              </svg>
            </Box>
            <Text
              fontFamily="heading"
              fontWeight="800"
              fontSize={{ base: 'lg', md: 'xl' }}
              letterSpacing="-0.03em"
              color="#0F213D"
            >
              Garage<Box as="span" color="#1B4FD8">fy</Box>
            </Text>
          </Link>

          {/* Desktop Links */}
          <HStack spacing={1.5} display={{ base: 'none', md: 'flex' }}>
            <Button
              as={RouterLink}
              to="/"
              variant="ghost"
              size="sm"
              h="38px"
              px={3.5}
              color={isActive('/') ? '#0F213D' : '#42526B'}
              bg={isActive('/') ? '#EFF2F6' : 'transparent'}
              fontWeight={isActive('/') ? '700' : '500'}
              _hover={{ color: '#0F213D', bg: '#EFF2F6' }}
            >
              {t('navHome')}
            </Button>
            <Button
              as={RouterLink}
              to="/garages"
              variant="ghost"
              size="sm"
              h="38px"
              px={3.5}
              color={isActive('/garages') ? '#0F213D' : '#42526B'}
              bg={isActive('/garages') ? '#EFF2F6' : 'transparent'}
              fontWeight={isActive('/garages') ? '700' : '500'}
              _hover={{ color: '#0F213D', bg: '#EFF2F6' }}
            >
              {t('navGarages')} ({garages.length})
            </Button>
          </HStack>

          {/* Right Controls: Language Menu + Primary Blue CTA + Mobile Drawer Trigger */}
          <HStack spacing={2.5} flexShrink={0}>
            <Menu placement="bottom-end" isLazy>
              <MenuButton
                as={Button}
                size="sm"
                h="40px"
                px={{ base: 2.5, md: 3 }}
                bg="white"
                color="#0F213D"
                border="1px solid"
                borderColor="#CBD5E1"
                _hover={{ bg: '#F6F7F9', borderColor: '#94A3B8' }}
                _active={{ bg: '#EFF2F6' }}
                leftIcon={<Icon as={FiGlobe} color="#1B4FD8" aria-hidden="true" />}
                rightIcon={<Icon as={FiChevronDown} color="#42526B" aria-hidden="true" />}
                aria-label={t('navLanguage')}
              >
                <Text as="span" fontSize="xs" fontWeight="700" letterSpacing="0.04em">
                  {currentLang.short}
                </Text>
              </MenuButton>
              <MenuList bg="white" borderColor="#E2E7EE" color="#0F213D" minW="180px" py={1.5} boxShadow="0 10px 30px rgba(15, 33, 61, 0.14)" zIndex={1500}>
                {LANGUAGES.map((lang) => (
                  <MenuItem
                    key={lang.code}
                    bg={lang.code === language ? '#EEF2FF' : 'transparent'}
                    color={lang.code === language ? '#1B4FD8' : '#0F213D'}
                    _hover={{ bg: '#F6F7F9' }}
                    onClick={() => changeLanguage(lang.code)}
                    fontSize="sm"
                    fontWeight={lang.code === language ? '700' : '500'}
                    justifyContent="space-between"
                  >
                    <Text as="span">{lang.name}</Text>
                    <Text as="span" fontSize="xs" color="#64748B" fontWeight="700">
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
              h="40px"
              px={4}
              display={{ base: 'none', md: 'inline-flex' }}
              rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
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
              bg="white"
              color="#0F213D"
              border="1px solid"
              borderColor="#CBD5E1"
              _hover={{ bg: '#F6F7F9' }}
            />
          </HStack>
        </Flex>
      </Container>

      {/* Clean Light Mobile Drawer */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent bg="white" color="#0F213D">
          <DrawerCloseButton aria-label={t('navCloseMenu')} size="lg" top={3} right={3} />
          <DrawerHeader borderBottom="1px solid #E2E7EE" fontFamily="heading" fontWeight="800">
            Garage<Box as="span" color="#1B4FD8">fy</Box>
          </DrawerHeader>
          <DrawerBody py={6}>
            <VStack spacing={2.5} align="stretch">
              <Button
                as={RouterLink}
                to="/"
                onClick={onClose}
                justifyContent="flex-start"
                leftIcon={<Icon as={FiHome} aria-hidden="true" />}
                h="48px"
                bg={isActive('/') ? '#EFF2F6' : 'transparent'}
                color="#0F213D"
                _hover={{ bg: '#F6F7F9' }}
              >
                {t('navHome')}
              </Button>
              <Button
                as={RouterLink}
                to="/garages"
                onClick={onClose}
                justifyContent="space-between"
                leftIcon={<Icon as={FiMapPin} aria-hidden="true" />}
                h="48px"
                bg={isActive('/garages') ? '#EFF2F6' : 'transparent'}
                color="#0F213D"
                _hover={{ bg: '#F6F7F9' }}
              >
                <Text as="span" flex="1" textAlign="left">
                  {t('navGarages')}
                </Text>
                <Text as="span" fontSize="xs" fontWeight="700" color="#1B4FD8" className="tabular-nums">
                  {garages.length}
                </Text>
              </Button>
              <Box pt={3}>
                <Button
                  as={RouterLink}
                  to="/fix-it"
                  onClick={onClose}
                  variant="primary"
                  w="100%"
                  h="50px"
                  rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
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
