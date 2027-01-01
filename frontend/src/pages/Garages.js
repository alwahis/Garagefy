import React, { useMemo, useState } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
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
import { FiSearch, FiMap } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';
import GarageCard from '../components/GarageCard';
import GarageMap from '../components/GarageMap';
import { VerifiedExplainer } from '../components/VerifiedInfo';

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
  const [showMap, setShowMap] = useState(true);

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
    <Box bg="ink.50" minH="calc(100vh - 64px)">
      {/* Band 1: Yellow Directory Header */}
      <Box as="section" bg="sun.400" borderBottom="1px solid" borderColor="border.onYellow">
        <Container maxW="1120px" py={{ base: 10, md: 12 }} px={{ base: 4, md: 6 }}>
          <VStack spacing={6} align="stretch">
            <VStack spacing={2} align="flex-start">
              <Heading as="h1" textStyle="h1">
                {t('garagesTitle')}
              </Heading>
              <Text textStyle="lead" color="ink.800" maxW="720px">
                {t('garagesSubtitle').replace('{count}', garages.length)}
              </Text>
            </VStack>

            {/* Always-visible Verified explanation directly beside directory */}
            <VerifiedExplainer onYellow />
          </VStack>
        </Container>
      </Box>

      {/* Band 2: Filters, Interactive Map & Real Workshops Grid */}
      <Container maxW="1120px" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
        <VStack spacing={8} align="stretch">
          {/* Flat Search & Filter Panel */}
          <Box
            bg="white"
            border="1px solid"
            borderColor="ink.200"
            borderTop="4px solid"
            borderTopColor="brand.600"
            borderRadius="2xl"
            p={{ base: 4, md: 6 }}
          >
            <VStack align="stretch" spacing={4}>
              <Flex direction={{ base: 'column', sm: 'row' }} gap={3}>
                <InputGroup flex="1">
                  <InputLeftElement pointerEvents="none" h="48px">
                    <Icon as={FiSearch} boxSize={4} color="ink.600" aria-hidden="true" />
                  </InputLeftElement>
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('garagesSearchPlaceholder')}
                    bg="ink.50"
                    color="ink.900"
                    h="48px"
                  />
                </InputGroup>

                <Button
                  type="button"
                  variant={showMap ? 'secondary' : 'outline'}
                  size="md"
                  flexShrink={0}
                  leftIcon={<Icon as={FiMap} boxSize={4} aria-hidden="true" />}
                  onClick={() => setShowMap((v) => !v)}
                >
                  {showMap ? t('garagesHideMap') : t('garagesShowMap')}
                </Button>
              </Flex>

              {/* Country Region Tabs */}
              <Wrap spacing={2}>
                {COUNTRY_TABS.map((tab) => {
                  const active = selectedCountry === tab.code;
                  return (
                    <WrapItem key={tab.code}>
                      <Button
                        type="button"
                        size="sm"
                        borderRadius="full"
                        onClick={() => setSelectedCountry(tab.code)}
                        bg={active ? 'brand.600' : 'white'}
                        color={active ? 'white' : 'ink.900'}
                        border="1.5px solid"
                        borderColor={active ? 'brand.600' : 'ink.300'}
                        _hover={{
                          bg: active ? 'brand.700' : 'ink.50',
                          borderColor: active ? 'brand.700' : 'brand.600',
                        }}
                        rightIcon={
                          <Badge
                            borderRadius="full"
                            bg={active ? 'rgba(255,255,255,0.22)' : 'sun.100'}
                            color={active ? 'white' : 'ink.900'}
                            px={2}
                            fontSize="12px"
                            fontWeight="700"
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

              {/* Specialty Filters & Result Counter */}
              <Flex
                direction={{ base: 'column', md: 'row' }}
                justify="space-between"
                align={{ base: 'flex-start', md: 'center' }}
                gap={4}
                pt={4}
                borderTop="1px solid"
                borderColor="ink.200"
              >
                <Wrap spacing={2}>
                  {SPECIALTY_FILTERS.map((spec) => {
                    const active = selectedSpecialty === spec.id;
                    return (
                      <WrapItem key={spec.id}>
                        <Button
                          type="button"
                          size="xs"
                          borderRadius="lg"
                          onClick={() => setSelectedSpecialty(spec.id)}
                          bg={active ? 'ink.900' : 'ink.50'}
                          color={active ? 'white' : 'ink.700'}
                          border="1px solid"
                          borderColor={active ? 'ink.900' : 'ink.200'}
                          _hover={{
                            bg: active ? 'ink.800' : 'brand.50',
                            color: active ? 'white' : 'brand.800',
                            borderColor: active ? 'ink.800' : 'brand.200',
                          }}
                        >
                          {t(spec.key)}
                        </Button>
                      </WrapItem>
                    );
                  })}
                </Wrap>

                <Text fontSize="14px" color="ink.900" fontWeight="700" className="tabular-nums" flexShrink={0}>
                  {t('garagesShowing')
                    .replace('{count}', filteredGarages.length)
                    .replace('{total}', garages.length)}
                </Text>
              </Flex>
            </VStack>
          </Box>

          {/* Interactive Regional Map of Filtered Real Shops */}
          {showMap && filteredGarages.length > 0 && (
            <Box
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              borderRadius="2xl"
              p={4}
            >
              <VStack spacing={3} align="stretch">
                <Flex justify="space-between" align="center" flexWrap="wrap" gap={2} px={1}>
                  <Text fontSize="14px" fontWeight="700" color="ink.900">
                    {t('homeMapTitle')}
                  </Text>
                  <Text fontSize="13px" color="ink.600">
                    {t('homeMapSub')}
                  </Text>
                </Flex>
                <GarageMap garages={filteredGarages} height={{ base: '280px', md: '360px' }} />
              </VStack>
            </Box>
          )}

          {/* Workshop Cards Grid */}
          {filteredGarages.length === 0 ? (
            <Box
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              p={{ base: 8, md: 12 }}
              borderRadius="2xl"
              textAlign="center"
            >
              <Heading as="h2" textStyle="h3" mb={2}>
                {t('garagesEmptyTitle')}
              </Heading>
              <Text textStyle="bodySm" color="ink.700" mb={6}>
                {t('garagesEmptyDesc')}
              </Text>
              <Button type="button" variant="primary" size="md" onClick={resetFilters}>
                {t('garagesResetFilters')}
              </Button>
            </Box>
          ) : (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {filteredGarages.map((garage) => (
                <GarageCard key={garage.slug} garage={garage} />
              ))}
            </SimpleGrid>
          )}

          {/* Body Shop Owners Callout */}
          <Box
            bg="white"
            p={{ base: 6, md: 8 }}
            borderRadius="2xl"
            border="1px solid"
            borderColor="ink.200"
            borderLeft="4px solid"
            borderLeftColor="brand.600"
          >
            <Flex
              direction={{ base: 'column', md: 'row' }}
              align={{ base: 'flex-start', md: 'center' }}
              justify="space-between"
              gap={6}
            >
              <VStack align="flex-start" spacing={2}>
                <Heading as="h2" textStyle="h3">
                  {t('ownerBannerTitle')}
                </Heading>
                <Text textStyle="bodySm" color="ink.700" maxW="640px">
                  {t('ownerBannerDesc')}
                </Text>
              </VStack>
              <Button
                as="a"
                href="mailto:info@garagefy.app?subject=Garagefy%20Body%20Shop%20Listing"
                variant="primary"
                size="md"
                flexShrink={0}
              >
                {t('ownerBannerContactBtn')}
              </Button>
            </Flex>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
};

export default Garages;
