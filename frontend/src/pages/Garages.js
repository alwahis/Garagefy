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
  Link,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { FiSearch, FiMapPin, FiPhone, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';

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
    <Box className="garagefy-yellow-canvas" minH="calc(100vh - 64px)">
      <Container maxW="1120px" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
        {/* Clean Directory Header */}
        <VStack spacing={3} textAlign="center" mb={{ base: 6, md: 8 }}>
          <Heading as="h1" fontSize={{ base: '2xl', sm: '3xl', md: '4xl' }} color="#0D1F44">
            {t('garagesTitle')}
          </Heading>
          <Text fontSize={{ base: 'sm', md: 'md' }} color="rgba(13, 31, 68, 0.84)" maxW="680px">
            {t('garagesSubtitle').replace('{count}', garages.length)}
          </Text>
        </VStack>

        {/* Elevated White Search & Filter Bar Card */}
        <Box
          className="garagefy-card"
          borderRadius="2xl"
          borderTop="4px solid #0B5ED7"
          p={{ base: 4, md: 6 }}
          mb={7}
        >
          <VStack align="stretch" spacing={4}>
            <InputGroup size="lg">
              <InputLeftElement pointerEvents="none" h="48px">
                <Icon as={FiSearch} color="#64748B" aria-hidden="true" />
              </InputLeftElement>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('garagesSearchPlaceholder')}
                bg="#F8FAFC"
                color="#0D1F44"
                h="48px"
              />
            </InputGroup>

            <Wrap spacing={2}>
              {COUNTRY_TABS.map((tab) => {
                const active = selectedCountry === tab.code;
                return (
                  <WrapItem key={tab.code}>
                    <Button
                      size="sm"
                      h="38px"
                      px={4}
                      borderRadius="full"
                      onClick={() => setSelectedCountry(tab.code)}
                      bg={active ? '#0B5ED7' : 'white'}
                      color={active ? 'white' : '#0D1F44'}
                      border="1.5px solid"
                      borderColor={active ? '#0B5ED7' : '#CBD5E1'}
                      _hover={{ bg: active ? '#094BB3' : '#F8FAFC', borderColor: '#0B5ED7' }}
                      rightIcon={
                        <Badge
                          borderRadius="full"
                          bg={active ? 'rgba(255,255,255,0.22)' : '#FFF6CC'}
                          color={active ? 'white' : '#0D1F44'}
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

            <Flex
              direction={{ base: 'column', md: 'row' }}
              justify="space-between"
              align={{ base: 'start', md: 'center' }}
              gap={3}
              pt={1}
              borderTop="1px solid rgba(13, 31, 68, 0.08)"
            >
              <Wrap spacing={2}>
                {SPECIALTY_FILTERS.map((spec) => {
                  const active = selectedSpecialty === spec.id;
                  return (
                    <WrapItem key={spec.id}>
                      <Button
                        size="xs"
                        h="32px"
                        px={3}
                        borderRadius="lg"
                        onClick={() => setSelectedSpecialty(spec.id)}
                        bg={active ? '#0D1F44' : '#F8FAFC'}
                        color={active ? 'white' : '#475569'}
                        border="1px solid"
                        borderColor={active ? '#0D1F44' : '#E2E8F0'}
                        _hover={{ bg: active ? '#163166' : '#EBF3FF', color: active ? 'white' : '#0B5ED7' }}
                      >
                        {t(spec.key)}
                      </Button>
                    </WrapItem>
                  );
                })}
              </Wrap>

              <Text fontSize="sm" color="#0D1F44" fontWeight="700" className="tabular-nums" flexShrink={0}>
                {t('garagesShowing')
                  .replace('{count}', filteredGarages.length)
                  .replace('{total}', garages.length)}
              </Text>
            </Flex>
          </VStack>
        </Box>

        {/* Workshop Cards Grid (3 columns desktop, clean typography-led cards) */}
        {filteredGarages.length === 0 ? (
          <Box className="garagefy-card" p={10} borderRadius="2xl" textAlign="center">
            <Heading as="h2" size="md" color="#0D1F44" mb={2}>
              {t('garagesEmptyTitle')}
            </Heading>
            <Text color="#475569" mb={5}>
              {t('garagesEmptyDesc')}
            </Text>
            <Button variant="primary" onClick={resetFilters}>
              {t('garagesResetFilters')}
            </Button>
          </Box>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={5}>
            {filteredGarages.map((garage) => (
              <Flex
                key={garage.slug}
                direction="column"
                justify="space-between"
                className="garagefy-card"
                borderRadius="2xl"
                p={5}
                transition="transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease"
                _hover={{
                  transform: 'translateY(-2px)',
                  borderColor: '#0B5ED7',
                  boxShadow: '0 24px 50px -15px rgba(13, 31, 68, 0.24)',
                }}
              >
                <Box>
                  {/* Region & Verified Header */}
                  <Flex justify="space-between" align="center" gap={2} mb={3} flexWrap="wrap">
                    <Badge
                      px={2.5}
                      py={1}
                      borderRadius="full"
                      bg="#FFF6CC"
                      color="#0D1F44"
                      border="1px solid #F2D25C"
                      fontSize="11px"
                      fontWeight="700"
                    >
                      {garage.country} · {garage.town}
                    </Badge>
                    <HStack
                      px={2.5}
                      py={1}
                      borderRadius="full"
                      bg="#E8F7F0"
                      color="#0E8A5F"
                      spacing={1}
                    >
                      <Icon as={FiCheckCircle} boxSize={3} aria-hidden="true" />
                      <Text fontSize="11px" fontWeight="700">
                        {t('garagesVerifiedBadge')}
                      </Text>
                    </HStack>
                  </Flex>

                  {/* Workshop Name */}
                  <Heading
                    as={RouterLink}
                    to={`/garages/${garage.slug}`}
                    fontSize="lg"
                    fontWeight="800"
                    color="#0D1F44"
                    display="block"
                    mb={2}
                    _hover={{ color: '#0B5ED7', textDecoration: 'none' }}
                  >
                    {garage.name}
                  </Heading>

                  {/* Address */}
                  <HStack align="start" spacing={2} color="#475569" fontSize="xs" mb={3.5}>
                    <Icon as={FiMapPin} mt={0.5} flexShrink={0} color="#0B5ED7" aria-hidden="true" />
                    <Text lineHeight="1.5">{garage.address}</Text>
                  </HStack>

                  {/* Specialties Tags */}
                  <Wrap spacing={1.5} mb={4}>
                    {(garage.specialties_list || []).slice(0, 3).map((tag, idx) => (
                      <WrapItem key={idx}>
                        <Badge
                          bg="#EBF3FF"
                          color="#0B5ED7"
                          fontWeight="600"
                          fontSize="11px"
                          px={2.5}
                          py={0.5}
                          borderRadius="lg"
                          textTransform="none"
                        >
                          {tag}
                        </Badge>
                      </WrapItem>
                    ))}
                  </Wrap>
                </Box>

                <VStack spacing={3} pt={3} borderTop="1px solid rgba(13, 31, 68, 0.08)" align="stretch">
                  {garage.phone && (
                    <Link
                      href={`tel:${garage.phone.replace(/\s+/g, '')}`}
                      display="inline-flex"
                      alignItems="center"
                      gap={2}
                      fontSize="xs"
                      fontWeight="600"
                      color="#475569"
                      _hover={{ color: '#0B5ED7', textDecoration: 'none' }}
                    >
                      <Icon as={FiPhone} color="#0B5ED7" aria-hidden="true" />
                      <Text as="span" className="tabular-nums">
                        {garage.phone}
                      </Text>
                    </Link>
                  )}

                  <HStack spacing={2}>
                    <Button
                      as={RouterLink}
                      to={`/garages/${garage.slug}`}
                      flex="1"
                      size="sm"
                      h="40px"
                      variant="primary"
                      rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                    >
                      {t('garagesViewProfile')}
                    </Button>
                    <Button
                      as={RouterLink}
                      to={`/fix-it?garage=${encodeURIComponent(garage.slug)}`}
                      size="sm"
                      h="40px"
                      variant="outline"
                    >
                      {t('garagesRequestQuoteShort')}
                    </Button>
                  </HStack>
                </VStack>
              </Flex>
            ))}
          </SimpleGrid>
        )}

        {/* Compact Body Shop Owners Callout */}
        <Box
          mt={10}
          className="garagefy-card"
          p={{ base: 6, md: 8 }}
          borderRadius="2xl"
          borderTop="4px solid #0B5ED7"
        >
          <Flex
            direction={{ base: 'column', md: 'row' }}
            align={{ base: 'start', md: 'center' }}
            justify="space-between"
            gap={4}
          >
            <VStack align="start" spacing={1}>
              <Heading as="h2" size="md" color="#0D1F44">
                {t('ownerBannerTitle')}
              </Heading>
              <Text fontSize="sm" color="#475569" maxW="680px">
                {t('ownerBannerDesc')}
              </Text>
            </VStack>
            <Button
              as="a"
              href="mailto:info@garagefy.app?subject=Garagefy%20Body%20Shop%20Listing"
              variant="primary"
              h="46px"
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
