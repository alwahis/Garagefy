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
import { FiSearch, FiMapPin, FiPhone, FiArrowRight, FiAward, FiTool } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';
import TiltCard3D from '../components/TiltCard3D';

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
    <Box bg="#F8FAFC" minH="100vh">
      {/* Dark Studio Header */}
      <Box className="studio-grid-bg" color="white" py={{ base: 10, md: 14 }} borderBottom="1px solid #1E293B">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <VStack align="start" spacing={5}>
            <Badge
              px={3}
              py={1}
              borderRadius="full"
              bg="rgba(16, 185, 129, 0.16)"
              color="#34D399"
              border="1px solid rgba(52, 211, 153, 0.35)"
              fontSize="xs"
              fontWeight="700"
              whiteSpace="normal"
              textAlign="center"
              maxW="100%"
            >
              {garages.length} {t('garagesVerifiedBadge')}
            </Badge>
            <Heading as="h1" fontSize={{ base: '3xl', md: '5xl' }} color="white">
              {t('garagesTitle')}
            </Heading>
            <Text fontSize={{ base: 'md', md: 'lg' }} color="gray.300" maxW="700px">
              {t('garagesSubtitle').replace('{count}', garages.length)}
            </Text>

            {/* Search Input */}
            <Box w="100%" maxW="640px" pt={2}>
              <InputGroup size="lg">
                <InputLeftElement pointerEvents="none" h="52px">
                  <Icon as={FiSearch} color="gray.400" aria-hidden="true" />
                </InputLeftElement>
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('garagesSearchPlaceholder')}
                  bg="white"
                  color="#0F172A"
                  h="52px"
                  borderRadius="xl"
                  borderColor="transparent"
                  _focus={{ borderColor: '#EA580C', boxShadow: '0 0 0 2px rgba(234, 88, 12, 0.35)' }}
                />
              </InputGroup>
            </Box>
          </VStack>
        </Container>
      </Box>

      {/* Filter Bar + Directory Grid */}
      <Container maxW="container.xl" py={{ base: 8, md: 10 }} px={{ base: 4, md: 6 }}>
        <VStack align="stretch" spacing={5} mb={8}>
          {/* Country Pills */}
          <Wrap spacing={2.5}>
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
                    bg={active ? '#0B1120' : 'white'}
                    color={active ? 'white' : '#334155'}
                    border="1px solid"
                    borderColor={active ? '#0B1120' : '#CBD5E1'}
                    _hover={{ bg: active ? '#1E293B' : '#F1F5F9' }}
                    rightIcon={
                      <Badge
                        borderRadius="full"
                        bg={active ? 'rgba(255,255,255,0.16)' : '#E2E8F0'}
                        color={active ? 'white' : '#0F172A'}
                        px={2}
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

          {/* Specialty Pills + Results Count */}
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
                      bg={active ? '#EA580C' : 'white'}
                      color={active ? 'white' : '#475569'}
                      border="1px solid"
                      borderColor={active ? '#EA580C' : '#E2E8F0'}
                      _hover={{ bg: active ? '#C2410C' : '#F1F5F9' }}
                    >
                      {t(spec.key)}
                    </Button>
                  </WrapItem>
                );
              })}
            </Wrap>

            <Text fontSize="sm" color="#475569" fontWeight="600">
              {t('garagesShowing')
                .replace('{count}', filteredGarages.length)
                .replace('{total}', garages.length)}
            </Text>
          </Flex>
        </VStack>

        {filteredGarages.length === 0 ? (
          <Box bg="white" p={10} borderRadius="2xl" border="1px solid #E2E8F0" textAlign="center">
            <Heading as="h2" size="md" color="#0F172A" mb={2}>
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
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {filteredGarages.map((garage) => (
              <TiltCard3D key={garage.slug}>
                <Flex
                  direction="column"
                  justify="space-between"
                  bg="white"
                  p={6}
                  borderRadius="2xl"
                  border="1px solid"
                  borderColor="#E2E8F0"
                  boxShadow="0 4px 18px rgba(15, 23, 42, 0.04)"
                  h="100%"
                  _hover={{
                    borderColor: '#0284C7',
                    boxShadow: '0 14px 32px rgba(15, 23, 42, 0.08)',
                  }}
                >
                  <Box>
                    <Flex justify="space-between" align="center" mb={3} gap={2}>
                      <Badge px={2.5} py={1} borderRadius="full" bg="#F0F9FF" color="#0369A1" fontSize="xs" fontWeight="700">
                        {garage.country} · {garage.town}
                      </Badge>
                      <HStack spacing={1} color="#059669">
                        <Icon as={FiAward} boxSize={3.5} aria-hidden="true" />
                        <Text fontSize="xs" fontWeight="600">
                          {t('garagesVerifiedBadge')}
                        </Text>
                      </HStack>
                    </Flex>

                    <Heading
                      as={RouterLink}
                      to={`/garages/${garage.slug}`}
                      fontSize="lg"
                      color="#0F172A"
                      display="block"
                      mb={2}
                      _hover={{ color: '#EA580C', textDecoration: 'none' }}
                    >
                      {garage.name}
                    </Heading>

                    <HStack align="start" spacing={2} color="#64748B" fontSize="xs" mb={3}>
                      <Icon as={FiMapPin} mt={0.5} flexShrink={0} aria-hidden="true" />
                      <Text>{garage.address}</Text>
                    </HStack>

                    <Wrap spacing={1.5} mb={4}>
                      {(garage.specialties_list || []).slice(0, 3).map((tag, idx) => (
                        <WrapItem key={idx}>
                          <Badge
                            bg="#F1F5F9"
                            color="#334155"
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

                  <VStack spacing={2.5} pt={4} borderTop="1px solid #F1F5F9" align="stretch">
                    {garage.phone && (
                      <HStack spacing={2} fontSize="xs" color="#475569">
                        <Icon as={FiPhone} color="#0284C7" aria-hidden="true" />
                        <Text fontWeight="600">{garage.phone}</Text>
                      </HStack>
                    )}
                    <HStack spacing={2}>
                      <Button
                        as={RouterLink}
                        to={`/garages/${garage.slug}`}
                        flex="1"
                        size="sm"
                        h="40px"
                        bg="#0B1120"
                        color="white"
                        _hover={{ bg: '#1E293B' }}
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
                        borderColor="#EA580C"
                        color="#EA580C"
                        _hover={{ bg: '#FFF7ED' }}
                      >
                        {t('garagesRequestQuoteShort')}
                      </Button>
                    </HStack>
                  </VStack>
                </Flex>
              </TiltCard3D>
            ))}
          </SimpleGrid>
        )}

        {/* Garage Owner Banner */}
        <Box
          mt={12}
          bg="white"
          p={{ base: 6, md: 8 }}
          borderRadius="2xl"
          border="1px solid"
          borderColor="#CBD5E1"
        >
          <Flex direction={{ base: 'column', md: 'row' }} align={{ base: 'start', md: 'center' }} justify="space-between" gap={4}>
            <VStack align="start" spacing={1}>
              <HStack spacing={2}>
                <Icon as={FiTool} color="#EA580C" aria-hidden="true" />
                <Text fontSize="xs" fontWeight="700" color="#EA580C" textTransform="uppercase">
                  {t('ownerBannerEyebrow')}
                </Text>
              </HStack>
              <Heading as="h2" size="md" color="#0F172A">
                {t('ownerBannerTitle')}
              </Heading>
              <Text fontSize="sm" color="#475569" maxW="660px">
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
