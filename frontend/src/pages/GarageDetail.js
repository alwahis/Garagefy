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
import GarageCard from '../components/GarageCard';
import { VerifiedBadge, VerifiedExplainer } from '../components/VerifiedInfo';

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
      <Box bg="ink.50" minH="calc(100vh - 64px)" py={{ base: 12, md: 16 }} px={4}>
        <Container maxW="768px" p={0}>
          <Box
            bg="white"
            border="1px solid"
            borderColor="ink.200"
            borderTop="4px solid"
            borderTopColor="brand.600"
            p={{ base: 8, md: 12 }}
            borderRadius="2xl"
            textAlign="center"
          >
            <VStack spacing={4}>
              <Heading as="h1" textStyle="h1">
                {t('garageNotFoundTitle')}
              </Heading>
              <Text textStyle="body" color="ink.700">
                {t('garageNotFoundDesc')}
              </Text>
              <Button
                as={RouterLink}
                to="/garages"
                variant="primary"
                size="md"
                leftIcon={<Icon as={FiArrowLeft} boxSize={4} aria-hidden="true" />}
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
    <Box bg="ink.50" minH="calc(100vh - 64px)">
      {/* Band 1: Yellow Workshop Identity Header */}
      <Box as="section" bg="sun.400" borderBottom="1px solid" borderColor="border.onYellow">
        <Container maxW="1120px" py={{ base: 8, md: 10 }} px={{ base: 4, md: 6 }}>
          <VStack spacing={6} align="stretch">
            {/* Breadcrumb & Back Link */}
            <Flex justify="space-between" align="center" flexWrap="wrap" gap={3}>
              <HStack
                spacing={2}
                fontSize="12px"
                color="ink.900"
                bg="white"
                px={4}
                py={2}
                borderRadius="full"
                border="1px solid"
                borderColor="border.onYellow"
                flexWrap="wrap"
              >
                <Text as={RouterLink} to="/" fontWeight="600" _hover={{ color: 'brand.800' }}>
                  {t('garageBreadcrumbHome')}
                </Text>
                <Text color="ink.600">/</Text>
                <Text as={RouterLink} to="/garages" fontWeight="600" _hover={{ color: 'brand.800' }}>
                  {t('garageBreadcrumbDir')}
                </Text>
                <Text color="ink.600">/</Text>
                <Text fontWeight="700" noOfLines={1}>
                  {garage.name}
                </Text>
              </HStack>

              <Button
                as={RouterLink}
                to="/garages"
                size="sm"
                variant="outlineOnYellow"
                leftIcon={<Icon as={FiArrowLeft} boxSize={4} aria-hidden="true" />}
              >
                {t('garageBackToDir')}
              </Button>
            </Flex>

            {/* Workshop Title, Badges & Share */}
            <Flex justify="space-between" align={{ base: 'flex-start', md: 'flex-end' }} flexWrap="wrap" gap={4}>
              <VStack align="flex-start" spacing={3}>
                <HStack spacing={2} flexWrap="wrap">
                  {garage.verified !== false && <VerifiedBadge onYellow size="md" />}
                  <Badge
                    display="inline-flex"
                    alignItems="center"
                    px={3}
                    py={1}
                    minH="32px"
                    borderRadius="full"
                    bg="white"
                    color="ink.900"
                    border="1px solid"
                    borderColor="border.onYellow"
                    fontSize="12px"
                    fontWeight="700"
                    textTransform="none"
                  >
                    {t(countryLabelKey)} · {garage.town}
                  </Badge>
                </HStack>

                <Heading as="h1" textStyle="h1">
                  {garage.name}
                </Heading>

                <HStack spacing={2} color="ink.800" fontSize="15px" fontWeight="500">
                  <Icon as={FiMapPin} boxSize={4} color="brand.800" flexShrink={0} aria-hidden="true" />
                  <Text>{garage.address}</Text>
                </HStack>

                {garage.reviews && (
                  <Text fontSize="13px" fontWeight="700" color="ink.900">
                    {t('garageListedReviewLabel')} {garage.reviews}
                  </Text>
                )}
              </VStack>

              <Button
                type="button"
                variant="outlineOnYellow"
                size="sm"
                leftIcon={<Icon as={FiShare2} boxSize={4} aria-hidden="true" />}
                onClick={handleShare}
              >
                {t('garageShareBtn')}
              </Button>
            </Flex>
          </VStack>
        </Container>
      </Box>

      {/* Band 2: Main 2-Column Content */}
      <Container maxW="1120px" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
        <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={6} alignItems="start">
          {/* Left 7 Columns */}
          <VStack gridColumn={{ lg: 'span 7' }} spacing={6} align="stretch">
            {/* Specialties & Map Card */}
            <Box
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              p={{ base: 6, md: 8 }}
              borderRadius="2xl"
            >
              <VStack align="stretch" spacing={6}>
                <Box>
                  <HStack spacing={2} mb={4}>
                    <Icon as={FiTool} color="brand.600" boxSize={4} aria-hidden="true" />
                    <Heading as="h2" textStyle="h3">
                      {t('garageServicesTitle')}
                    </Heading>
                  </HStack>

                  {garage.specialties_list && garage.specialties_list.length > 0 ? (
                    <Wrap spacing={2}>
                      {garage.specialties_list.map((spec, idx) => (
                        <WrapItem key={idx}>
                          <Badge
                            px={3}
                            py={1}
                            borderRadius="lg"
                            bg="brand.50"
                            color="brand.800"
                            border="1px solid"
                            borderColor="brand.200"
                            fontSize="13px"
                            fontWeight="600"
                            textTransform="none"
                          >
                            {spec}
                          </Badge>
                        </WrapItem>
                      ))}
                    </Wrap>
                  ) : (
                    <Text textStyle="bodySm" color="ink.700">
                      {t('garageServicesFallback')}
                    </Text>
                  )}
                </Box>

                {/* OpenStreetMap Location */}
                <Box borderRadius="xl" overflow="hidden">
                  <GarageMap garages={[garage]} focusedSlug={garage.slug} height="288px" singleZoom={13} />
                </Box>
              </VStack>
            </Box>

            {/* Plain-language Verified Disclosure Card */}
            <VerifiedExplainer />

            {/* 3-Step Quote Process Card */}
            <Box
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              p={{ base: 6, md: 8 }}
              borderRadius="2xl"
            >
              <Heading as="h2" textStyle="h3" mb={6}>
                {t('garageHowWorksTitle').replace('{name}', garage.name)}
              </Heading>
              <VStack spacing={4} align="stretch">
                {[
                  { title: t('garageHow1Title'), desc: t('garageHow1Desc') },
                  { title: t('garageHow2Title'), desc: t('garageHow2Desc') },
                  { title: t('garageHow3Title'), desc: t('garageHow3Desc').replace('{name}', garage.name) },
                ].map((item, idx) => (
                  <HStack
                    key={idx}
                    align="flex-start"
                    spacing={4}
                    p={4}
                    bg="ink.50"
                    borderRadius="xl"
                    border="1px solid"
                    borderColor="ink.200"
                  >
                    <Flex
                      w="32px"
                      h="32px"
                      borderRadius="full"
                      bg="brand.600"
                      color="white"
                      align="center"
                      justify="center"
                      fontSize="13px"
                      fontWeight="800"
                      flexShrink={0}
                      className="tabular-nums"
                    >
                      {idx + 1}
                    </Flex>
                    <Box>
                      <Text fontWeight="700" color="ink.900" fontSize="15px" mb={1}>
                        {item.title}
                      </Text>
                      <Text textStyle="bodySm" color="ink.700">
                        {item.desc}
                      </Text>
                    </Box>
                  </HStack>
                ))}
              </VStack>
            </Box>

            {/* Workshop Owner Claim / Update Card */}
            <Box
              bg="brand.50"
              p={{ base: 6, md: 8 }}
              borderRadius="2xl"
              border="1px solid"
              borderColor="brand.200"
            >
              <Flex
                direction={{ base: 'column', sm: 'row' }}
                justify="space-between"
                align={{ base: 'flex-start', sm: 'center' }}
                gap={4}
              >
                <Box>
                  <Heading as="h3" fontSize="16px" fontWeight="700" color="ink.900" mb={2}>
                    {t('garageOwnerBoxTitle').replace('{name}', garage.name)}
                  </Heading>
                  <Text textStyle="bodySm" color="ink.700" maxW="480px">
                    {t('garageOwnerBoxDesc')}
                  </Text>
                </Box>
                <Button
                  as="a"
                  href={ownerMailto}
                  variant="primary"
                  size="sm"
                  leftIcon={<Icon as={FiMail} boxSize={4} aria-hidden="true" />}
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
            spacing={6}
            align="stretch"
            position={{ lg: 'sticky' }}
            top={{ lg: '88px' }}
          >
            <Box
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              borderTop="4px solid"
              borderTopColor="brand.600"
              p={6}
              borderRadius="2xl"
            >
              <VStack align="stretch" spacing={4}>
                <HStack spacing={2} color="brand.800">
                  <Icon as={FiCheckCircle} boxSize={4} aria-hidden="true" />
                  <Text fontSize="12px" fontWeight="700" textTransform="uppercase" letterSpacing="0.03em">
                    {t('homeTrustFree')} · {t('homeTrustNoObligation')}
                  </Text>
                </HStack>

                <Text textStyle="bodySm" color="ink.700">
                  {t('garageRequestQuoteHint').replace('{name}', garage.name)}
                </Text>

                <Button
                  as={RouterLink}
                  to={`/fix-it?garage=${encodeURIComponent(garage.slug)}`}
                  variant="primary"
                  size="md"
                  w="100%"
                  rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
                >
                  {t('garageRequestQuoteBtn')}
                </Button>
              </VStack>
            </Box>

            <Box
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              p={6}
              borderRadius="2xl"
            >
              <Heading as="h2" textStyle="h3" mb={4}>
                {t('garageLocationTitle')}
              </Heading>
              <VStack align="stretch" spacing={3}>
                <HStack align="flex-start" spacing={2} fontSize="14px" color="ink.700">
                  <Icon as={FiMapPin} boxSize={4} color="brand.600" mt="3px" flexShrink={0} aria-hidden="true" />
                  <Text lineHeight="1.5">{garage.address}</Text>
                </HStack>

                <Button
                  as="a"
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  size="sm"
                  leftIcon={<Icon as={FiMapPin} boxSize={4} aria-hidden="true" />}
                >
                  {t('garageDirectionsBtn')}
                </Button>

                {garage.phone && (
                  <Button
                    as="a"
                    href={`tel:${garage.phone.replace(/\s+/g, '')}`}
                    variant="outline"
                    size="sm"
                    leftIcon={<Icon as={FiPhone} boxSize={4} color="brand.600" aria-hidden="true" />}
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
                    color="brand.600"
                    size="sm"
                    leftIcon={<Icon as={FiGlobe} boxSize={4} aria-hidden="true" />}
                  >
                    {t('garageVisitWebsite')}
                  </Button>
                ) : (
                  <Text fontSize="12px" color="ink.600" textAlign="center" pt={1}>
                    {t('garageNoWebsite')}
                  </Text>
                )}
              </VStack>
            </Box>
          </VStack>
        </SimpleGrid>

        {/* Nearby Independent Body Shops */}
        {nearbyGarages.length > 0 && (
          <Box mt={12}>
            <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={4}>
              <Heading as="h2" textStyle="h2">
                {t('garageNearbyTitle')}
              </Heading>
              <Button
                as={RouterLink}
                to="/garages"
                variant="outline"
                size="sm"
                rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
              >
                {t('garageBackToDir')}
              </Button>
            </Flex>

            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
              {nearbyGarages.map((other) => (
                <GarageCard key={other.slug} garage={other} compact />
              ))}
            </SimpleGrid>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default GarageDetail;
