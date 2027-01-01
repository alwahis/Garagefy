import React, { useMemo, useState } from 'react';
import {
  Box,
  Container,
  Heading,
  VStack,
  Text,
  Button,
  Icon,
  SimpleGrid,
  HStack,
  Flex,
  Wrap,
  WrapItem,
  Badge,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { FiCamera, FiSend, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import GarageCard from '../components/GarageCard';
import { VerifiedExplainer } from '../components/VerifiedInfo';

const REGION_TABS = [
  { code: 'ALL', key: 'countryAll' },
  { code: 'LU', key: 'countryLU' },
  { code: 'BE', key: 'countryBE' },
  { code: 'FR', key: 'countryFR' },
  { code: 'DE', key: 'countryDE' },
];

const Home = () => {
  const { t } = useLanguage();
  const { garages } = useGarages();
  const [selectedRegion, setSelectedRegion] = useState('ALL');

  const steps = [
    {
      badge: t('homeStep1Badge'),
      title: t('homeStep1Title'),
      desc: t('homeStep1Desc'),
      icon: FiCamera,
    },
    {
      badge: t('homeStep2Badge'),
      title: t('homeStep2Title'),
      desc: t('homeStep2Desc'),
      icon: FiSend,
    },
    {
      badge: t('homeStep3Badge'),
      title: t('homeStep3Title'),
      desc: t('homeStep3Desc'),
      icon: FiCheckCircle,
    },
  ];

  const regionCounts = useMemo(() => {
    const counts = { ALL: garages.length, LU: 0, BE: 0, FR: 0, DE: 0 };
    garages.forEach((g) => {
      if (counts[g.country] !== undefined) counts[g.country] += 1;
    });
    return counts;
  }, [garages]);

  // Show 6 real partner workshops directly on Home; when "ALL" is selected,
  // display a balanced mix across LU, BE, FR, and DE from real directory data.
  const featuredGarages = useMemo(() => {
    if (selectedRegion !== 'ALL') {
      return garages.filter((g) => g.country === selectedRegion).slice(0, 6);
    }
    const lu = garages.filter((g) => g.country === 'LU').slice(0, 3);
    const be = garages.filter((g) => g.country === 'BE').slice(0, 1);
    const fr = garages.filter((g) => g.country === 'FR').slice(0, 1);
    const de = garages.filter((g) => g.country === 'DE').slice(0, 1);
    const mixed = [...lu, ...be, ...fr, ...de];
    return mixed.length > 0 ? mixed : garages.slice(0, 6);
  }, [garages, selectedRegion]);

  return (
    <Box bg="white">
      {/* Band 1: Signature Garagefy Yellow Hero */}
      <Box as="section" bg="sun.400" borderBottom="1px solid" borderColor="border.onYellow">
        <Container maxW="960px" py={{ base: 12, md: 16 }} px={{ base: 4, md: 6 }}>
          <VStack spacing={6} textAlign="center" align="center">
            <HStack
              spacing={2}
              bg="white"
              border="1px solid"
              borderColor="border.onYellow"
              borderRadius="full"
              px={4}
              py={2}
            >
              <Icon as={FiCheckCircle} color="brand.800" boxSize={4} flexShrink={0} aria-hidden="true" />
              <Text fontSize="12px" fontWeight="700" color="ink.900" lineHeight="1.3">
                {t('heroBadge')}
              </Text>
            </HStack>

            <Heading as="h1" textStyle="display" maxW="768px">
              {t('homeTitle')}
            </Heading>

            <Text
              fontSize={{ base: '18px', md: '22px' }}
              fontWeight="700"
              color="brand.800"
              lineHeight="1.35"
              maxW="680px"
            >
              {t('homeSubtitle')}
            </Text>

            <Text textStyle="lead" color="ink.800" maxW="640px">
              {t('homeHeroDesc')}
            </Text>

            <Flex
              direction={{ base: 'column', sm: 'row' }}
              gap={4}
              pt={2}
              w={{ base: '100%', sm: 'auto' }}
              justify="center"
            >
              <Button
                as={RouterLink}
                to="/fix-it"
                variant="primary"
                size="lg"
                rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
              >
                {t('homeCtaButton')}
              </Button>
              <Button
                as={RouterLink}
                to="/garages"
                variant="outlineOnYellow"
                size="lg"
              >
                {t('homeSecondaryCta')}
              </Button>
            </Flex>

            <HStack spacing={{ base: 4, md: 6 }} flexWrap="wrap" justify="center" pt={2}>
              {[t('homeTrustFree'), t('homeTrustFast'), t('homeTrustNoObligation')].map((item) => (
                <HStack key={item} spacing={2}>
                  <Icon as={FiCheckCircle} color="brand.800" boxSize={4} flexShrink={0} aria-hidden="true" />
                  <Text fontSize="14px" fontWeight="700" color="ink.900">
                    {item}
                  </Text>
                </HStack>
              ))}
            </HStack>
          </VStack>
        </Container>
      </Box>

      {/* Band 2: Real Independent Body Shops Showcase (White Surface) */}
      <Box as="section" bg="white" borderBottom="1px solid" borderColor="ink.200">
        <Container maxW="1120px" py={{ base: 12, md: 16 }} px={{ base: 4, md: 6 }}>
          <VStack spacing={8} align="stretch">
            <Flex
              direction={{ base: 'column', md: 'row' }}
              justify="space-between"
              align={{ base: 'flex-start', md: 'flex-end' }}
              gap={4}
            >
              <VStack align="flex-start" spacing={2}>
                <Heading as="h2" textStyle="h2">
                  {t('homeFeaturedTitle')}
                </Heading>
                <Text textStyle="body" color="ink.700" maxW="640px">
                  {t('homeFeaturedHint')}
                </Text>
              </VStack>

              <Button
                as={RouterLink}
                to="/garages"
                variant="outline"
                size="sm"
                flexShrink={0}
                rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
              >
                {t('homeViewAllGarages').replace('{count}', garages.length)}
              </Button>
            </Flex>

            {/* Plain-language Verified Explanation right next to verified listings */}
            <VerifiedExplainer variant="compact" />

            {/* Region Filter Pills */}
            <Wrap spacing={2}>
              {REGION_TABS.map((tab) => {
                const active = selectedRegion === tab.code;
                return (
                  <WrapItem key={tab.code}>
                    <Button
                      type="button"
                      size="sm"
                      borderRadius="full"
                      onClick={() => setSelectedRegion(tab.code)}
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
                          {regionCounts[tab.code]}
                        </Badge>
                      }
                    >
                      {t(tab.key)}
                    </Button>
                  </WrapItem>
                );
              })}
            </Wrap>

            {/* Real Garages Grid */}
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {featuredGarages.map((garage) => (
                <GarageCard key={garage.slug} garage={garage} />
              ))}
            </SimpleGrid>

            <Flex justify="center" pt={2}>
              <Button
                as={RouterLink}
                to="/garages"
                variant="outline"
                size="md"
                rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
              >
                {t('homeViewAllGarages').replace('{count}', garages.length)}
              </Button>
            </Flex>
          </VStack>
        </Container>
      </Box>

      {/* Band 3: How It Works (Subtle Tonal Surface) */}
      <Box as="section" bg="ink.50" borderBottom="1px solid" borderColor="ink.200">
        <Container maxW="1120px" py={{ base: 12, md: 16 }} px={{ base: 4, md: 6 }}>
          <VStack spacing={8} align="stretch">
            <VStack spacing={2} textAlign="center">
              <Heading as="h2" textStyle="h2">
                {t('homeHowItWorks')}
              </Heading>
              <Text textStyle="body" color="ink.700" maxW="560px">
                {t('homeHowItWorksSub')}
              </Text>
            </VStack>

            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
              {steps.map((step) => (
                <VStack
                  key={step.badge}
                  align="flex-start"
                  spacing={4}
                  bg="white"
                  border="1px solid"
                  borderColor="ink.200"
                  borderRadius="2xl"
                  p={{ base: 6, md: 8 }}
                >
                  <HStack justify="space-between" w="100%">
                    <Flex
                      w="48px"
                      h="48px"
                      borderRadius="xl"
                      bg="sun.100"
                      border="1px solid"
                      borderColor="sun.200"
                      align="center"
                      justify="center"
                      color="brand.800"
                    >
                      <Icon as={step.icon} boxSize={6} aria-hidden="true" />
                    </Flex>
                    <Text
                      fontSize="12px"
                      fontWeight="800"
                      color="brand.800"
                      bg="brand.50"
                      border="1px solid"
                      borderColor="brand.200"
                      px={3}
                      py={1}
                      borderRadius="full"
                      className="tabular-nums"
                    >
                      {step.badge}
                    </Text>
                  </HStack>

                  <Heading as="h3" textStyle="h3">
                    {step.title}
                  </Heading>

                  <Text textStyle="bodySm" color="ink.700">
                    {step.desc}
                  </Text>
                </VStack>
              ))}
            </SimpleGrid>
          </VStack>
        </Container>
      </Box>

      {/* Band 4: Before / After Craftsmanship Showcase (White Surface) */}
      <Box as="section" bg="white" borderBottom="1px solid" borderColor="ink.200">
        <Container maxW="800px" py={{ base: 12, md: 16 }} px={{ base: 4, md: 6 }}>
          <VStack spacing={6} align="stretch">
            <Heading as="h2" textStyle="h2" textAlign="center">
              {t('sliderTitle')}
            </Heading>
            <BeforeAfterSlider />
          </VStack>
        </Container>
      </Box>

      {/* Band 5: Closing Yellow Brand CTA Band */}
      <Box as="section" bg="sun.400">
        <Container maxW="960px" py={{ base: 12, md: 16 }} px={{ base: 4, md: 6 }}>
          <VStack spacing={6} align="center" textAlign="center">
            <Flex
              direction={{ base: 'column', sm: 'row' }}
              gap={3}
              justify="center"
              align="center"
              flexWrap="wrap"
            >
              {[
                t('homeTrustBadgeFree'),
                t('homeTrustBadgeNoObligation'),
                t('homeTrustBadge2Days'),
              ].map((badge) => (
                <HStack
                  key={badge}
                  spacing={2}
                  bg="white"
                  border="1px solid"
                  borderColor="border.onYellow"
                  px={4}
                  py={2}
                  borderRadius="full"
                >
                  <Icon as={FiCheckCircle} color="brand.800" boxSize={4} aria-hidden="true" />
                  <Text fontSize="14px" fontWeight="700" color="ink.900">
                    {badge}
                  </Text>
                </HStack>
              ))}
            </Flex>

            <Button
              as={RouterLink}
              to="/fix-it"
              variant="primary"
              size="lg"
              w={{ base: '100%', sm: 'auto' }}
              rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
            >
              {t('homeCtaBottom')}
            </Button>
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
