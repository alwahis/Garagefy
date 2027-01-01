import React, { useState, useRef, useMemo } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  Input,
  Textarea,
  FormControl,
  FormLabel,
  useToast,
  InputGroup,
  InputLeftElement,
  Icon,
  Flex,
  Link,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  SimpleGrid,
  Image,
  Select,
  Checkbox,
  FormErrorMessage,
  Collapse,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiUpload,
  FiX,
  FiShield,
  FiArrowRight,
  FiCheckCircle,
  FiHelpCircle,
} from 'react-icons/fi';
import axios from 'axios';
import config from '../config';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarageBySlug } from '../hooks/useGarages';
import { VerifiedExplainer } from '../components/VerifiedInfo';

const CAR_BRANDS = [
  'Audi',
  'BMW',
  'Mercedes-Benz',
  'Volkswagen',
  'Opel',
  'Ford',
  'Peugeot',
  'Renault',
  'Citroën',
  'Fiat',
  'Toyota',
  'Honda',
  'Nissan',
  'Mazda',
  'Hyundai',
  'Kia',
  'Volvo',
  'SEAT',
  'Skoda',
  'Dacia',
  'Tesla',
  'Other',
];

const SectionHeading = ({ num, title }) => (
  <HStack spacing={3} pb={4} borderBottom="1px solid" borderColor="ink.200">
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
      {num}
    </Flex>
    <Heading as="h2" textStyle="h3">
      {title}
    </Heading>
  </HStack>
);

