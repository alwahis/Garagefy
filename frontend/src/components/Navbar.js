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
      bg="rgba(255, 224, 71, 0.92)"
      backdropFilter="blur(12px)"
      color="#0D1F44"
      borderBottom="1px solid"
      borderColor="rgba(13, 31, 68, 0.10)"
      position="sticky"
      top="0"
      zIndex="999"
    >
      <Container maxW="container.xl" py={2.5} px={{ base: 4, md: 6 }}>
        <Flex align="center" justify="space-between" gap={3}>
          {/* Original Garagefy Emblem + Wordmark */}
          <Link
            as={RouterLink}
            to="/"
            display="flex"
            alignItems="center"
            _hover={{ opacity: 0.88, textDecoration: 'none' }}
            flexShrink={0}
          >
            <Image
              src="/garagefy-logo.svg"
              alt="Garagefy"
              h={{ base: '30px', md: '36px' }}
              w="auto"
            />
          </Link>

          {/* Desktop Navigation Pills */}
          <HStack spacing={1.5} display={{ base: 'none', md: 'flex' }}>
            <Button
              as={RouterLink}
              to="/"
              variant="ghost"
              size="sm"
              h="38px"
              px={4}
              borderRadius="full"
              color="#0D1F44"
              bg={isActive('/') ? 'rgba(13, 31, 68, 0.10)' : 'transparent'}
              fontWeight={isActive('/') ? '700' : '600'}
              _hover={{ bg: 'rgba(13, 31, 68, 0.08)' }}
            >
              {t('navHome')}
            </Button>
            <Button
              as={RouterLink}
              to="/garages"
              variant="ghost"
              size="sm"
              h="38px"
              px={4}
              borderRadius="full"
              color="#0D1F44"
              bg={isActive('/garages') ? 'rgba(13, 31, 68, 0.10)' : 'transparent'}
              fontWeight={isActive('/garages') ? '700' : '600'}
              _hover={{ bg: 'rgba(13, 31, 68, 0.08)' }}
            >
              {t('navGarages')} ({garages.length})
            </Button>
          </HStack>

          {/* Right Controls: Crisp Language Menu + Cobalt Blue CTA + Mobile Drawer Trigger */}
          <HStack spacing={2.5} flexShrink={0}>
            <Menu placement="bottom-end" isLazy>
              <MenuButton
                as={Button}
                size="sm"
                h="40px"
                px={{ base: 2.5, md: 3.5 }}
                bg="white"
                color="#0D1F44"
                border="1px solid"
                borderColor="rgba(13, 31, 68, 0.14)"
                borderRadius="xl"
                boxShadow="0 2px 8px rgba(13, 31, 68, 0.06)"
                _hover={{ bg: '#F8FAFC', borderColor: '#0B5ED7' }}
                _active={{ bg: '#EBF3FF' }}
                leftIcon={<Icon as={FiGlobe} color="#0B5ED7" aria-hidden="true" />}
                rightIcon={<Icon as={FiChevronDown} color="#475569" aria-hidden="true" />}
                aria-label={t('navLanguage')}
              >
                <Text as="span" fontSize="xs" fontWeight="700" letterSpacing="0.04em">
                  {currentLang.short}
                </Text>
              </MenuButton>
              <MenuList
                bg="white"
                borderColor="rgba(13, 31, 68, 0.10)"
                borderRadius="xl"
                color="#0D1F44"
                minW="184px"
                py={1.5}
                boxShadow="0 16px 36px rgba(13, 31, 68, 0.16)"
                zIndex={1500}
              >
                {LANGUAGES.map((lang) => (
                  <MenuItem
                    key={lang.code}
                    bg={lang.code === language ? '#EBF3FF' : 'transparent'}
                    color={lang.code === language ? '#0B5ED7' : '#0D1F44'}
                    _hover={{ bg: '#F8FAFC' }}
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
              color="#0D1F44"
              border="1px solid"
              borderColor="rgba(13, 31, 68, 0.14)"
              borderRadius="xl"
              boxShadow="0 2px 8px rgba(13, 31, 68, 0.06)"
              _hover={{ bg: '#F8FAFC' }}
            />
          </HStack>
        </Flex>
      </Container>

      {/* Clean White Mobile Drawer with Signature Yellow Top Accent */}
      <Drawer isOpen={isOpen} placement="right" onClose={onClose}>
        <DrawerOverlay bg="rgba(13, 31, 68, 0.35)" backdropFilter="blur(4px)" />
        <DrawerContent bg="white" color="#0D1F44" borderTop="4px solid #FFD426">
          <DrawerCloseButton aria-label={t('navCloseMenu')} size="lg" top={3.5} right={3} />
          <DrawerHeader borderBottom="1px solid" borderColor="rgba(13, 31, 68, 0.08)" py={4}>
            <Image src="/garagefy-logo.svg" alt="Garagefy" h="30px" w="auto" />
          </DrawerHeader>
          <DrawerBody py={6}>
            <VStack spacing={2.5} align="stretch">
              <Button
                as={RouterLink}
                to="/"
                onClick={onClose}
                justifyContent="flex-start"
                leftIcon={<Icon as={FiHome} color={isActive('/') ? '#0B5ED7' : '#475569'} aria-hidden="true" />}
                h="48px"
                borderRadius="xl"
                bg={isActive('/') ? '#EBF3FF' : 'transparent'}
                color={isActive('/') ? '#0B5ED7' : '#0D1F44'}
                fontWeight={isActive('/') ? '700' : '600'}
                _hover={{ bg: '#F8FAFC' }}
              >
                {t('navHome')}
              </Button>
              <Button
                as={RouterLink}
                to="/garages"
                onClick={onClose}
                justifyContent="space-between"
                leftIcon={<Icon as={FiMapPin} color={isActive('/garages') ? '#0B5ED7' : '#475569'} aria-hidden="true" />}
                h="48px"
                borderRadius="xl"
                bg={isActive('/garages') ? '#EBF3FF' : 'transparent'}
                color={isActive('/garages') ? '#0B5ED7' : '#0D1F44'}
                fontWeight={isActive('/garages') ? '700' : '600'}
                _hover={{ bg: '#F8FAFC' }}
              >
                <Text as="span" flex="1" textAlign="left">
                  {t('navGarages')}
                </Text>
                <Text
                  as="span"
                  fontSize="xs"
                  fontWeight="700"
                  color="#0B5ED7"
                  bg="#EBF3FF"
                  px={2.5}
                  py={0.5}
                  borderRadius="full"
                  className="tabular-nums"
                >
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
