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
      <Box bg="#F6F7F9" minH="75vh" py={16} px={4}>
        <Container maxW="container.md">
          <Box bg="white" p={{ base: 8, md: 12 }} borderRadius="xl" border="1px solid #E2E7EE" textAlign="center">
            <VStack spacing={4}>
              <Heading as="h1" size="lg" color="#0F213D">
                {t('garageNotFoundTitle')}
              </Heading>
              <Text color="#42526B">{t('garageNotFoundDesc')}</Text>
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
    <Box bg="#F6F7F9" minH="100vh">
      {/* Crisp White Editorial Workshop Header */}
      <Box bg="white" py={{ base: 6, md: 10 }} borderBottom="1px solid #E2E7EE">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <HStack spacing={2} fontSize="xs" color="#64748B" mb={4} flexWrap="wrap">
            <Text as={RouterLink} to="/" _hover={{ color: '#0F213D' }}>
              {t('garageBreadcrumbHome')}
            </Text>
            <Text>/</Text>
            <Text as={RouterLink} to="/garages" _hover={{ color: '#0F213D' }}>
              {t('garageBreadcrumbDir')}
            </Text>
            <Text>/</Text>
            <Text color="#0F213D" fontWeight="600" noOfLines={1}>
              {garage.name}
            </Text>
          </HStack>

          <Flex
            direction={{ base: 'column', lg: 'row' }}
            justify="space-between"
            align={{ base: 'start', lg: 'flex-end' }}
            gap={5}
          >
            <VStack align="start" spacing={2.5}>
              <HStack spacing={2} flexWrap="wrap">
                <Badge
                  px={3}
                  py={1}
                  borderRadius="full"
                  bg="#ECFDF5"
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
                <Badge px={3} py={1} borderRadius="full" bg="#EEF2FF" color="#1B4FD8" fontSize="xs" fontWeight="700">
                  {t(countryLabelKey)} · {garage.town}
                </Badge>
              </HStack>

              <Heading as="h1" fontSize={{ base: '2xl', sm: '3xl', md: '4xl' }} color="#0F213D" lineHeight="1.15">
                {garage.name}
              </Heading>

              <HStack spacing={2} color="#42526B" fontSize={{ base: 'sm', md: 'md' }}>
                <Icon as={FiMapPin} color="#1B4FD8" flexShrink={0} aria-hidden="true" />
                <Text>{garage.address}</Text>
              </HStack>
            </VStack>

            <HStack spacing={3} w={{ base: '100%', lg: 'auto' }} flexWrap="wrap">
              <Button
                variant="subtleOutline"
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
      <Container maxW="container.xl" py={{ base: 8, md: 10 }} px={{ base: 4, md: 6 }}>
        <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={8} alignItems="start">
          {/* Left 2 Columns */}
          <VStack gridColumn={{ lg: 'span 2' }} spacing={6} align="stretch">
            {/* Workshop Environment Photo + Map */}
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
              <Box borderRadius="xl" overflow="hidden" border="1px solid #E2E7EE" bg="white" h={{ base: '230px', md: '280px' }}>
                <Box
                  as="img"
                  src={garage.photo || '/images/workshop-booth.jpg'}
                  alt={garage.name}
                  w="100%"
                  h="100%"
                  objectFit="cover"
                />
              </Box>
              <Box h={{ base: '230px', md: '280px' }}>
                <GarageMap garages={[garage]} focusedSlug={garage.slug} height="100%" singleZoom={13} />
              </Box>
            </SimpleGrid>

            {/* Specialties Card */}
            <Box bg="white" p={{ base: 6, md: 7 }} borderRadius="xl" border="1px solid #E2E7EE">
              <HStack spacing={2.5} mb={4}>
                <Icon as={FiTool} color="#1B4FD8" boxSize={5} aria-hidden="true" />
                <Heading as="h2" size="md" color="#0F213D">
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
                        borderRadius="lg"
                        bg="#F6F7F9"
                        color="#0F213D"
                        border="1px solid #E2E7EE"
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
                <Text color="#42526B">{t('garageServicesFallback')}</Text>
              )}
            </Box>

            {/* Transparent Quote Process */}
            <Box bg="white" p={{ base: 6, md: 7 }} borderRadius="xl" border="1px solid #E2E7EE">
              <Heading as="h2" size="md" color="#0F213D" mb={5}>
                {t('garageHowWorksTitle').replace('{name}', garage.name)}
              </Heading>
              <VStack spacing={3.5} align="stretch">
                {[
                  { title: t('garageHow1Title'), desc: t('garageHow1Desc') },
                  { title: t('garageHow2Title'), desc: t('garageHow2Desc') },
                  { title: t('garageHow3Title'), desc: t('garageHow3Desc').replace('{name}', garage.name) },
                ].map((item, idx) => (
                  <HStack key={idx} align="start" spacing={3.5} p={4} bg="#F6F7F9" borderRadius="lg" border="1px solid #E2E7EE">
                    <Box
                      w="28px"
                      h="28px"
                      borderRadius="full"
                      bg="#EEF2FF"
                      color="#1B4FD8"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      fontSize="xs"
                      fontWeight="700"
                      flexShrink={0}
                      className="tabular-nums"
                    >
                      {idx + 1}
                    </Box>
                    <Box>
                      <Text fontWeight="700" color="#0F213D" fontSize="sm" mb={0.5}>
                        {item.title}
                      </Text>
                      <Text fontSize="sm" color="#42526B" lineHeight="1.55">
                        {item.desc}
                      </Text>
                    </Box>
                  </HStack>
                ))}
              </VStack>
            </Box>

            {/* Workshop Owner Claim / Verify Card */}
            <Box bg="#EEF2FF" p={{ base: 6, md: 7 }} borderRadius="xl" border="1px solid #BACBFC">
              <Flex direction={{ base: 'column', sm: 'row' }} justify="space-between" align={{ base: 'start', sm: 'center' }} gap={4}>
                <Box>
                  <Heading as="h3" size="sm" color="#0F213D" mb={1.5}>
                    {t('garageOwnerBoxTitle').replace('{name}', garage.name)}
                  </Heading>
                  <Text fontSize="sm" color="#2C446B" maxW="520px">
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

          {/* Right Sticky Sidebar: Primary Quote CTA + Location & Contact */}
          <VStack spacing={5} align="stretch" position={{ lg: 'sticky' }} top={{ lg: '88px' }}>
            <Box bg="white" p={6} borderRadius="xl" border="1px solid #E2E7EE" boxShadow="0 8px 24px rgba(15, 33, 61, 0.06)">
              <VStack align="stretch" spacing={4}>
                <HStack spacing={2} color="#0E8A5F">
                  <Icon as={FiCheckCircle} aria-hidden="true" />
                  <Text fontSize="xs" fontWeight="700" textTransform="uppercase">
                    {t('homeTrustFree')} · {t('homeTrustNoObligation')}
                  </Text>
                </HStack>
                <Text fontSize="sm" color="#42526B" lineHeight="1.6">
                  {t('garageRequestQuoteHint').replace('{name}', garage.name)}
                </Text>
                <Button
                  as={RouterLink}
                  to={`/fix-it?garage=${encodeURIComponent(garage.slug)}`}
                  variant="primary"
                  h="48px"
                  w="100%"
                  rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                >
                  {t('garageRequestQuoteBtn')}
                </Button>
              </VStack>
            </Box>

            <Box bg="white" p={6} borderRadius="xl" border="1px solid #E2E7EE">
              <Heading as="h2" size="sm" color="#0F213D" mb={4}>
                {t('garageLocationTitle')}
              </Heading>
              <VStack align="stretch" spacing={3}>
                <HStack align="start" spacing={2.5} fontSize="sm" color="#42526B">
                  <Icon as={FiMapPin} color="#1B4FD8" mt={1} flexShrink={0} aria-hidden="true" />
                  <Text>{garage.address}</Text>
                </HStack>

                <Button
                  as="a"
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="subtleOutline"
                  h="44px"
                  leftIcon={<Icon as={FiMapPin} aria-hidden="true" />}
                >
                  {t('garageDirectionsBtn')}
                </Button>

                {garage.phone && (
                  <Button
                    as="a"
                    href={`tel:${garage.phone.replace(/\s+/g, '')}`}
                    variant="subtleOutline"
                    h="44px"
                    leftIcon={<Icon as={FiPhone} color="#1B4FD8" aria-hidden="true" />}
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
                    variant="subtleOutline"
                    color="#1B4FD8"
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
          <Box mt={14} pt={10} borderTop="1px solid #E2E7EE">
            <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={3}>
              <Heading as="h2" size="lg" color="#0F213D">
                {t('garageNearbyTitle')}
              </Heading>
              <Button
                as={RouterLink}
                to="/garages"
                variant="link"
                color="#1B4FD8"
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
                  bg="white"
                  p={5}
                  borderRadius="xl"
                  border="1px solid #E2E7EE"
                  _hover={{ borderColor: '#1B4FD8', textDecoration: 'none', boxShadow: '0 8px 20px rgba(15,33,61,0.06)' }}
                >
                  <Box>
                    <Text fontSize="xs" fontWeight="700" color="#1B4FD8" mb={1.5}>
                      {other.country} · {other.town}
                    </Text>
                    <Heading as="h3" size="sm" color="#0F213D" mb={1.5}>
                      {other.name}
                    </Heading>
                    <Text fontSize="xs" color="#42526B" noOfLines={2}>
                      {other.specialties}
                    </Text>
                  </Box>
                  <HStack pt={4} mt={3} borderTop="1px solid #EFF2F6" justify="space-between" color="#1B4FD8">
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
