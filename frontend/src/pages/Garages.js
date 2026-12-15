import React, { useMemo, useState } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Badge,
  Flex,
  Icon,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { FiSearch, FiMapPin, FiPhone, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';
import GarageMap from '../components/GarageMap';

const COUNTRY_TABS = [
  { code: 'ALL', key: 'countryAll' },
  { code: 'LU', key: 'countryLU' },
  { code: 'BE', key: 'countryBE' },
  { code: 'FR', key: 'countryFR' },
  { code: 'DE', key: 'countryDE' },
];

const SPECIALTY_FILTERS = [
  { id: 'ALL', key: 'garagesFilterAllSpecs', regex: null },
  { id: 'PAINT', key: 'garagesSpecPaint', regex: /peinture|paint|lack|smart/i },
  { id: 'DENT', key: 'garagesSpecDent', regex: /d[eé]bossel|delle|gr[eê]le/i },
  { id: 'BODY', key: 'garagesSpecBody', regex: /accident|unfall|t[oô]lerie|redress|marbre|karosserie/i },
  { id: 'GLASS', key: 'garagesSpecGlass', regex: /pare-brise|glas|jante|rims|vitre/i },
];

const Garages = () => {
  const { t } = useLanguage();
  const { garages } = useGarages();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('ALL');
  const [selectedSpecialty, setSelectedSpecialty] = useState('ALL');

  const countryCounts = useMemo(() => {
    const counts = { ALL: garages.length, LU: 0, BE: 0, FR: 0, DE: 0 };
    garages.forEach((g) => {
      if (counts[g.country] !== undefined) counts[g.country] += 1;
    });
    return counts;
  }, [garages]);

  const filteredGarages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const specFilter = SPECIALTY_FILTERS.find((s) => s.id === selectedSpecialty);

    return garages.filter((g) => {
      if (selectedCountry !== 'ALL' && g.country !== selectedCountry) return false;
      if (specFilter?.regex && !specFilter.regex.test(g.specialties || '')) return false;
      if (!q) return true;
      const haystack = `${g.name} ${g.town} ${g.address} ${g.specialties} ${g.country}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [garages, searchQuery, selectedCountry, selectedSpecialty]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCountry('ALL');
    setSelectedSpecialty('ALL');
  };

  return (
    <Box bg="#F6F7F9" minH="100vh">
      {/* Light Editorial Directory Header */}
      <Box bg="white" py={{ base: 8, md: 10 }} borderBottom="1px solid #E2E7EE">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <VStack align="start" spacing={4}>
            <Heading as="h1" fontSize={{ base: '2xl', sm: '3xl', md: '4xl' }} color="#0F213D">
              {t('garagesTitle')}
            </Heading>
            <Text fontSize={{ base: 'sm', md: 'md' }} color="#42526B" maxW="720px">
              {t('garagesSubtitle').replace('{count}', garages.length)}
            </Text>

            <Box w="100%" maxW="640px" pt={1}>
              <InputGroup size="lg">
                <InputLeftElement pointerEvents="none" h="48px">
                  <Icon as={FiSearch} color="#64748B" aria-hidden="true" />
                </InputLeftElement>
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('garagesSearchPlaceholder')}
                  bg="#F6F7F9"
                  color="#0F213D"
                  h="48px"
                  borderColor="#CBD5E1"
                />
              </InputGroup>
            </Box>
          </VStack>
        </Container>
      </Box>

      {/* Filters + Live Regional Map + Directory Cards */}
      <Container maxW="container.xl" py={{ base: 6, md: 10 }} px={{ base: 4, md: 6 }}>
        <VStack align="stretch" spacing={4} mb={6}>
          {/* Country Tabs */}
          <Wrap spacing={2}>
            {COUNTRY_TABS.map((tab) => {
              const active = selectedCountry === tab.code;
              return (
                <WrapItem key={tab.code}>
                  <Button
                    size="sm"
                    h="40px"
                    px={4}
                    borderRadius="full"
                    onClick={() => setSelectedCountry(tab.code)}
                    bg={active ? '#0F213D' : 'white'}
                    color={active ? 'white' : '#0F213D'}
                    border="1px solid"
                    borderColor={active ? '#0F213D' : '#CBD5E1'}
                    _hover={{ bg: active ? '#1B3154' : '#EFF2F6' }}
                    rightIcon={
                      <Badge
                        borderRadius="full"
                        bg={active ? 'rgba(255,255,255,0.18)' : '#EFF2F6'}
                        color={active ? 'white' : '#0F213D'}
                        px={2}
                        className="tabular-nums"
                      >
                        {countryCounts[tab.code]}
                      </Badge>
                    }
                  >
                    {t(tab.key)}
                  </Button>
                </WrapItem>
              );
            })}
          </Wrap>

          {/* Service Filters & Count */}
          <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ base: 'start', md: 'center' }} gap={3}>
            <Wrap spacing={2}>
              {SPECIALTY_FILTERS.map((spec) => {
                const active = selectedSpecialty === spec.id;
                return (
                  <WrapItem key={spec.id}>
                    <Button
                      size="xs"
                      h="34px"
                      px={3}
                      borderRadius="lg"
                      onClick={() => setSelectedSpecialty(spec.id)}
                      bg={active ? '#1B4FD8' : 'white'}
                      color={active ? 'white' : '#42526B'}
                      border="1px solid"
                      borderColor={active ? '#1B4FD8' : '#E2E7EE'}
                      _hover={{ bg: active ? '#143FB0' : '#EFF2F6' }}
                    >
                      {t(spec.key)}
                    </Button>
                  </WrapItem>
                );
              })}
            </Wrap>

            <Text fontSize="sm" color="#42526B" fontWeight="600" className="tabular-nums">
              {t('garagesShowing')
                .replace('{count}', filteredGarages.length)
                .replace('{total}', garages.length)}
            </Text>
          </Flex>
        </VStack>

        {/* Live Map of Filtered Shops */}
        <Box mb={8}>
          <GarageMap garages={filteredGarages} height={{ base: '250px', md: '340px' }} />
        </Box>

        {filteredGarages.length === 0 ? (
          <Box bg="white" p={10} borderRadius="xl" border="1px solid #E2E7EE" textAlign="center">
            <Heading as="h2" size="md" color="#0F213D" mb={2}>
              {t('garagesEmptyTitle')}
            </Heading>
            <Text color="#42526B" mb={5}>
              {t('garagesEmptyDesc')}
            </Text>
            <Button variant="primary" onClick={resetFilters}>
              {t('garagesResetFilters')}
            </Button>
          </Box>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {filteredGarages.map((garage) => (
              <Flex
                key={garage.slug}
                direction="column"
                justify="space-between"
                bg="white"
                borderRadius="xl"
                overflow="hidden"
                border="1px solid #E2E7EE"
                boxShadow="0 2px 12px rgba(15, 33, 61, 0.04)"
                transition="box-shadow 180ms ease, border-color 180ms ease"
                _hover={{
                  borderColor: '#1B4FD8',
                  boxShadow: '0 10px 28px rgba(15, 33, 61, 0.08)',
                }}
              >
                <Box>
                  {/* Workshop Cover Thumbnail */}
                  <Box position="relative" h="150px" bg="#EFF2F6" overflow="hidden">
                    <Box
                      as="img"
                      src={garage.photo || '/images/hero-workshop.jpg'}
                      alt={garage.name}
                      w="100%"
                      h="100%"
                      objectFit="cover"
                    />
                    <Badge
                      position="absolute"
                      top={3}
                      left={3}
                      px={2.5}
                      py={1}
                      borderRadius="md"
                      bg="rgba(15, 33, 61, 0.88)"
                      color="white"
                      fontSize="11px"
                      fontWeight="700"
                    >
                      {garage.country} · {garage.town}
                    </Badge>
                    <HStack
                      position="absolute"
                      top={3}
                      right={3}
                      px={2.5}
                      py={1}
                      borderRadius="md"
                      bg="rgba(236, 253, 245, 0.96)"
                      color="#0E8A5F"
                      spacing={1}
                    >
                      <Icon as={FiCheckCircle} boxSize={3} aria-hidden="true" />
                      <Text fontSize="11px" fontWeight="700">
                        {t('garagesVerifiedBadge')}
                      </Text>
                    </HStack>
                  </Box>

                  <Box p={5}>
                    <Heading
                      as={RouterLink}
                      to={`/garages/${garage.slug}`}
                      fontSize="lg"
                      color="#0F213D"
                      display="block"
                      mb={2}
                      _hover={{ color: '#1B4FD8', textDecoration: 'none' }}
                    >
                      {garage.name}
                    </Heading>

                    <HStack align="start" spacing={2} color="#42526B" fontSize="xs" mb={3}>
                      <Icon as={FiMapPin} mt={0.5} flexShrink={0} color="#1B4FD8" aria-hidden="true" />
                      <Text>{garage.address}</Text>
                    </HStack>

                    <Wrap spacing={1.5}>
                      {(garage.specialties_list || []).slice(0, 3).map((tag, idx) => (
                        <WrapItem key={idx}>
                          <Badge
                            bg="#F6F7F9"
                            color="#0F213D"
                            border="1px solid #E2E7EE"
                            fontWeight="500"
                            fontSize="11px"
                            px={2.5}
                            py={0.5}
                            borderRadius="md"
                            textTransform="none"
                          >
                            {tag}
                          </Badge>
                        </WrapItem>
                      ))}
                    </Wrap>
                  </Box>
                </Box>

                <VStack spacing={2.5} px={5} pb={5} pt={3} borderTop="1px solid #EFF2F6" align="stretch">
                  {garage.phone && (
                    <HStack spacing={2} fontSize="xs" color="#42526B">
                      <Icon as={FiPhone} color="#1B4FD8" aria-hidden="true" />
                      <Text fontWeight="600" className="tabular-nums">{garage.phone}</Text>
                    </HStack>
                  )}
                  <HStack spacing={2}>
                    <Button
                      as={RouterLink}
                      to={`/garages/${garage.slug}`}
                      flex="1"
                      size="sm"
                      h="40px"
                      variant="navy"
                      rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                    >
                      {t('garagesViewProfile')}
                    </Button>
                    <Button
                      as={RouterLink}
                      to={`/fix-it?garage=${encodeURIComponent(garage.slug)}`}
                      size="sm"
                      h="40px"
                      variant="subtleOutline"
                      borderColor="#1B4FD8"
                      color="#1B4FD8"
                      _hover={{ bg: '#EEF2FF' }}
                    >
                      {t('garagesRequestQuoteShort')}
                    </Button>
                  </HStack>
                </VStack>
              </Flex>
            ))}
          </SimpleGrid>
        )}

        {/* Garage Owner Callout */}
        <Box mt={12} bg="white" p={{ base: 6, md: 8 }} borderRadius="xl" border="1px solid #E2E7EE">
          <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'start', md: 'center' }} justify="space-between" gap={4}>
            <VStack align="start" spacing={1}>
              <Heading as="h2" size="md" color="#0F213D">
                {t('ownerBannerTitle')}
              </Heading>
              <Text fontSize="sm" color="#42526B" maxW="680px">
                {t('ownerBannerDesc')}
              </Text>
            </VStack>
            <Button
              as="a"
              href="mailto:info@garagefy.app?subject=Garagefy%20Body%20Shop%20Listing"
              variant="primary"
              h="44px"
              px={6}
              flexShrink={0}
            >
              {t('ownerBannerContactBtn')}
            </Button>
          </Flex>
        </Box>
      </Container>
    </Box>
  );
};

export default Garages;
