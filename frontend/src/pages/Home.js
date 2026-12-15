import React, { useMemo } from 'react';
import {
  Box,
  Container,
  Heading,
  VStack,
  HStack,
  Text,
  Button,
  Icon,
  Badge,
  SimpleGrid,
  Flex,
} from '@chakra-ui/react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  FiCamera,
  FiShield,
  FiCheckCircle,
  FiArrowRight,
  FiMapPin,
  FiAward,
  FiTool,
} from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarages } from '../hooks/useGarages';
import Car3DViewer from '../components/Car3DViewer';
import TiltCard3D from '../components/TiltCard3D';

const Home = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { garages } = useGarages();

  // Pick a balanced showcase across LU, BE, FR, DE
  const featuredGarages = useMemo(() => {
    const pick = [];
    const byCountry = {
      LU: garages.filter((g) => g.country === 'LU'),
      BE: garages.filter((g) => g.country === 'BE'),
      FR: garages.filter((g) => g.country === 'FR'),
      DE: garages.filter((g) => g.country === 'DE'),
    };
    if (byCountry.LU[0]) pick.push(byCountry.LU[0]);
    if (byCountry.LU[9]) pick.push(byCountry.LU[9]);
    if (byCountry.LU[18]) pick.push(byCountry.LU[18]);
    if (byCountry.BE[0]) pick.push(byCountry.BE[0]);
    if (byCountry.FR[0]) pick.push(byCountry.FR[0]);
    if (byCountry.DE[0]) pick.push(byCountry.DE[0]);
    return pick.length >= 6 ? pick.slice(0, 6) : garages.slice(0, 6);
  }, [garages]);

  return (
    <Box>
      {/* HERO SECTION — Automotive Studio + Interactive 3D Car */}
      <Box className="studio-grid-bg" color="white" pt={{ base: 8, md: 14 }} pb={{ base: 12, md: 16 }}>
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 8, lg: 12 }} alignItems="center">
            <VStack align={{ base: 'center', lg: 'start' }} textAlign={{ base: 'center', lg: 'left' }} spacing={5}>
              <Badge
                px={3.5}
                py={1.5}
                borderRadius="full"
                bg="rgba(234, 88, 12, 0.16)"
                color="#FB923C"
                border="1px solid"
                borderColor="rgba(251, 146, 60, 0.35)"
                fontSize="xs"
                fontWeight="700"
                letterSpacing="0.04em"
                textTransform="uppercase"
                whiteSpace="normal"
                textAlign="center"
                maxW="100%"
              >
                {t('heroBadge')}
              </Badge>

              <Heading
                as="h1"
                fontSize={{ base: '3xl', sm: '4xl', md: '5xl' }}
                fontWeight="700"
                lineHeight="1.08"
                color="white"
              >
                {t('homeTitle')}
                <Text as="span" display="block" color="#FB923C" mt={1.5}>
                  {t('homeSubtitle')}
                </Text>
              </Heading>

              <Text fontSize={{ base: 'md', md: 'lg' }} color="gray.300" maxW="540px" lineHeight="1.65">
                {t('homeHeroDesc')}
              </Text>

              <Flex
                direction={{ base: 'column', sm: 'row' }}
                gap={3}
                w={{ base: '100%', sm: 'auto' }}
                pt={1}
              >
                <Button
                  variant="primary"
                  size="lg"
                  h="52px"
                  px={7}
                  onClick={() => navigate('/fix-it')}
                  rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                >
                  {t('homeCtaButton')}
                </Button>
                <Button
                  as={RouterLink}
                  to="/garages"
                  variant="darkOutline"
                  size="lg"
                  h="52px"
                  px={6}
                  leftIcon={<Icon as={FiMapPin} aria-hidden="true" />}
                >
                  {t('homeSecondaryCta')}
                </Button>
              </Flex>

              <HStack spacing={{ base: 4, md: 6 }} pt={2} flexWrap="wrap" justify={{ base: 'center', lg: 'flex-start' }}>
                <HStack spacing={1.5}>
                  <Icon as={FiCheckCircle} color="#10B981" boxSize={4} aria-hidden="true" />
                  <Text fontSize="sm" color="gray.300" fontWeight="500">{t('homeTrustFree')}</Text>
                </HStack>
                <HStack spacing={1.5}>
                  <Icon as={FiCheckCircle} color="#10B981" boxSize={4} aria-hidden="true" />
                  <Text fontSize="sm" color="gray.300" fontWeight="500">{t('homeTrustFast')}</Text>
                </HStack>
                <HStack spacing={1.5}>
                  <Icon as={FiCheckCircle} color="#10B981" boxSize={4} aria-hidden="true" />
                  <Text fontSize="sm" color="gray.300" fontWeight="500">{t('homeTrustNoObligation')}</Text>
                </HStack>
              </HStack>

              {/* Marketplace Stats Strip */}
              <SimpleGrid
                columns={3}
                spacing={3}
                w="100%"
                maxW="500px"
                pt={4}
                borderTop="1px solid"
                borderColor="rgba(148, 163, 184, 0.18)"
              >
                <Box>
                  <Text fontFamily="heading" fontSize={{ base: '2xl', md: '3xl' }} fontWeight="700" color="white">
                    {garages.length}
                  </Text>
                  <Text fontSize="xs" color="gray.400">
                    {t('statShopsLabel')}
                  </Text>
                </Box>
                <Box>
                  <Text fontFamily="heading" fontSize={{ base: '2xl', md: '3xl' }} fontWeight="700" color="#38BDF8">
                    4
                  </Text>
                  <Text fontSize="xs" color="gray.400">
                    {t('statBorderLabel')}
                  </Text>
                </Box>
                <Box>
                  <Text fontFamily="heading" fontSize={{ base: '2xl', md: '3xl' }} fontWeight="700" color="#10B981">
                    €0
                  </Text>
                  <Text fontSize="xs" color="gray.400">
                    {t('statFeeLabel')}
                  </Text>
                </Box>
              </SimpleGrid>
            </VStack>

            {/* Right: Interactive 3D Car Inspection Showcase */}
            <Box w="100%">
              <Car3DViewer
                interactive
                onToggleZone={(zoneId) => {
                  navigate(`/fix-it?zone=${encodeURIComponent(zoneId)}`);
                }}
              />
            </Box>
          </SimpleGrid>
        </Container>
      </Box>

      {/* HOW IT WORKS — 3D Tilt Cards */}
      <Box py={{ base: 12, md: 16 }} bg="#F8FAFC">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <VStack spacing={3} textAlign="center" mb={{ base: 8, md: 12 }}>
            <Heading as="h2" fontSize={{ base: '2xl', md: '4xl' }} color="#0F172A">
              {t('homeHowItWorks')}
            </Heading>
            <Text fontSize={{ base: 'md', md: 'lg' }} color="#475569" maxW="620px">
              {t('homeHowItWorksSub')}
            </Text>
          </VStack>

          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
            {[
              {
                num: t('homeStep1Badge'),
                icon: FiCamera,
                accent: '#EA580C',
                bg: '#FFF7ED',
                title: t('homeStep1Title'),
                desc: t('homeStep1Desc'),
              },
              {
                num: t('homeStep2Badge'),
                icon: FiShield,
                accent: '#0284C7',
                bg: '#F0F9FF',
                title: t('homeStep2Title'),
                desc: t('homeStep2Desc'),
              },
              {
                num: t('homeStep3Badge'),
                icon: FiCheckCircle,
                accent: '#059669',
                bg: '#ECFDF5',
                title: t('homeStep3Title'),
                desc: t('homeStep3Desc'),
              },
            ].map((step) => (
              <TiltCard3D key={step.num}>
                <Box
                  bg="white"
                  p={{ base: 6, md: 8 }}
                  borderRadius="2xl"
                  border="1px solid"
                  borderColor="#E2E8F0"
                  boxShadow="0 4px 20px rgba(15, 23, 42, 0.05)"
                  h="100%"
                >
                  <Flex justify="space-between" align="center" mb={5}>
                    <Box p={3} borderRadius="xl" bg={step.bg}>
                      <Icon as={step.icon} boxSize={6} color={step.accent} aria-hidden="true" />
                    </Box>
                    <Text fontFamily="heading" fontSize="2xl" fontWeight="700" color="#CBD5E1">
                      {step.num}
                    </Text>
                  </Flex>
                  <Heading as="h3" fontSize="xl" color="#0F172A" mb={2.5}>
                    {step.title}
                  </Heading>
                  <Text fontSize="sm" color="#475569" lineHeight="1.65">
                    {step.desc}
                  </Text>
                </Box>
              </TiltCard3D>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* FEATURED VERIFIED BODY SHOPS */}
      <Box py={{ base: 12, md: 16 }} bg="white" borderTop="1px solid #E2E8F0" borderBottom="1px solid #E2E8F0">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Flex
            direction={{ base: 'column', md: 'row' }}
            justify="space-between"
            align={{ base: 'start', md: 'end' }}
            gap={4}
            mb={{ base: 8, md: 10 }}
          >
            <Box>
              <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} color="#0F172A" mb={2}>
                {t('homeFeaturedTitle')}
              </Heading>
              <Text fontSize="md" color="#475569">
                {t('homeFeaturedSub')}
              </Text>
            </Box>
            <Button
              as={RouterLink}
              to="/garages"
              variant="outline"
              borderColor="#CBD5E1"
              color="#0F172A"
              _hover={{ bg: '#F8FAFC', borderColor: '#0F172A' }}
              rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
              flexShrink={0}
            >
              {t('homeViewAllGarages').replace('{count}', garages.length)}
            </Button>
          </Flex>

          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={5}>
            {featuredGarages.map((garage) => (
              <TiltCard3D key={garage.slug}>
                <Flex
                  as={RouterLink}
                  to={`/garages/${garage.slug}`}
                  direction="column"
                  justify="space-between"
                  bg="#F8FAFC"
                  p={6}
                  borderRadius="2xl"
                  border="1px solid"
                  borderColor="#E2E8F0"
                  h="100%"
                  _hover={{
                    textDecoration: 'none',
                    borderColor: '#0284C7',
                    bg: 'white',
                    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)',
                  }}
                >
                  <Box>
                    <Flex justify="space-between" align="center" mb={3} gap={2}>
                      <Badge
                        px={2.5}
                        py={0.5}
                        borderRadius="full"
                        bg="#E0F2FE"
                        color="#0369A1"
                        fontSize="xs"
                        fontWeight="700"
                      >
                        {garage.country} · {garage.town}
                      </Badge>
                      <HStack spacing={1} color="#059669">
                        <Icon as={FiAward} boxSize={3.5} aria-hidden="true" />
                        <Text fontSize="xs" fontWeight="600">
                          {t('garagesVerifiedBadge')}
                        </Text>
                      </HStack>
                    </Flex>
                    <Heading as="h3" fontSize="lg" color="#0F172A" mb={2}>
                      {garage.name}
                    </Heading>
                    <Text fontSize="xs" color="#64748B" mb={3} noOfLines={1}>
                      {garage.address}
                    </Text>
                    <Text fontSize="sm" color="#475569" noOfLines={2} lineHeight="1.5">
                      {garage.specialties}
                    </Text>
                  </Box>

                  <HStack pt={4} mt={4} borderTop="1px solid #E2E8F0" justify="space-between" color="#0284C7">
                    <Text fontSize="sm" fontWeight="600">
                      {t('garagesViewProfile')}
                    </Text>
                    <Icon as={FiArrowRight} aria-hidden="true" />
                  </HStack>
                </Flex>
              </TiltCard3D>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* FOR BODY SHOP OWNERS SECTION */}
      <Box py={{ base: 12, md: 16 }} bg="#F8FAFC">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Box
            bg="#0B1120"
            color="white"
            borderRadius="3xl"
            p={{ base: 7, md: 12 }}
            border="1px solid"
            borderColor="#1E293B"
            boxShadow="0 20px 50px rgba(15, 23, 42, 0.16)"
          >
            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8} alignItems="center">
              <VStack align="start" spacing={4}>
                <HStack spacing={2}>
                  <Icon as={FiTool} color="#FB923C" boxSize={4} aria-hidden="true" />
                  <Text fontSize="xs" fontWeight="700" color="#FB923C" textTransform="uppercase" letterSpacing="0.06em">
                    {t('ownerBannerEyebrow')}
                  </Text>
                </HStack>
                <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} color="white">
                  {t('ownerBannerTitle')}
                </Heading>
                <Text fontSize="md" color="gray.300" lineHeight="1.65">
                  {t('ownerBannerDesc')}
                </Text>
              </VStack>

              <Flex direction={{ base: 'column', sm: 'row' }} gap={3} justify={{ base: 'stretch', lg: 'flex-end' }}>
                <Button
                  as={RouterLink}
                  to="/garages"
                  variant="primary"
                  size="lg"
                  h="50px"
                  px={6}
                  rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                >
                  {t('ownerBannerFindBtn')}
                </Button>
                <Button
                  as="a"
                  href="mailto:info@garagefy.app?subject=Garagefy%20Body%20Shop%20Listing"
                  variant="darkOutline"
                  size="lg"
                  h="50px"
                  px={6}
                >
                  {t('ownerBannerContactBtn')}
                </Button>
              </Flex>
            </SimpleGrid>
          </Box>
        </Container>
      </Box>

      {/* FINAL BOTTOM CTA */}
      <Box py={{ base: 10, md: 14 }} bg="white" borderTop="1px solid #E2E8F0">
        <Container maxW="container.md" textAlign="center" px={4}>
          <VStack spacing={5}>
            <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} color="#0F172A">
              {t('homeCtaBottom')}
            </Heading>
            <HStack spacing={4} flexWrap="wrap" justify="center" color="#475569" fontSize="sm">
              <HStack spacing={1.5}>
                <Icon as={FiCheckCircle} color="#059669" aria-hidden="true" />
                <Text>{t('homeTrustBadgeFree')}</Text>
              </HStack>
              <HStack spacing={1.5}>
                <Icon as={FiCheckCircle} color="#059669" aria-hidden="true" />
                <Text>{t('homeTrustBadgeNoObligation')}</Text>
              </HStack>
              <HStack spacing={1.5}>
                <Icon as={FiCheckCircle} color="#059669" aria-hidden="true" />
                <Text>{t('homeTrustBadge2Days')}</Text>
              </HStack>
            </HStack>
            <Button
              variant="primary"
              size="lg"
              h="54px"
              px={10}
              onClick={() => navigate('/fix-it')}
              rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
            >
              {t('homeCtaButton')}
            </Button>
          </VStack>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