const FixIt = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const referringSlug = searchParams.get('garage') || '';
  const initialBrand = searchParams.get('brand') || '';
  const initialPlate = searchParams.get('plate') || '';
  const { garage: referringGarage, garages } = useGarageBySlug(referringSlug);

  const [showVinHelp, setShowVinHelp] = useState(false);
  const [submittedRefId, setSubmittedRefId] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    carBrand: CAR_BRANDS.includes(initialBrand) ? initialBrand : '',
    vin: '',
    plateNumber: initialPlate.toUpperCase().slice(0, 15),
    notes: '',
    images: [],
    consent: false,
    website: '',
  });

  const [previewImages, setPreviewImages] = useState([]);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const fileInputRef = useRef(null);
  const requestIdRef = useRef('');
  const toast = useToast();

  const regionCounts = useMemo(() => {
    const counts = { LU: 0, BE: 0, FR: 0, DE: 0 };
    garages.forEach((g) => {
      if (counts[g.country] !== undefined) counts[g.country] += 1;
    });
    return counts;
  }, [garages]);

  const samplePartnerShops = useMemo(() => garages.slice(0, 4), [garages]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'vin' || name === 'plateNumber' ? value.toUpperCase() : value,
    }));
  };

  const clearForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      carBrand: '',
      vin: '',
      plateNumber: '',
      notes: '',
      images: [],
      consent: false,
      website: '',
    });
    setPreviewImages([]);
  };

  const validateVIN = (vin) => /^[A-HJ-NPR-Z0-9]{17}$/.test((vin || '').trim().toUpperCase());

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (formData.images.length + files.length > 5) {
      toast({
        title: t('fixItErrTooManyImagesTitle'),
        description: t('fixItErrTooManyImagesDesc'),
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    files.forEach((file) => {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: t('fixItErrFileTooLargeTitle'),
          description: t('fixItErrFileTooLargeDesc').replace('{fileName}', file.name),
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        return;
      }

      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast({
          title: t('fixItErrInvalidFileTypeTitle'),
          description: t('fixItErrInvalidFileTypeDesc').replace('{fileName}', file.name),
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (reader.readyState === 2) {
          setPreviewImages((prev) => [...prev, reader.result]);
          setFormData((prev) => ({
            ...prev,
            images: [...prev.images, file],
          }));
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const removeImage = (index) => {
    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const errors = [];
    if (!formData.name.trim()) errors.push(t('fixItErrNameRequired'));
    if (!formData.email.trim()) {
      errors.push(t('fixItErrEmailRequired'));
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.push(t('fixItErrEmailInvalid'));
    }
    if (formData.phone.trim() && !/^[+\d\s().-]{6,30}$/.test(formData.phone.trim())) {
      errors.push(t('fixItErrPhoneInvalid'));
    }
    if (!formData.carBrand) errors.push(t('fixItErrCarBrandRequired'));
    if (!formData.vin.trim()) {
      errors.push(t('fixItErrVinRequired'));
    } else if (!validateVIN(formData.vin)) {
      errors.push(t('fixItVinError'));
    }
    if (!formData.plateNumber.trim()) errors.push(t('fixItErrPlateRequired'));
    if (formData.images.length === 0) errors.push(t('fixItErrPhotosRequired'));
    if (!formData.consent) errors.push(t('fixItErrConsentRequired'));
    return errors;
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
      e.stopPropagation();
    }

    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const errors = validateForm();
      if (errors.length > 0) {
        toast({
          title: t('fixItErrCompleteRequired'),
          description: (
            <Box>
              {errors.map((error, idx) => (
                <Text key={idx} mb={1}>
                  • {error}
                </Text>
              ))}
            </Box>
          ),
          status: 'error',
          duration: 7000,
          isClosable: true,
          position: 'top',
        });

        isSubmittingRef.current = false;
        setIsSubmitting(false);
        return;
      }

      requestIdRef.current = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone || '');
      formDataToSend.append('carBrand', formData.carBrand);
      formDataToSend.append('vin', formData.vin.toUpperCase());
      formDataToSend.append('licensePlate', formData.plateNumber);
      formDataToSend.append('notes', formData.notes.trim().slice(0, 2000));
      formDataToSend.append('requestId', requestIdRef.current);
      formDataToSend.append('website', formData.website || '');

      formData.images.forEach((image) => {
        formDataToSend.append('images', image);
      });

      await axios({
        method: 'post',
        url: `${config.API_BASE_URL}${config.ENDPOINTS.SERVICE_REQUESTS}`,
        data: formDataToSend,
        timeout: 60000,
        headers: {
          'X-Request-ID': requestIdRef.current,
          Accept: 'application/json',
        },
      });

      toast({
        title: t('fixItSuccessTitle'),
        description: t('fixItSuccessDesc'),
        status: 'success',
        duration: 5000,
        isClosable: true,
      });

      setSubmittedRefId(requestIdRef.current);
      clearForm();
    } catch (error) {
      let errorMessage = t('fixItSubmitFailed');
      if (error.response) {
        errorMessage =
          error.response.data?.detail ||
          error.response.data?.message ||
          t('fixItServerStatus').replace('{status}', error.response.status);
      } else if (error.request) {
        errorMessage = t('fixItNetworkError');
      }

      toast({
        title: t('fixItErrorTitle'),
        description: errorMessage,
        status: 'error',
        duration: 10000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Box bg="ink.50" minH="calc(100vh - 64px)">
      {/* Band 1: Yellow Focused Intake Header */}
      <Box as="section" bg="sun.400" borderBottom="1px solid" borderColor="border.onYellow">
        <Container maxW="768px" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
          <VStack spacing={4} align="stretch" textAlign="center">
            <Flex justify="center">
              <HStack
                spacing={2}
                bg="white"
                border="1px solid"
                borderColor="border.onYellow"
                borderRadius="full"
                px={4}
                py={2}
              >
                <Icon as={FiCheckCircle} color="brand.800" boxSize={4} aria-hidden="true" />
                <Text fontSize="12px" fontWeight="700" color="ink.900">
                  {t('fixItBadge')}
                </Text>
              </HStack>
            </Flex>

            <Heading as="h1" textStyle="h1">
              {t('fixItPageTitle')}
            </Heading>

            <Text textStyle="lead" color="ink.800" maxW="600px" mx="auto">
              {t('fixItPageSub')}
            </Text>

            <VerifiedExplainer variant="compact" onYellow />
          </VStack>
        </Container>
      </Box>

      {/* Band 2: Form Container */}
      <Container maxW="768px" py={{ base: 8, md: 12 }} px={{ base: 4, md: 6 }}>
        <VStack spacing={6} align="stretch">
          {referringGarage && (
            <HStack
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              borderLeft="4px solid"
              borderLeftColor="brand.600"
              borderRadius="xl"
              p={4}
              spacing={3}
            >
              <Icon as={FiCheckCircle} color="brand.600" boxSize={5} flexShrink={0} aria-hidden="true" />
              <Text fontSize="14px" color="ink.900" fontWeight="500">
                {t('fixItReferringShop').replace('{name}', referringGarage.name)}
              </Text>
            </HStack>
          )}

          {/* Real Partner Network Preview Strip */}
          {garages.length > 0 && !submittedRefId && (
            <Box
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              borderRadius="2xl"
              p={{ base: 4, md: 6 }}
            >
              <VStack align="stretch" spacing={3}>
                <Flex justify="space-between" align={{ base: 'flex-start', sm: 'center' }} flexWrap="wrap" gap={2}>
                  <Text fontSize="14px" fontWeight="700" color="ink.900">
                    {t('fixItNetworkTitle')}
                  </Text>
                  <Link
                    as={RouterLink}
                    to="/garages"
                    fontSize="13px"
                    fontWeight="700"
                    color="brand.600"
                    _hover={{ color: 'brand.800', textDecoration: 'underline' }}
                  >
                    {t('fixItNetworkBrowseLink').replace('{total}', garages.length)} →
                  </Link>
                </Flex>

                <Text fontSize="13px" color="ink.700" className="tabular-nums">
                  {t('fixItNetworkDesc')
                    .replace('{total}', garages.length)
                    .replace('{lu}', regionCounts.LU)
                    .replace('{be}', regionCounts.BE)
                    .replace('{fr}', regionCounts.FR)
                    .replace('{de}', regionCounts.DE)}
                </Text>

                <Wrap spacing={2}>
                  {samplePartnerShops.map((shop) => (
                    <WrapItem key={shop.slug}>
                      <Link
                        as={RouterLink}
                        to={`/garages/${shop.slug}`}
                        display="inline-flex"
                        alignItems="center"
                        px={3}
                        py={1}
                        borderRadius="lg"
                        bg="ink.50"
                        border="1px solid"
                        borderColor="ink.200"
                        fontSize="12px"
                        fontWeight="600"
                        color="ink.900"
                        _hover={{ bg: 'brand.50', borderColor: 'brand.200', color: 'brand.800', textDecoration: 'none' }}
                      >
                        {shop.name} · {shop.town}
                      </Link>
                    </WrapItem>
                  ))}
                </Wrap>
              </VStack>
            </Box>
          )}

          {submittedRefId ? (
            <Box
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              borderTop="4px solid"
              borderTopColor="brand.600"
              p={{ base: 6, md: 12 }}
              borderRadius="2xl"
              textAlign="center"
            >
              <VStack spacing={6}>
                <Flex p={4} borderRadius="full" bg="brand.50" border="1px solid" borderColor="brand.200">
                  <Icon as={FiCheckCircle} boxSize={10} color="brand.600" aria-hidden="true" />
                </Flex>
                <Heading as="h2" textStyle="h2">
                  {t('fixItSuccessTitle')}
                </Heading>
                <Text textStyle="body" color="ink.700" maxW="520px">
                  {t('fixItSuccessDesc')}
                </Text>
                <Box bg="ink.50" px={6} py={4} borderRadius="xl" border="1px solid" borderColor="ink.200">
                  <Text fontSize="12px" color="ink.600" textTransform="uppercase" fontWeight="700" mb={1}>
                    {t('fixItSuccessRequestId')}
                  </Text>
                  <Text fontFamily="mono" fontSize="14px" fontWeight="700" color="ink.900">
                    {submittedRefId}
                  </Text>
                </Box>
                <Text textStyle="bodySm" color="ink.700" maxW="520px">
                  {t('fixItSuccessNext')}
                </Text>
                <Flex gap={4} pt={2} direction={{ base: 'column', sm: 'row' }}>
                  <Button as={RouterLink} to="/garages" variant="primary" size="md">
                    {t('garageBackToDir')}
                  </Button>
                  <Button type="button" variant="outline" size="md" onClick={() => setSubmittedRefId('')}>
                    {t('fixItSuccessNew')}
                  </Button>
                </Flex>
              </VStack>
            </Box>
          ) : (
            <Box
              as="form"
              onSubmit={handleSubmit}
              noValidate
              position="relative"
              bg="white"
              border="1px solid"
              borderColor="ink.200"
              borderTop="4px solid"
              borderTopColor="brand.600"
              p={{ base: 6, md: 8 }}
              borderRadius="2xl"
            >
              {/* Honeypot */}
              <input
                type="text"
                name="website"
                value={formData.website || ''}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0 }}
              />

              <VStack spacing={8} align="stretch">
                {/* 1. Contact Details */}
                <VStack spacing={4} align="stretch">
                  <SectionHeading num="1" title={t('fixItStep3Label')} />

                  <FormControl isRequired>
                    <FormLabel>{t('fixItName')}</FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none" h="48px">
                        <Icon as={FiUser} boxSize={4} color="ink.600" aria-hidden="true" />
                      </InputLeftElement>
                      <Input
                        type="text"
                        name="name"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t('fixItNamePlaceholder')}
                      />
                    </InputGroup>
                  </FormControl>

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <FormControl isRequired>
                      <FormLabel>{t('fixItEmail')}</FormLabel>
                      <InputGroup>
                        <InputLeftElement pointerEvents="none" h="48px">
                          <Icon as={FiMail} boxSize={4} color="ink.600" aria-hidden="true" />
                        </InputLeftElement>
                        <Input
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder={t('fixItEmailPlaceholder')}
                        />
                      </InputGroup>
                    </FormControl>

                    <FormControl>
                      <FormLabel>{t('fixItPhone')}</FormLabel>
                      <InputGroup>
                        <InputLeftElement pointerEvents="none" h="48px">
                          <Icon as={FiPhone} boxSize={4} color="ink.600" aria-hidden="true" />
                        </InputLeftElement>
                        <Input
                          type="tel"
                          name="phone"
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder={t('fixItPhonePlaceholder')}
                        />
                      </InputGroup>
                    </FormControl>
                  </SimpleGrid>

                  <HStack p={4} bg="brand.50" borderRadius="xl" border="1px solid" borderColor="brand.200" spacing={3}>
                    <Icon as={FiShield} color="brand.800" boxSize={5} flexShrink={0} aria-hidden="true" />
                    <Text fontSize="14px" color="ink.900" fontWeight="500">
                      {t('fixItSecurityNote')}
                    </Text>
                  </HStack>
                </VStack>

                {/* 2. Vehicle Details */}
                <VStack spacing={4} align="stretch">
                  <SectionHeading num="2" title={t('fixItStep2Label')} />

                  <FormControl isRequired>
                    <FormLabel>{t('fixItCarBrand')}</FormLabel>
                    <Select
                      name="carBrand"
                      value={formData.carBrand}
                      onChange={handleChange}
                      placeholder={t('fixItCarBrandPlaceholder')}
                    >
                      {CAR_BRANDS.map((brand) => (
                        <option key={brand} value={brand}>
                          {brand === 'Other' ? t('fixItCarBrandOther') : brand}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <FormControl isRequired>
                      <FormLabel>{t('fixItPlateNumber')}</FormLabel>
                      <Flex
                        h="48px"
                        bg="white"
                        border="1.5px solid"
                        borderColor="ink.300"
                        borderRadius="xl"
                        overflow="hidden"
                        align="center"
                        _focusWithin={{
                          borderColor: 'brand.600',
                          boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.20)',
                        }}
                      >
                        <Flex
                          h="100%"
                          px={4}
                          bg="brand.600"
                          color="white"
                          align="center"
                          justify="center"
                          fontSize="12px"
                          fontWeight="800"
                          flexShrink={0}
                          aria-hidden="true"
                        >
                          L
                        </Flex>
                        <Input
                          type="text"
                          name="plateNumber"
                          value={formData.plateNumber}
                          onChange={handleChange}
                          placeholder={t('fixItPlatePlaceholder')}
                          maxLength={15}
                          h="100%"
                          border="none"
                          bg="transparent"
                          fontWeight="600"
                          letterSpacing="0.06em"
                          textTransform="uppercase"
                          _focus={{ boxShadow: 'none' }}
                        />
                      </Flex>
                    </FormControl>

                    <FormControl isRequired isInvalid={Boolean(formData.vin && !validateVIN(formData.vin))}>
                      <Flex justify="space-between" align="center" mb={2}>
                        <FormLabel mb={0}>{t('fixItVin')}</FormLabel>
                        <Text
                          fontSize="12px"
                          fontWeight="700"
                          color={validateVIN(formData.vin) ? 'brand.800' : 'ink.600'}
                          bg={validateVIN(formData.vin) ? 'brand.50' : 'ink.50'}
                          border="1px solid"
                          borderColor={validateVIN(formData.vin) ? 'brand.200' : 'ink.200'}
                          px={2}
                          py={0.5}
                          borderRadius="full"
                          className="tabular-nums"
                        >
                          {formData.vin.length}/17
                        </Text>
                      </Flex>
                      <Input
                        type="text"
                        name="vin"
                        value={formData.vin}
                        onChange={handleChange}
                        placeholder={t('fixItVinPlaceholder')}
                        maxLength={17}
                        fontFamily="mono"
                        textTransform="uppercase"
                      />
                      <FormErrorMessage>{t('fixItVinError')}</FormErrorMessage>
                    </FormControl>
                  </SimpleGrid>

                  <Box>
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      color="brand.600"
                      px={2}
                      leftIcon={<Icon as={FiHelpCircle} boxSize={4} aria-hidden="true" />}
                      onClick={() => setShowVinHelp((v) => !v)}
                    >
                      {t('fixItVinHelpTitle')}
                    </Button>
                    <Collapse in={showVinHelp} animateOpacity>
                      <Box mt={2} p={4} bg="brand.50" borderRadius="xl" border="1px solid" borderColor="brand.200">
                        <Text fontSize="13px" color="ink.900" lineHeight="1.5">
                          {t('fixItVinHelpDesc')}
                        </Text>
                      </Box>
                    </Collapse>
                  </Box>
                </VStack>

                {/* 3. Damage Photos, Notes & Submit */}
                <VStack spacing={4} align="stretch">
                  <SectionHeading num="3" title={t('fixItStep1Label')} />

                  <FormControl isRequired>
                    <FormLabel>{t('fixItPhotos')}</FormLabel>
                    <Text textStyle="bodySm" color="ink.700" mb={4}>
                      {t('fixItPhotosDesc')}
                    </Text>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                      id="image-upload"
                    />

                    <Button
                      type="button"
                      onClick={() => fileInputRef.current && fileInputRef.current.click()}
                      w="100%"
                      h="auto"
                      py={6}
                      px={4}
                      bg={formData.images.length > 0 ? 'brand.50' : 'ink.50'}
                      border="2px dashed"
                      borderColor={formData.images.length > 0 ? 'brand.600' : 'ink.300'}
                      borderRadius="xl"
                      _hover={{ bg: 'brand.50', borderColor: 'brand.600' }}
                      isDisabled={formData.images.length >= 5}
                    >
                      <VStack spacing={2}>
                        <Flex
                          w="40px"
                          h="40px"
                          borderRadius="xl"
                          bg="white"
                          border="1px solid"
                          borderColor="brand.200"
                          align="center"
                          justify="center"
                          color="brand.600"
                        >
                          <Icon as={FiUpload} boxSize={5} aria-hidden="true" />
                        </Flex>
                        <Text fontWeight="600" color="ink.900" fontSize="14px">
                          {formData.images.length === 0
                            ? t('fixItUploadTap')
                            : t('fixItChooseMoreImages').replace('{count}', formData.images.length)}
                        </Text>
                      </VStack>
                    </Button>

                    {previewImages.length > 0 && (
                      <SimpleGrid columns={{ base: 2, sm: 3, md: 5 }} spacing={4} mt={4}>
                        {previewImages.map((src, index) => (
                          <Box
                            key={index}
                            position="relative"
                            borderRadius="xl"
                            overflow="hidden"
                            border="1px solid"
                            borderColor="ink.200"
                          >
                            <Image
                              src={src}
                              alt={t('fixItPreviewAlt').replace('{index}', index + 1)}
                              w="100%"
                              h="96px"
                              objectFit="cover"
                              cursor="pointer"
                              onClick={() => {
                                setSelectedImage(src);
                                onOpen();
                              }}
                            />
                            <Button
                              type="button"
                              aria-label="Remove photo"
                              position="absolute"
                              top={2}
                              right={2}
                              minW="32px"
                              h="32px"
                              p={0}
                              borderRadius="full"
                              bg="ink.900"
                              color="white"
                              _hover={{ bg: 'brand.600' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(index);
                              }}
                            >
                              <Icon as={FiX} boxSize={4} />
                            </Button>
                          </Box>
                        ))}
                      </SimpleGrid>
                    )}
                  </FormControl>

                  <FormControl>
                    <FormLabel>{t('fixItNotes')}</FormLabel>
                    <Textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder={t('fixItNotesPlaceholder')}
                      rows={3}
                    />
                  </FormControl>

                  <FormControl isRequired pt={2}>
                    <Box p={4} bg="ink.50" borderRadius="xl" border="1.5px solid" borderColor="ink.300">
                      <Flex align="flex-start" gap={3}>
                        <Checkbox
                          id="consent-checkbox"
                          name="consent"
                          isChecked={formData.consent}
                          onChange={(e) => setFormData((prev) => ({ ...prev, consent: e.target.checked }))}
                          size="lg"
                          mt={0.5}
                        />
                        <Text as="label" htmlFor="consent-checkbox" cursor="pointer" fontSize="14px" color="ink.900" lineHeight="1.55">
                          <Text as="span" color="brand.800" fontWeight="800" mr={1}>
                            *
                          </Text>
                          {t('fixItConsentRequired')}: {t('fixItConsent')}{' '}
                          <Link
                            as={RouterLink}
                            to="/privacy"
                            color="brand.600"
                            fontWeight="600"
                            textDecoration="underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {t('fixItPrivacyLink')}
                          </Link>
                          {' · '}
                          <Link
                            as={RouterLink}
                            to="/terms"
                            color="brand.600"
                            fontWeight="600"
                            textDecoration="underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {t('fixItTermsLink')}
                          </Link>
                        </Text>
                      </Flex>
                    </Box>
                  </FormControl>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    w="100%"
                    isLoading={isSubmitting}
                    loadingText={t('fixItSubmittingWait')}
                    rightIcon={<Icon as={FiArrowRight} boxSize={4} aria-hidden="true" />}
                  >
                    {t('fixItSubmit')}
                  </Button>
                </VStack>
              </VStack>
            </Box>
          )}
        </VStack>
      </Container>

      {/* Image Preview Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
        <ModalOverlay bg="rgba(17, 17, 17, 0.55)" />
        <ModalContent bg="white" color="ink.900" borderRadius="2xl" border="1px solid" borderColor="ink.200" boxShadow="floating">
          <ModalHeader fontSize="18px" fontWeight="700">
            {t('fixItPhotos')}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody p={4} display="flex" justifyContent="center">
            <Image src={selectedImage} alt={t('fixItFullPreviewAlt')} maxH="70vh" objectFit="contain" borderRadius="xl" />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default FixIt;
