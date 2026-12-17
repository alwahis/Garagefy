import React, { useMemo } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  Badge,
  SimpleGrid,
  Flex,
  Icon,
  Wrap,
  WrapItem,
  useToast,
} from '@chakra-ui/react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import {
  FiMapPin,
  FiPhone,
  FiGlobe,
  FiArrowRight,
  FiArrowLeft,
  FiShare2,
  FiCheckCircle,
  FiTool,
  FiMail,
} from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarageBySlug } from '../hooks/useGarages';
import GarageMap from '../components/GarageMap';

const GarageDetail = () => {
  const { slug } = useParams();
  const { t } = useLanguage();
  const { garage, garages } = useGarageBySlug(slug);
  const toast = useToast();

  const nearbyGarages = useMemo(() => {
    if (!garage) return [];
    const sameCountry = garages.filter((g) => g.slug !== garage.slug && g.country === garage.country);
    const others = garages.filter((g) => g.slug !== garage.slug && g.country !== garage.country);
    return [...sameCountry, ...others].slice(0, 3);
  }, [garage, garages]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${garage.name} — Garagefy`, url: shareUrl });
        return;
      }
    } catch (_e) {
      // Fallback to clipboard copy
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: t('garageShareCopied'),
        status: 'success',
        duration: 2500,
        isClosable: true,
      });
    } catch (_e) {
      toast({
        title: shareUrl,
        status: 'info',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  if (!garage) {
    return (
      <Box className="garagefy-yellow-canvas" minH="calc(100vh - 64px)" py={16} px={4}>
        <Container maxW="container.md">
          <Box
            className="garagefy-card"
            p={{ base: 8, md: 12 }}
            borderRadius="2xl"
            borderTop="4px solid #0B5ED7"
            textAlign="center"
          >
            <VStack spacing={4}>
              <Heading as="h1" size="lg" color="#0D1F44">
                {t('garageNotFoundTitle')}
              </Heading>
              <Text color="#475569">{t('garageNotFoundDesc')}</Text>
              <Button
                as={RouterLink}
                to="/garages"
                variant="primary"
                leftIcon={<Icon as={FiArrowLeft} aria-hidden="true" />}
              >
                {t('garageBackToDir')}
              </Button>
            </VStack>
          </Box>
        </Container>
      </Box>
    );
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${garage.name}, ${garage.address}`
  )}`;
  const ownerMailto = `mailto:info@garagefy.app?subject=${encodeURIComponent(
    t('garageOwnerMailSubject').replace('{name}', garage.name)
  )}`;
  const countryLabelKey = `country${garage.country}`;

  return (
    <Box className="garagefy-yellow-canvas" minH="calc(100vh - 64px)">
      <Container maxW="1060px" py={{ base: 6, md: 10 }} px={{ base: 4, md: 6 }}>
        {/* Breadcrumb & Back Link */}
        <Flex justify="space-between" align="center" flexWrap="wrap" gap={3} mb={6}>
          <HStack
            spacing={2}
            fontSize="xs"
            color="#0D1F44"
            bg="rgba(255, 255, 255, 0.88)"
            px={3.5}
            py={1.5}
            borderRadius="full"
            border="1px solid rgba(13, 31, 68, 0.10)"
            flexWrap="wrap"
          >
            <Text as={RouterLink} to="/" fontWeight="600" _hover={{ color: '#0B5ED7' }}>
              {t('garageBreadcrumbHome')}
            </Text>
            <Text opacity={0.5}>/</Text>
            <Text as={RouterLink} to="/garages" fontWeight="600" _hover={{ color: '#0B5ED7' }}>
              {t('garageBreadcrumbDir')}
            </Text>
            <Text opacity={0.5}>/</Text>
            <Text fontWeight="700" noOfLines={1}>
              {garage.name}
            </Text>
          </HStack>

          <Button
            as={RouterLink}
            to="/garages"
            size="sm"
            variant="outline"
            h="36px"
            px={4}
            leftIcon={<Icon as={FiArrowLeft} aria-hidden="true" />}
          >
            {t('garageBackToDir')}
          </Button>
        </Flex>

        {/* Main 2-Column Layout (7 / 5 on desktop) */}
        <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={6} alignItems="start">
          {/* Left 7 Columns: Workshop Identity, Map, Process & Owner Claim */}
          <VStack gridColumn={{ lg: 'span 7' }} spacing={6} align="stretch">
            {/* Elevated Workshop Identity Card + Map */}
            <Box
              className="garagefy-card"
              p={{ base: 6, md: 8 }}
              borderRadius="2xl"
              borderTop="4px solid #0B5ED7"
            >
              <VStack align="stretch" spacing={5}>
                <Flex justify="space-between" align="start" flexWrap="wrap" gap={3}>
                  <HStack spacing={2} flexWrap="wrap">
                    <Badge
                      px={3}
                      py={1}
                      borderRadius="full"
                      bg="#E8F7F0"
                      color="#0E8A5F"
                      fontSize="xs"
                      fontWeight="700"
                      display="inline-flex"
                      alignItems="center"
                      gap={1.5}
                    >
                      <Icon as={FiCheckCircle} boxSize={3.5} aria-hidden="true" />
                      {t('garagesVerifiedBadge')}
                    </Badge>
                    <Badge
                      px={3}
                      py={1}
                      borderRadius="full"
                      bg="#FFF6CC"
                      color="#0D1F44"
                      border="1px solid #F2D25C"
                      fontSize="xs"
                      fontWeight="700"
                    >
                      {t(countryLabelKey)} · {garage.town}
                    </Badge>
                  </HStack>

                  <Button
                    variant="outline"
                    size="sm"
                    h="36px"
                    px={3.5}
                    leftIcon={<Icon as={FiShare2} aria-hidden="true" />}
                    onClick={handleShare}
                  >
                    {t('garageShareBtn')}
                  </Button>
                </Flex>

                <Box>
                  <Heading as="h1" fontSize={{ base: '2xl', sm: '3xl' }} color="#0D1F44" lineHeight="1.15" mb={2}>
                    {garage.name}
                  </Heading>
                  <HStack spacing={2} color="#475569" fontSize="sm">
                    <Icon as={FiMapPin} color="#0B5ED7" flexShrink={0} aria-hidden="true" />
                    <Text>{garage.address}</Text>
                  </HStack>
                </Box>

                {/* Specialties Pills */}
                <Box pt={2} borderTop="1px solid rgba(13, 31, 68, 0.08)">
                  <HStack spacing={2} mb={3}>
                    <Icon as={FiTool} color="#0B5ED7" boxSize={4} aria-hidden="true" />
                    <Heading as="h2" size="sm" color="#0D1F44">
                      {t('garageServicesTitle')}
                    </Heading>
                  </HStack>

                  {garage.specialties_list && garage.specialties_list.length > 0 ? (
                    <Wrap spacing={2}>
                      {garage.specialties_list.map((spec, idx) => (
                        <WrapItem key={idx}>
                          <Badge
                            px={3}
                            py={1.5}
                            borderRadius="lg"
                            bg="#EBF3FF"
                            color="#0B5ED7"
                            fontSize="xs"
                            fontWeight="600"
                            textTransform="none"
                          >
                            {spec}
                          </Badge>
                        </WrapItem>
                      ))}
                    </Wrap>
                  ) : (
                    <Text fontSize="sm" color="#475569">
                      {t('garageServicesFallback')}
                    </Text>
                  )}
                </Box>

                {/* Compact Zoomed OpenStreetMap Location */}
                <Box borderRadius="xl" overflow="hidden" h="260px">
                  <GarageMap garages={[garage]} focusedSlug={garage.slug} height="260px" singleZoom={13} />
                </Box>
              </VStack>
            </Box>

            {/* Concise 3-Step Quote Process Card */}
            <Box className="garagefy-card" p={{ base: 6, md: 7 }} borderRadius="2xl">
              <Heading as="h2" size="md" color="#0D1F44" mb={5}>
                {t('garageHowWorksTitle').replace('{name}', garage.name)}
              </Heading>
              <VStack spacing={3.5} align="stretch">
                {[
                  { title: t('garageHow1Title'), desc: t('garageHow1Desc') },
                  { title: t('garageHow2Title'), desc: t('garageHow2Desc') },
                  { title: t('garageHow3Title'), desc: t('garageHow3Desc').replace('{name}', garage.name) },
                ].map((item, idx) => (
                  <HStack
                    key={idx}
                    align="start"
                    spacing={3.5}
                    p={4}
                    bg="#F8FAFC"
                    borderRadius="xl"
                    border="1px solid rgba(13, 31, 68, 0.08)"
                  >
                    <Flex
                      w="28px"
                      h="28px"
                      borderRadius="full"
                      bg="#0B5ED7"
                      color="white"
                      align="center"
                      justify="center"
                      fontSize="xs"
                      fontWeight="800"
                      flexShrink={0}
                      className="tabular-nums"
                    >
                      {idx + 1}
                    </Flex>
                    <Box>
                      <Text fontWeight="700" color="#0D1F44" fontSize="sm" mb={0.5}>
                        {item.title}
                      </Text>
                      <Text fontSize="sm" color="#475569" lineHeight="1.55">
                        {item.desc}
                      </Text>
                    </Box>
                  </HStack>
                ))}
              </VStack>
            </Box>

            {/* Workshop Owner Claim / Update Card */}
            <Box
              bg="#EBF3FF"
              p={{ base: 6, md: 7 }}
              borderRadius="2xl"
              border="1px solid #C5DCFF"
              boxShadow="0 12px 30px -12px rgba(13, 31, 68, 0.14)"
            >
              <Flex
                direction={{ base: 'column', sm: 'row' }}
                justify="space-between"
                align={{ base: 'start', sm: 'center' }}
                gap={4}
              >
                <Box>
                  <Heading as="h3" size="sm" color="#0D1F44" mb={1.5}>
                    {t('garageOwnerBoxTitle').replace('{name}', garage.name)}
                  </Heading>
                  <Text fontSize="sm" color="#163166" maxW="500px">
                    {t('garageOwnerBoxDesc')}
                  </Text>
                </Box>
                <Button
                  as="a"
                  href={ownerMailto}
                  variant="primary"
                  h="44px"
                  px={5}
                  leftIcon={<Icon as={FiMail} aria-hidden="true" />}
                  flexShrink={0}
                >
                  {t('garageOwnerEmailBtn')}
                </Button>
              </Flex>
            </Box>
          </VStack>

          {/* Right 5 Columns Sticky Action Sidebar */}
          <VStack
            gridColumn={{ lg: 'span 5' }}
            spacing={5}
            align="stretch"
            position={{ lg: 'sticky' }}
            top={{ lg: '88px' }}
          >
            <Box
              className="garagefy-card"
              p={6}
              borderRadius="2xl"
              borderTop="4px solid #0B5ED7"
            >
              <VStack align="stretch" spacing={4}>
                <HStack spacing={2} color="#0E8A5F">
                  <Icon as={FiCheckCircle} aria-hidden="true" />
                  <Text fontSize="xs" fontWeight="700" textTransform="uppercase">
                    {t('homeTrustFree')} · {t('homeTrustNoObligation')}
                  </Text>
                </HStack>

                <Text fontSize="sm" color="#475569" lineHeight="1.6">
                  {t('garageRequestQuoteHint').replace('{name}', garage.name)}
                </Text>

                <Button
                  as={RouterLink}
                  to={`/fix-it?garage=${encodeURIComponent(garage.slug)}`}
                  variant="primary"
                  h="50px"
                  w="100%"
                  rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                >
                  {t('garageRequestQuoteBtn')}
                </Button>
              </VStack>
            </Box>

            <Box className="garagefy-card" p={6} borderRadius="2xl">
              <Heading as="h2" size="sm" color="#0D1F44" mb={4}>
                {t('garageLocationTitle')}
              </Heading>
              <VStack align="stretch" spacing={3}>
                <HStack align="start" spacing={2.5} fontSize="sm" color="#475569">
                  <Icon as={FiMapPin} color="#0B5ED7" mt={1} flexShrink={0} aria-hidden="true" />
                  <Text>{garage.address}</Text>
                </HStack>

                <Button
                  as="a"
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  h="44px"
                  leftIcon={<Icon as={FiMapPin} aria-hidden="true" />}
                >
                  {t('garageDirectionsBtn')}
                </Button>

                {garage.phone && (
                  <Button
                    as="a"
                    href={`tel:${garage.phone.replace(/\s+/g, '')}`}
                    variant="outline"
                    h="44px"
                    leftIcon={<Icon as={FiPhone} color="#0B5ED7" aria-hidden="true" />}
                  >
                    {garage.phone}
                  </Button>
                )}

                {garage.website ? (
                  <Button
                    as="a"
                    href={garage.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline"
                    color="#0B5ED7"
                    h="44px"
                    leftIcon={<Icon as={FiGlobe} aria-hidden="true" />}
                  >
                    {t('garageVisitWebsite')}
                  </Button>
                ) : (
                  <Text fontSize="xs" color="#64748B" textAlign="center" pt={1}>
                    {t('garageNoWebsite')}
                  </Text>
                )}
              </VStack>
            </Box>
          </VStack>
        </SimpleGrid>

        {/* Nearby Verified Body Shops */}
        {nearbyGarages.length > 0 && (
          <Box mt={12}>
            <Flex justify="space-between" align="center" mb={5} flexWrap="wrap" gap={3}>
              <Heading as="h2" size="lg" color="#0D1F44">
                {t('garageNearbyTitle')}
              </Heading>
              <Button
                as={RouterLink}
                to="/garages"
                variant="outline"
                size="sm"
                h="38px"
                rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
              >
                {t('garageBackToDir')}
              </Button>
            </Flex>

            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={5}>
              {nearbyGarages.map((other) => (
                <Flex
                  key={other.slug}
                  as={RouterLink}
                  to={`/garages/${other.slug}`}
                  direction="column"
                  justify="space-between"
                  className="garagefy-card"
                  p={5}
                  borderRadius="2xl"
                  transition="transform 180ms ease, border-color 180ms ease"
                  _hover={{
                    transform: 'translateY(-2px)',
                    borderColor: '#0B5ED7',
                    textDecoration: 'none',
                  }}
                >
                  <Box>
                    <Badge
                      px={2.5}
                      py={0.5}
                      borderRadius="full"
                      bg="#FFF6CC"
                      color="#0D1F44"
                      fontSize="11px"
                      fontWeight="700"
                      mb={2}
                    >
                      {other.country} · {other.town}
                    </Badge>
                    <Heading as="h3" size="sm" color="#0D1F44" mb={1.5}>
                      {other.name}
                    </Heading>
                    <Text fontSize="xs" color="#475569" noOfLines={2}>
                      {other.specialties}
                    </Text>
                  </Box>
                  <HStack pt={4} mt={3} borderTop="1px solid rgba(13, 31, 68, 0.08)" justify="space-between" color="#0B5ED7">
                    <Text fontSize="xs" fontWeight="700">
                      {t('garagesViewProfile')}
                    </Text>
                    <Icon as={FiArrowRight} aria-hidden="true" />
                  </HStack>
                </Flex>
              ))}
            </SimpleGrid>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default GarageDetail;
