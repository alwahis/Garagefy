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
  FiAward,
  FiCheckCircle,
  FiTool,
  FiMail,
} from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarageBySlug } from '../hooks/useGarages';
import TiltCard3D from '../components/TiltCard3D';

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
      <Box bg="#F8FAFC" minH="75vh" py={16} px={4}>
        <Container maxW="container.md">
          <Box bg="white" p={{ base: 8, md: 12 }} borderRadius="2xl" border="1px solid #E2E8F0" textAlign="center">
            <VStack spacing={4}>
              <Heading as="h1" size="lg" color="#0F172A">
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
    <Box bg="#F8FAFC" minH="100vh">
      {/* Dark Automotive Profile Banner */}
      <Box className="studio-grid-bg" color="white" py={{ base: 8, md: 12 }} borderBottom="1px solid #1E293B">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          {/* Breadcrumb */}
          <HStack spacing={2} fontSize="xs" color="gray.400" mb={5} flexWrap="wrap">
            <Text as={RouterLink} to="/" _hover={{ color: 'white' }}>
              {t('garageBreadcrumbHome')}
            </Text>
            <Text>/</Text>
            <Text as={RouterLink} to="/garages" _hover={{ color: 'white' }}>
              {t('garageBreadcrumbDir')}
            </Text>
            <Text>/</Text>
            <Text color="gray.200" fontWeight="600" noOfLines={1}>
              {garage.name}
            </Text>
          </HStack>

          <Flex
            direction={{ base: 'column', lg: 'row' }}
            justify="space-between"
            align={{ base: 'start', lg: 'flex-end' }}
            gap={6}
          >
            <VStack align="start" spacing={3}>
              <HStack spacing={2.5} flexWrap="wrap">
                <Badge
                  px={3}
                  py={1}
                  borderRadius="full"
                  bg="rgba(16, 185, 129, 0.18)"
                  color="#34D399"
                  border="1px solid rgba(52, 211, 153, 0.35)"
                  fontSize="xs"
                  fontWeight="700"
                  display="inline-flex"
                  alignItems="center"
                  gap={1.5}
                >
                  <Icon as={FiAward} boxSize={3.5} aria-hidden="true" />
                  {t('garagesVerifiedBadge')}
                </Badge>
                <Badge
                  px={3}
                  py={1}
                  borderRadius="full"
                  bg="rgba(56, 189, 248, 0.16)"
                  color="#7DD3FC"
                  fontSize="xs"
                  fontWeight="700"
                >
                  {t(countryLabelKey)} · {garage.town}
                </Badge>
              </HStack>

              <Heading as="h1" fontSize={{ base: '2xl', sm: '3xl', md: '4xl' }} color="white" lineHeight="1.15">
                {garage.name}
              </Heading>

              <HStack spacing={2} color="gray.300" fontSize={{ base: 'sm', md: 'md' }}>
                <Icon as={FiMapPin} color="#FB923C" flexShrink={0} aria-hidden="true" />
                <Text>{garage.address}</Text>
              </HStack>
            </VStack>

            <HStack spacing={3} w={{ base: '100%', lg: 'auto' }} flexWrap="wrap">
              <Button
                variant="darkOutline"
                h="44px"
                px={4}
                leftIcon={<Icon as={FiShare2} aria-hidden="true" />}
                onClick={handleShare}
              >
                {t('garageShareBtn')}
              </Button>
              <Button
                as={RouterLink}
                to={`/fix-it?garage=${encodeURIComponent(garage.slug)}`}
                variant="primary"
                h="44px"
                px={6}
                rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
              >
                {t('garageRequestQuoteBtn')}
              </Button>
            </HStack>
          </Flex>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxW="container.xl" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
        <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={8} alignItems="start">
          {/* Left 2 Columns */}
          <VStack gridColumn={{ lg: 'span 2' }} spacing={6} align="stretch">
            {/* Specialties Card */}
            <Box bg="white" p={{ base: 6, md: 8 }} borderRadius="2xl" border="1px solid #E2E8F0">
              <HStack spacing={2.5} mb={4}>
                <Icon as={FiTool} color="#EA580C" boxSize={5} aria-hidden="true" />
                <Heading as="h2" size="md" color="#0F172A">
                  {t('garageServicesTitle')}
                </Heading>
              </HStack>

              {garage.specialties_list && garage.specialties_list.length > 0 ? (
                <Wrap spacing={2.5}>
                  {garage.specialties_list.map((spec, idx) => (
                    <WrapItem key={idx}>
                      <Badge
                        px={3.5}
                        py={2}
                        borderRadius="xl"
                        bg="#F8FAFC"
                        color="#0F172A"
                        border="1px solid #E2E8F0"
                        fontSize="sm"
                        fontWeight="600"
                        textTransform="none"
                      >
                        {spec}
                      </Badge>
                    </WrapItem>
                  ))}
                </Wrap>
              ) : (
                <Text color="#475569">{t('garageServicesFallback')}</Text>
              )}
            </Box>

            {/* How Quotes Work With This Garage */}
            <Box bg="white" p={{ base: 6, md: 8 }} borderRadius="2xl" border="1px solid #E2E8F0">
              <Heading as="h2" size="md" color="#0F172A" mb={5}>
                {t('garageHowWorksTitle').replace('{name}', garage.name)}
              </Heading>
              <VStack spacing={4} align="stretch">
                {[
                  { title: t('garageHow1Title'), desc: t('garageHow1Desc') },
                  { title: t('garageHow2Title'), desc: t('garageHow2Desc') },
                  { title: t('garageHow3Title'), desc: t('garageHow3Desc').replace('{name}', garage.name) },
                ].map((item, idx) => (
                  <HStack key={idx} align="start" spacing={3.5} p={4} bg="#F8FAFC" borderRadius="xl" border="1px solid #F1F5F9">
                    <Box
                      w="28px"
                      h="28px"
                      borderRadius="full"
                      bg="#0B1120"
                      color="white"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontSize="xs"
                      fontWeight="700"
                      flexShrink={0}
                    >
                      {idx + 1}
                    </Box>
                    <Box>
                      <Text fontWeight="700" color="#0F172A" fontSize="sm" mb={0.5}>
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

            {/* Dedicated Owner Claim / Verify Card */}
            <Box
              bg="#F0F9FF"
              p={{ base: 6, md: 8 }}
              borderRadius="2xl"
              border="1px solid"
              borderColor="#BAE6FD"
            >
              <Flex direction={{ base: 'column', sm: 'row' }} justify="space-between" align={{ base: 'start', sm: 'center' }} gap={4}>
                <Box>
                  <Heading as="h3" size="sm" color="#0C4A6E" mb={1.5}>
                    {t('garageOwnerBoxTitle').replace('{name}', garage.name)}
                  </Heading>
                  <Text fontSize="sm" color="#075985" maxW="520px">
                    {t('garageOwnerBoxDesc')}
                  </Text>
                </Box>
                <Button
                  as="a"
                  href={ownerMailto}
                  bg="#0284C7"
                  color="white"
                  _hover={{ bg: '#0369A1' }}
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

          {/* Right Sticky Sidebar: Quote CTA + Location/Phone/Website */}
          <VStack spacing={5} align="stretch" position={{ lg: 'sticky' }} top={{ lg: '88px' }}>
            <Box
              bg="#0B1120"
              color="white"
              p={6}
              borderRadius="2xl"
              border="1px solid #1E293B"
              boxShadow="0 18px 36px rgba(15, 23, 42, 0.14)"
            >
              <VStack align="stretch" spacing={4}>
                <HStack spacing={2} color="#34D399">
                  <Icon as={FiCheckCircle} aria-hidden="true" />
                  <Text fontSize="xs" fontWeight="700" textTransform="uppercase">
                    {t('homeTrustFree')} · {t('homeTrustNoObligation')}
                  </Text>
                </HStack>
                <Text fontSize="sm" color="gray.300" lineHeight="1.6">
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

            <Box bg="white" p={6} borderRadius="2xl" border="1px solid #E2E8F0">
              <Heading as="h2" size="sm" color="#0F172A" mb={4}>
                {t('garageLocationTitle')}
              </Heading>
              <VStack align="stretch" spacing={3.5}>
                <HStack align="start" spacing={2.5} fontSize="sm" color="#334155">
                  <Icon as={FiMapPin} color="#EA580C" mt={1} flexShrink={0} aria-hidden="true" />
                  <Text>{garage.address}</Text>
                </HStack>

                <Button
                  as="a"
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  borderColor="#CBD5E1"
                  color="#0F172A"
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
                    borderColor="#CBD5E1"
                    color="#0F172A"
                    h="44px"
                    leftIcon={<Icon as={FiPhone} color="#0284C7" aria-hidden="true" />}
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
                    borderColor="#CBD5E1"
                    color="#0284C7"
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
          <Box mt={14} pt={10} borderTop="1px solid #E2E8F0">
            <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={3}>
              <Heading as="h2" size="lg" color="#0F172A">
                {t('garageNearbyTitle')}
              </Heading>
              <Button
                as={RouterLink}
                to="/garages"
                variant="ghost"
                color="#0284C7"
                rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
              >
                {t('garageBackToDir')}
              </Button>
            </Flex>

            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={5}>
              {nearbyGarages.map((other) => (
                <TiltCard3D key={other.slug}>
                  <Flex
                    as={RouterLink}
                    to={`/garages/${other.slug}`}
                    direction="column"
                    justify="space-between"
                    bg="white"
                    p={5}
                    borderRadius="2xl"
                    border="1px solid #E2E8F0"
                    h="100%"
                    _hover={{ borderColor: '#0284C7', textDecoration: 'none' }}
                  >
                    <Box>
                      <Badge bg="#F0F9FF" color="#0369A1" borderRadius="full" px={2.5} py={0.5} mb={2.5} fontSize="xs">
                        {other.country} · {other.town}
                      </Badge>
                      <Heading as="h3" size="sm" color="#0F172A" mb={1.5}>
                        {other.name}
                      </Heading>
                      <Text fontSize="xs" color="#64748B" noOfLines={2}>
                        {other.specialties}
                      </Text>
                    </Box>
                    <HStack pt={4} mt={3} borderTop="1px solid #F1F5F9" justify="space-between" color="#0284C7">
                      <Text fontSize="xs" fontWeight="700">
                        {t('garagesViewProfile')}
                      </Text>
                      <Icon as={FiArrowRight} aria-hidden="true" />
                    </HStack>
                  </Flex>
                </TiltCard3D>
              ))}
            </SimpleGrid>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default GarageDetail;
