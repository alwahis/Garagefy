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
  Badge,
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
      bg="rgba(11, 17, 32, 0.94)"
      backdropFilter="blur(12px)"
      color="white"
      borderBottom="1px solid"
      borderColor="rgba(148, 163, 184, 0.16)"
      position="sticky"
      top="0"
      zIndex="999"
    >
      <Container maxW="container.xl" py={3} px={{ base: 4, md: 6 }}>
        <Flex align="center" justify="space-between" gap={3}>
          {/* Crisp SVG Brand Mark + Wordmark */}
          <Link
            as={RouterLink}
            to="/"
            display="flex"
            alignItems="center"
            gap={2.5}
            _hover={{ textDecoration: 'none', opacity: 0.92 }}
            flexShrink={0}
          >
            <Box
              w="36px"
              h="36px"
              borderRadius="xl"
              bg="linear-gradient(135deg, #EA580C 0%, #F97316 100%)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              boxShadow="0 4px 14px rgba(234, 88, 12, 0.4)"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 14L6.2 8.5C6.6 7.5 7.6 6.8 8.7 6.8H15.3C16.4 6.8 17.4 7.5 17.8 8.5L20 14"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <rect x="3" y="13.5" width="18" height="4.5" rx="2" stroke="white" strokeWidth="2" />
                <circle cx="7" cy="18.5" r="1.5" fill="white" />
                <circle cx="17" cy="18.5" r="1.5" fill="white" />
              </svg>
            </Box>
            <Text
              fontFamily="heading"
              fontWeight="700"
              fontSize={{ base: 'lg', md: 'xl' }}
              letterSpacing="-0.03em"
              color="white"
            >
              Garage<Box as="span" color="#FB923C">fy</Box>
            </Text>
          </Link>

          {/* Desktop Center Nav Links */}
          <HStack spacing={2} display={{ base: 'none', md: 'flex' }}>
            <Button
              as={RouterLink}
              to="/"
              variant="ghost"
              size="sm"
              color={isActive('/') ? 'white' : 'gray.300'}
              bg={isActive('/') ? 'rgba(255, 255, 255, 0.1)' : 'transparent'}
              _hover={{ color: 'white', bg: 'rgba(255, 255, 255, 0.08)' }}
            >
              {t('navHome')}
            </Button>
            <Button
              as={RouterLink}
              to="/garages"
              variant="ghost"
              size="sm"
              color={isActive('/garages') ? 'white' : 'gray.300'}
              bg={isActive('/garages') ? 'rgba(255, 255, 255, 0.1)' : 'transparent'}
              _hover={{ color: 'white', bg: 'rgba(255, 255, 255, 0.08)' }}
              rightIcon={
                <Badge
                  bg="rgba(234, 88, 12, 0.22)"
                  color="#FB923C"
                  borderRadius="full"
                  px={2}
                  py={0.5}
                  fontSize="xs"
                >
                  {garages.length}
                </Badge>
              }
            >
              {t('navGarages')}
            </Button>
          </HStack>

          {/* Right Controls: Language Menu + CTA + Mobile Menu Button */}
          <HStack spacing={2.5} flexShrink={0}>
            <Menu placement="bottom-end" isLazy>
              <MenuButton
                as={Button}
                size="sm"
                h="40px"
                px={{ base: 2.5, md: 3 }}
                bg="rgba(255, 255, 255, 0.07)"
                color="white"
                border="1px solid"
                borderColor="rgba(148, 163, 184, 0.25)"
                _hover={{ bg: 'rgba(255, 255, 255, 0.14)' }}
                _active={{ bg: 'rgba(255, 255, 255, 0.18)' }}
                leftIcon={<Icon as={FiGlobe} color="#38BDF8" aria-hidden="true" />}
                rightIcon={<Icon as={FiChevronDown} aria-hidden="true" />}
                aria-label={t('navLanguage')}
              >
                <Text as="span" fontSize="xs" fontWeight="700" letterSpacing="0.04em">
                  {currentLang.short}
                </Text>
              </MenuButton>
              <MenuList bg="#111827" borderColor="#1E293B" color="white" minW="175px" py={1.5} zIndex={1500}>
                {LANGUAGES.map((lang) => (
                  <MenuItem
                    key={lang.code}
                    bg={lang.code === language ? 'rgba(234, 88, 12, 0.2)' : 'transparent'}
                    _hover={{ bg: 'rgba(255, 255, 255, 0.08)' }}
                    onClick={() => changeLanguage(lang.code)}
                    fontSize="sm"
                    fontWeight={lang.code === language ? '700' : '500'}
                    justifyContent="space-between"
                  >
                    <Text as="span">{lang.name}</Text>
                    <Badge
                      bg="rgba(148, 163, 184, 0.2)"
                      color={lang.code === language ? '#FB923C' : 'gray.300'}
                      fontSize="10px"
                    >
                      {lang.short}
                    </Badge>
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
              bg="rgba(255, 255, 255, 0.07)"
              color="white"
              border="1px solid"
              borderColor="rgba(148, 163, 184, 0.25)"
              _hover={{ bg: 'rgba(255, 255, 255, 0.14)' }}
            />
          </HStack>
        </Flex>
      </Container>

      {/* Mobile Drawer */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay />
        <DrawerContent bg="#0B1120" color="white" borderLeft="1px solid #1E293B">
          <DrawerCloseButton aria-label={t('navCloseMenu')} size="lg" top={3} right={3} />
          <DrawerHeader borderBottom="1px solid #1E293B" fontFamily="heading">
            Garage<Box as="span" color="#FB923C">fy</Box>
          </DrawerHeader>
          <DrawerBody py={6}>
            <VStack spacing={3} align="stretch">
              <Button
                as={RouterLink}
                to="/"
                onClick={onClose}
                justifyContent="flex-start"
                leftIcon={<Icon as={FiHome} aria-hidden="true" />}
                h="48px"
                bg={isActive('/') ? 'rgba(255,255,255,0.1)' : 'transparent'}
                color="white"
                _hover={{ bg: 'rgba(255,255,255,0.08)' }}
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
                bg={isActive('/garages') ? 'rgba(255,255,255,0.1)' : 'transparent'}
                color="white"
                _hover={{ bg: 'rgba(255,255,255,0.08)' }}
              >
                <Text as="span" flex="1" textAlign="left">
                  {t('navGarages')}
                </Text>
                <Badge bg="rgba(234, 88, 12, 0.22)" color="#FB923C" borderRadius="full" px={2}>
                  {garages.length}
                </Badge>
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
