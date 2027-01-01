import React from 'react';
import {
  Box,
  Flex,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  Button,
  Icon,
  Wrap,
  WrapItem,
  Link,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { FiMapPin, FiPhone, FiArrowRight } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import { VerifiedBadge } from './VerifiedInfo';

/**
 * Unified flat workshop card used across Home, Garages Directory, and Nearby Garages.
 * Strictly adheres to the 4-colour brand palette, 8-point spacing grid, and flat bordered surface hierarchy.
 */
const GarageCard = ({ garage, compact = false }) => {
  const { t } = useLanguage();

  if (compact) {
    return (
      <Flex
        as={RouterLink}
        to={`/garages/${garage.slug}`}
        direction="column"
        justify="space-between"
        bg="white"
        border="1px solid"
        borderColor="ink.200"
        borderRadius="2xl"
        p={6}
        transition="border-color 160ms ease, background-color 160ms ease"
        _hover={{
          borderColor: 'brand.600',
          bg: 'sun.50',
          textDecoration: 'none',
        }}
      >
        <Box>
          <Badge
            display="inline-flex"
            alignItems="center"
            px={2}
            py={1}
            borderRadius="full"
            bg="sun.100"
            color="ink.900"
            border="1px solid"
            borderColor="sun.200"
            fontSize="12px"
            fontWeight="700"
            textTransform="none"
            mb={2}
          >
            {garage.country} · {garage.town}
          </Badge>
          <Heading as="h3" textStyle="h3" mb={2}>
            {garage.name}
          </Heading>
          <Text textStyle="bodySm" color="ink.700" noOfLines={2}>
            {garage.specialties || garage.address}
          </Text>
        </Box>

        <HStack
          pt={4}
          mt={4}
          borderTop="1px solid"
          borderColor="ink.200"
          justify="space-between"
          color="brand.600"
        >
          <Text fontSize="14px" fontWeight="700">
            {t('garagesViewProfile')}
          </Text>
          <Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />
        </HStack>
      </Flex>
    );
  }

  return (
    <Flex
      direction="column"
      justify="space-between"
      bg="white"
      border="1px solid"
      borderColor="ink.200"
      borderRadius="2xl"
      p={6}
      transition="border-color 160ms ease"
      _hover={{
        borderColor: 'brand.600',
      }}
    >
      <Box>
        {/* Region & Verified Header */}
        <Flex justify="space-between" align="center" gap={2} mb={4} flexWrap="wrap">
          <Badge
            display="inline-flex"
            alignItems="center"
            px={2}
            py={1}
            borderRadius="full"
            bg="sun.100"
            color="ink.900"
            border="1px solid"
            borderColor="sun.200"
            fontSize="12px"
            fontWeight="700"
            textTransform="none"
          >
            {garage.country} · {garage.town}
          </Badge>
          {garage.verified !== false && <VerifiedBadge size="sm" />}
        </Flex>

        {/* Workshop Name */}
        <Heading
          as={RouterLink}
          to={`/garages/${garage.slug}`}
          textStyle="h3"
          display="block"
          mb={2}
          _hover={{ color: 'brand.600', textDecoration: 'none' }}
        >
          {garage.name}
        </Heading>

        {/* Street Address */}
        <HStack align="flex-start" spacing={2} color="ink.700" fontSize="14px" mb={4}>
          <Icon as={FiMapPin} boxSize={4} mt="3px" flexShrink={0} color="brand.600" aria-hidden="true" />
          <Text lineHeight="1.5">{garage.address}</Text>
        </HStack>

        {/* Real Public Review Note (only when present in API data) */}
        {garage.reviews && (
          <Text fontSize="12px" fontWeight="600" color="ink.600" mb={4}>
            {t('garageListedReviewLabel')} {garage.reviews}
          </Text>
        )}

        {/* Specialties Chips */}
        {garage.specialties_list && garage.specialties_list.length > 0 && (
          <Wrap spacing={2} mb={6}>
            {garage.specialties_list.slice(0, 3).map((tag, idx) => (
              <WrapItem key={idx}>
                <Badge
                  bg="brand.50"
                  color="brand.800"
                  border="1px solid"
                  borderColor="brand.200"
                  fontWeight="600"
                  fontSize="12px"
                  px={2}
                  py={1}
                  borderRadius="lg"
                  textTransform="none"
                >
                  {tag}
                </Badge>
              </WrapItem>
            ))}
          </Wrap>
        )}
      </Box>

      {/* Contact & Actions Footer */}
      <VStack spacing={4} pt={4} borderTop="1px solid" borderColor="ink.200" align="stretch">
        {garage.phone && (
          <Link
            href={`tel:${garage.phone.replace(/\s+/g, '')}`}
            display="inline-flex"
            alignItems="center"
            gap={2}
            fontSize="14px"
            fontWeight="600"
            color="ink.700"
            _hover={{ color: 'brand.600', textDecoration: 'none' }}
          >
            <Icon as={FiPhone} boxSize={4} color="brand.600" aria-hidden="true" />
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
            variant="primary"
            rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
          >
            {t('garagesViewProfile')}
          </Button>
          <Button
            as={RouterLink}
            to={`/fix-it?garage=${encodeURIComponent(garage.slug)}`}
            size="sm"
            variant="outline"
          >
            {t('garagesRequestQuoteShort')}
          </Button>
        </HStack>
      </VStack>
    </Flex>
  );
};

export default GarageCard;
