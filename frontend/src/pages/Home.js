import React, { useMemo, useState } from 'react';
import {
  Box,
  Container,
  Heading,
  VStack,
  HStack,
  Text,
  Button,
  Icon,
  SimpleGrid,
  Flex,
  Input,
  Select,
  Badge,
} from '@chakra-ui/react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  FiCheckCircle,
  FiArrowRight,
  FiMapPin,
  FiShield,
} from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import GarageMap from '../components/GarageMap';

const QUICK_BRANDS = [
  'Audi',
  'BMW',
  'Mercedes-Benz',
  'Volkswagen',
  'Opel',
  'Ford',
  'Peugeot',
  'Renault',
  'Citroën',
  'Toyota',
  'Hyundai',
  'Kia',
  'Volvo',
  'SEAT',
  'Skoda',
  'Tesla',
  'Other',
];

const Home = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { garages } = useGarages();
  const [quickBrand, setQuickBrand] = useState('');
  const [quickPlate, setQuickPlate] = useState('');

  const featuredGarages = useMemo(() => {
    const pick = [];
    const byCountry = {
      LU: garages.filter((g) => g.country === 'LU'),
      BE: garages.filter((g) => g.country === 'BE'),
      FR: garages.filter((g) => g.country === 'FR'),
      DE: garages.filter((g) => g.country === 'DE'),
    };
    if (byCountry.LU[0]) pick.push(byCountry.LU[0]);
    if (byCountry.LU[1]) pick.push(byCountry.LU[1]);
    if (byCountry.BE[0]) pick.push(byCountry.BE[0]);
    if (byCountry.FR[0]) pick.push(byCountry.FR[0]);
    if (byCountry.DE[1]) pick.push(byCountry.DE[1]);
    if (byCountry.DE[4]) pick.push(byCountry.DE[4]);
    return pick.length >= 6 ? pick.slice(0, 6) : garages.slice(0, 6);
  }, [garages]);

  const handleQuickStart = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickBrand) params.set('brand', quickBrand);
    if (quickPlate.trim()) params.set('plate', quickPlate.trim().toUpperCase());
    const qs = params.toString();
    navigate(qs ? `/fix-it?${qs}` : '/fix-it');
  };

  return (
    <Box bg="#F6F7F9">
      {/* HERO: Clean European Marketplace Split + Plate/Brand Quick-Start */}
      <Box bg="white" borderBottom="1px solid #E2E7EE" pt={{ base: 8, md: 14 }} pb={{ base: 10, md: 16 }}>
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={{ base: 8, lg: 10 }} alignItems="center">
            <VStack gridColumn={{ lg: 'span 6' }} align="start" spacing={5}>
              <Heading
                as="h1"
                fontSize={{ base: '3xl', sm: '4xl', md: '5xl' }}
                fontWeight="800"
                lineHeight="1.08"
                color="#0F213D"
              >
                {t('homeTitle')}
              </Heading>

              <Text fontSize={{ base: 'md', md: 'lg' }} color="#42526B" fontWeight="600" lineHeight="1.5">
                {t('homeSubtitle')}
              </Text>

              <Text fontSize={{ base: 'sm', md: 'md' }} color="#42526B" maxW="540px" lineHeight="1.65">
                {t('homeHeroDesc')}
              </Text>

              {/* Inline Brand + EU License Plate Quick-Start Bar */}
              <Box
                as="form"
                onSubmit={handleQuickStart}
                w="100%"
                bg="#F6F7F9"
                p={3}
                borderRadius="xl"
                border="1px solid #E2E7EE"
              >
                <Flex direction={{ base: 'column', sm: 'row' }} gap={2.5} align="stretch">
                  <Select
                    aria-label={t('homeSelectBrandQuick')}
                    placeholder={t('homeSelectBrandQuick')}
                    value={quickBrand}
                    onChange={(e) => setQuickBrand(e.target.value)}
                    bg="white"
                    h="48px"
                    flex={{ sm: '1' }}
                    borderColor="#CBD5E1"
                  >
                    {QUICK_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b === 'Other' ? t('fixItCarBrandOther') : b}
                      </option>
                    ))}
                  </Select>

                  {/* Authentic EU Plate Input */}
                  <Flex
                    flex={{ sm: '1.15' }}
                    h="48px"
                    bg="white"
                    border="1.5px solid #CBD5E1"
                    borderRadius="lg"
                    overflow="hidden"
                    align="center"
                    _focusWithin={{ borderColor: '#1B4FD8' }}
                  >
                    <Flex
                      h="100%"
                      px={2.5}
                      bg="#1B4FD8"
                      color="white"
                      align="center"
                      justify="center"
                      fontSize="xs"
                      fontWeight="800"
                      letterSpacing="0.05em"
                      flexShrink={0}
                      aria-hidden="true"
                    >
                      L
                    </Flex>
                    <Input
                      aria-label={t('fixItPlateNumber')}
                      placeholder={t('homePlatePlaceholder')}
                      value={quickPlate}
                      onChange={(e) => setQuickPlate(e.target.value.toUpperCase())}
                      border="none"
                      bg="transparent"
                      h="100%"
                      fontWeight="600"
                      letterSpacing="0.04em"
                      _focus={{ boxShadow: 'none' }}
                      maxLength={15}
                    />
                  </Flex>

                  <Button
                    type="submit"
                    variant="primary"
                    h="48px"
                    px={6}
                    flexShrink={0}
                    rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                  >
                    {t('homePlateCta')}
                  </Button>
                </Flex>
              </Box>

              {/* Calm Reassurance Row + Secondary Directory Link */}
              <Flex
                w="100%"
                justify="space-between"
                align={{ base: 'start', sm: 'center' }}
                direction={{ base: 'column', sm: 'row' }}
                gap={3}
                pt={1}
              >
                <HStack spacing={4} flexWrap="wrap" color="#42526B" fontSize="xs" fontWeight="600">
                  <HStack spacing={1.5}>
                    <Icon as={FiCheckCircle} color="#0E8A5F" boxSize={4} aria-hidden="true" />
                    <Text>{t('homeTrustFree')}</Text>
                  </HStack>
                  <HStack spacing={1.5}>
                    <Icon as={FiCheckCircle} color="#0E8A5F" boxSize={4} aria-hidden="true" />
                    <Text>{t('homeTrustFast')}</Text>
                  </HStack>
                  <HStack spacing={1.5}>
                    <Icon as={FiShield} color="#1B4FD8" boxSize={4} aria-hidden="true" />
                    <Text>{t('homeTrustNoObligation')}</Text>
                  </HStack>
                </HStack>

                <Button
                  as={RouterLink}
                  to="/garages"
                  variant="link"
                  size="sm"
                  color="#1B4FD8"
                  fontWeight="700"
                  rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                >
                  {t('homeSecondaryCta')}
                </Button>
              </Flex>
            </VStack>

            {/* Right Column: Clean Editorial Workshop Photograph */}
            <Box gridColumn={{ lg: 'span 6' }}>
              <Box
                borderRadius="2xl"
                overflow="hidden"
                border="1px solid #E2E7EE"
                boxShadow="0 14px 36px rgba(15, 33, 61, 0.1)"
                bg="#0F213D"
                position="relative"
              >
                <Box
                  as="img"
                  src="/images/hero-workshop.jpg"
                  alt={t('homeHeroImgAlt')}
                  w="100%"
                  aspectRatio="16 / 10"
                  objectFit="cover"
                  display="block"
                />
                <Flex
                  px={4}
                  py={3}
                  bg="rgba(15, 33, 61, 0.9)"
                  color="white"
                  justify="space-between"
                  align="center"
                  gap={3}
                  flexWrap="wrap"
                >
                  <HStack spacing={2}>
                    <Icon as={FiMapPin} color="#60A5FA" boxSize={4} aria-hidden="true" />
                    <Text fontSize="xs" fontWeight="600">
                      {t('homeHeroCaption')}
                    </Text>
                  </HStack>
                  <Badge
                    bg="rgba(14, 138, 95, 0.25)"
                    color="#6EE7B7"
                    fontSize="11px"
                    px={2.5}
                    py={0.5}
                    borderRadius="full"
                    textTransform="none"
                  >
                    {t('garagesVerifiedBadge')}
                  </Badge>
                </Flex>
              </Box>
            </Box>
          </SimpleGrid>
        </Container>
      </Box>

      {/* REAL REPAIR QUALITY (Before/After Slider) + PROCESS */}
      <Box py={{ base: 12, md: 16 }} bg="#F6F7F9">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={{ base: 8, lg: 12 }} alignItems="center">
            <Box gridColumn={{ lg: 'span 6' }}>
              <Heading as="h2" fontSize={{ base: 'xl', md: '2xl' }} color="#0F213D" mb={4}>
                {t('sliderTitle')}
              </Heading>
              <BeforeAfterSlider />
            </Box>

            <VStack gridColumn={{ lg: 'span 6' }} align="stretch" spacing={5}>
              <Box>
                <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} color="#0F213D" mb={2}>
                  {t('homeHowItWorks')}
                </Heading>
                <Text fontSize="md" color="#42526B">
                  {t('homeHowItWorksSub')}
                </Text>
              </Box>

              <VStack align="stretch" spacing={0} bg="white" borderRadius="xl" border="1px solid #E2E7EE" divider={<Box borderBottom="1px solid #E2E7EE" />}>
                {[
                  { n: '1', title: t('homeStep1Title'), desc: t('homeStep1Desc') },
                  { n: '2', title: t('homeStep2Title'), desc: t('homeStep2Desc') },
                  { n: '3', title: t('homeStep3Title'), desc: t('homeStep3Desc') },
                ].map((step) => (
                  <HStack key={step.n} align="start" spacing={4} p={{ base: 4, md: 5 }}>
                    <Flex
                      w="30px"
                      h="30px"
                      borderRadius="full"
                      bg="#EEF2FF"
                      color="#1B4FD8"
                      fontFamily="heading"
                      fontWeight="700"
                      fontSize="sm"
                      align="center"
                      justify="center"
                      flexShrink={0}
                      className="tabular-nums"
                    >
                      {step.n}
                    </Flex>
                    <Box>
                      <Text fontWeight="700" color="#0F213D" fontSize="md" mb={1}>
                        {step.title}
                      </Text>
                      <Text fontSize="sm" color="#42526B" lineHeight="1.6">
                        {step.desc}
                      </Text>
                    </Box>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          </SimpleGrid>
        </Container>
      </Box>

      {/* INTERACTIVE REGIONAL COVERAGE MAP + FEATURED WORKSHOPS */}
      <Box py={{ base: 12, md: 16 }} bg="white" borderTop="1px solid #E2E7EE" borderBottom="1px solid #E2E7EE">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Flex
            direction={{ base: 'column', md: 'row' }}
            justify="space-between"
            align={{ base: 'start', md: 'end' }}
            gap={4}
            mb={8}
          >
            <Box>
              <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} color="#0F213D" mb={2}>
                {t('homeMapTitle')}
              </Heading>
              <Text fontSize="md" color="#42526B">
                {t('homeMapSub')}
              </Text>
            </Box>
            <Button
              as={RouterLink}
              to="/garages"
              variant="subtleOutline"
              h="42px"
              px={5}
              rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
              flexShrink={0}
            >
              {t('homeViewAllGarages').replace('{count}', garages.length)}
            </Button>
          </Flex>

          <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={6} alignItems="stretch">
            <Box gridColumn={{ lg: 'span 7' }}>
              <GarageMap garages={garages} height={{ base: '320px', lg: '460px' }} />
            </Box>

            <VStack gridColumn={{ lg: 'span 5' }} align="stretch" spacing={2.5} justify="space-between">
              {featuredGarages.map((garage) => (
                <Flex
                  key={garage.slug}
                  as={RouterLink}
                  to={`/garages/${garage.slug}`}
                  align="center"
                  justify="space-between"
                  gap={3}
                  p={3.5}
                  bg="#F6F7F9"
                  borderRadius="xl"
                  border="1px solid #E2E7EE"
                  _hover={{
                    textDecoration: 'none',
                    bg: 'white',
                    borderColor: '#1B4FD8',
                    boxShadow: '0 4px 14px rgba(15, 33, 61, 0.06)',
                  }}
                >
                  <Box minW={0}>
                    <HStack spacing={2} mb={0.5}>
                      <Text fontSize="xs" fontWeight="700" color="#1B4FD8">
                        {garage.country} · {garage.town}
                      </Text>
                      <Text fontSize="xs" fontWeight="600" color="#0E8A5F">
                        {t('garagesVerifiedBadge')}
                      </Text>
                    </HStack>
                    <Text fontWeight="700" fontSize="sm" color="#0F213D" noOfLines={1}>
                      {garage.name}
                    </Text>
                    <Text fontSize="xs" color="#42526B" noOfLines={1}>
                      {garage.specialties}
                    </Text>
                  </Box>
                  <Icon as={FiArrowRight} color="#42526B" flexShrink={0} aria-hidden="true" />
                </Flex>
              ))}
            </VStack>
          </SimpleGrid>
        </Container>
      </Box>

      {/* FOR INDEPENDENT BODY SHOP OWNERS */}
      <Box py={{ base: 10, md: 14 }} bg="#F6F7F9">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Box
            bg="#0F213D"
            color="white"
            borderRadius="2xl"
            p={{ base: 7, md: 10 }}
            boxShadow="0 16px 36px rgba(15, 33, 61, 0.14)"
          >
            <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={6} alignItems="center">
              <VStack gridColumn={{ lg: 'span 7' }} align="start" spacing={3}>
                <Heading as="h2" fontSize={{ base: 'xl', md: '2xl' }} color="white">
                  {t('ownerBannerTitle')}
                </Heading>
                <Text fontSize="sm" color="#CBD5E1" lineHeight="1.65" maxW="620px">
                  {t('ownerBannerDesc')}
                </Text>
              </VStack>

              <Flex
                gridColumn={{ lg: 'span 5' }}
                direction={{ base: 'column', sm: 'row' }}
                gap={3}
                justify={{ base: 'stretch', lg: 'flex-end' }}
              >
                <Button
                  as={RouterLink}
                  to="/garages"
                  variant="primary"
                  h="46px"
                  px={5}
                  rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                >
                  {t('ownerBannerFindBtn')}
                </Button>
                <Button
                  as="a"
                  href="mailto:info@garagefy.app?subject=Garagefy%20Body%20Shop%20Listing"
                  bg="rgba(255, 255, 255, 0.1)"
                  color="white"
                  border="1px solid rgba(255, 255, 255, 0.25)"
                  _hover={{ bg: 'rgba(255, 255, 255, 0.18)' }}
                  h="46px"
                  px={5}
                >
                  {t('ownerBannerContactBtn')}
                </Button>
              </Flex>
            </SimpleGrid>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
