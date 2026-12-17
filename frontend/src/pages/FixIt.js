import React, { useState, useRef } from 'react';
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
  <HStack spacing={3} pb={3} borderBottom="1px solid rgba(13, 31, 68, 0.08)">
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
      {num}
    </Flex>
    <Heading as="h2" fontSize="lg" color="#0D1F44">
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
  const { garage: referringGarage } = useGarageBySlug(referringSlug);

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
    <Box className="garagefy-yellow-canvas" minH="calc(100vh - 64px)" py={{ base: 6, md: 10 }} px={{ base: 3, md: 6 }}>
      <Container maxW="760px" p={0}>
        <VStack spacing={6} align="stretch">
          {/* Focused Form Header */}
          <VStack spacing={2.5} textAlign="center" px={2}>
            <HStack
              spacing={2}
              bg="rgba(255, 255, 255, 0.9)"
              border="1px solid rgba(13, 31, 68, 0.10)"
              borderRadius="full"
              px={4}
              py={1}
              boxShadow="0 4px 12px rgba(13, 31, 68, 0.06)"
            >
              <Icon as={FiCheckCircle} color="#0E8A5F" boxSize={3.5} aria-hidden="true" />
              <Text fontSize="xs" fontWeight="700" color="#0D1F44">
                {t('fixItBadge')}
              </Text>
            </HStack>

            <Heading as="h1" fontSize={{ base: '2xl', sm: '3xl', md: '4xl' }} color="#0D1F44">
              {t('fixItPageTitle')}
            </Heading>

            <Text fontSize={{ base: 'sm', md: 'md' }} color="rgba(13, 31, 68, 0.84)" maxW="580px">
              {t('fixItPageSub')}
            </Text>
          </VStack>

          {referringGarage && (
            <HStack
              bg="white"
              border="1px solid rgba(13, 31, 68, 0.10)"
              borderLeft="4px solid #0B5ED7"
              borderRadius="xl"
              px={4}
              py={3}
              spacing={3}
              boxShadow="0 6px 20px rgba(13, 31, 68, 0.08)"
            >
              <Icon as={FiCheckCircle} color="#0B5ED7" boxSize={5} flexShrink={0} aria-hidden="true" />
              <Text fontSize="sm" color="#0D1F44" fontWeight="500">
                {t('fixItReferringShop').replace('{name}', referringGarage.name)}
              </Text>
            </HStack>
          )}

          {submittedRefId ? (
            <Box
              className="garagefy-card"
              p={{ base: 7, md: 12 }}
              borderRadius="2xl"
              borderTop="4px solid #0E8A5F"
              textAlign="center"
            >
              <VStack spacing={5}>
                <Flex p={4} borderRadius="full" bg="#E8F7F0">
                  <Icon as={FiCheckCircle} boxSize={12} color="#0E8A5F" aria-hidden="true" />
                </Flex>
                <Heading as="h2" size="lg" color="#0D1F44">
                  {t('fixItSuccessTitle')}
                </Heading>
                <Text color="#475569" maxW="520px">
                  {t('fixItSuccessDesc')}
                </Text>
                <Box bg="#F8FAFC" px={5} py={3} borderRadius="xl" border="1px solid rgba(13, 31, 68, 0.10)">
                  <Text fontSize="xs" color="#64748B" textTransform="uppercase" fontWeight="700">
                    {t('fixItSuccessRequestId')}
                  </Text>
                  <Text fontFamily="mono" fontSize="sm" fontWeight="700" color="#0D1F44">
                    {submittedRefId}
                  </Text>
                </Box>
                <Text fontSize="sm" color="#475569" maxW="520px">
                  {t('fixItSuccessNext')}
                </Text>
                <Flex gap={3} pt={2} direction={{ base: 'column', sm: 'row' }}>
                  <Button as={RouterLink} to="/garages" variant="primary" h="48px" px={6}>
                    {t('garageBackToDir')}
                  </Button>
                  <Button variant="outline" h="48px" px={6} onClick={() => setSubmittedRefId('')}>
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
              className="garagefy-card"
              p={{ base: 5, md: 9 }}
              borderRadius="2xl"
              borderTop="4px solid #0B5ED7"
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

              <VStack spacing={7} align="stretch">
                {/* 1. Contact Details */}
                <VStack spacing={4} align="stretch">
                  <SectionHeading num="1" title={t('fixItStep3Label')} />

                  <FormControl isRequired>
                    <FormLabel fontWeight="600" color="#0D1F44">
                      {t('fixItName')}
                    </FormLabel>
                    <InputGroup>
                      <InputLeftElement pointerEvents="none" h="48px">
                        <Icon as={FiUser} color="#64748B" aria-hidden="true" />
                      </InputLeftElement>
                      <Input
                        type="text"
                        name="name"
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t('fixItNamePlaceholder')}
                        h="48px"
                      />
                    </InputGroup>
                  </FormControl>

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <FormControl isRequired>
                      <FormLabel fontWeight="600" color="#0D1F44">
                        {t('fixItEmail')}
                      </FormLabel>
                      <InputGroup>
                        <InputLeftElement pointerEvents="none" h="48px">
                          <Icon as={FiMail} color="#64748B" aria-hidden="true" />
                        </InputLeftElement>
                        <Input
                          type="email"
                          name="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder={t('fixItEmailPlaceholder')}
                          h="48px"
                        />
                      </InputGroup>
                    </FormControl>

                    <FormControl>
                      <FormLabel fontWeight="600" color="#0D1F44">
                        {t('fixItPhone')}
                      </FormLabel>
                      <InputGroup>
                        <InputLeftElement pointerEvents="none" h="48px">
                          <Icon as={FiPhone} color="#64748B" aria-hidden="true" />
                        </InputLeftElement>
                        <Input
                          type="tel"
                          name="phone"
                          autoComplete="tel"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder={t('fixItPhonePlaceholder')}
                          h="48px"
                        />
                      </InputGroup>
                    </FormControl>
                  </SimpleGrid>

                  <HStack p={3.5} bg="#EBF3FF" borderRadius="xl" border="1px solid #C5DCFF" spacing={3}>
                    <Icon as={FiShield} color="#0B5ED7" boxSize={5} flexShrink={0} aria-hidden="true" />
                    <Text fontSize="sm" color="#0D1F44" fontWeight="500">
                      {t('fixItSecurityNote')}
                    </Text>
                  </HStack>
                </VStack>

                {/* 2. Vehicle Details */}
                <VStack spacing={4} align="stretch">
                  <SectionHeading num="2" title={t('fixItStep2Label')} />

                  <FormControl isRequired>
                    <FormLabel fontWeight="600" color="#0D1F44">
                      {t('fixItCarBrand')}
                    </FormLabel>
                    <Select
                      name="carBrand"
                      value={formData.carBrand}
                      onChange={handleChange}
                      placeholder={t('fixItCarBrandPlaceholder')}
                      h="48px"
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
                      <FormLabel fontWeight="600" color="#0D1F44">
                        {t('fixItPlateNumber')}
                      </FormLabel>
                      <Flex
                        h="48px"
                        bg="white"
                        border="1.5px solid #CBD5E1"
                        borderRadius="xl"
                        overflow="hidden"
                        align="center"
                        _focusWithin={{
                          borderColor: '#0B5ED7',
                          boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.18)',
                        }}
                      >
                        <Flex
                          h="100%"
                          px={3.5}
                          bg="#0B5ED7"
                          color="white"
                          align="center"
                          justify="center"
                          fontSize="xs"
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
                      <Flex justify="space-between" align="center">
                        <FormLabel fontWeight="600" color="#0D1F44" mb={2}>
                          {t('fixItVin')}
                        </FormLabel>
                        <Text
                          fontSize="xs"
                          fontWeight="700"
                          color={validateVIN(formData.vin) ? '#0E8A5F' : '#64748B'}
                          bg={validateVIN(formData.vin) ? '#E8F7F0' : '#F1F5F9'}
                          px={2}
                          py={0.5}
                          borderRadius="full"
                          mb={2}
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
                        h="48px"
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
                      color="#0B5ED7"
                      leftIcon={<Icon as={FiHelpCircle} aria-hidden="true" />}
                      onClick={() => setShowVinHelp((v) => !v)}
                    >
                      {t('fixItVinHelpTitle')}
                    </Button>
                    <Collapse in={showVinHelp} animateOpacity>
                      <Box mt={2} p={3.5} bg="#EBF3FF" borderRadius="xl" border="1px solid #C5DCFF">
                        <Text fontSize="xs" color="#0D1F44">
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
                    <FormLabel fontWeight="600" color="#0D1F44">
                      {t('fixItPhotos')}
                    </FormLabel>
                    <Text fontSize="sm" color="#475569" mb={3}>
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
                      bg={formData.images.length > 0 ? '#EBF3FF' : '#F8FAFC'}
                      border="2px dashed"
                      borderColor={formData.images.length > 0 ? '#0B5ED7' : '#CBD5E1'}
                      borderRadius="xl"
                      _hover={{ bg: '#EBF3FF', borderColor: '#0B5ED7' }}
                      isDisabled={formData.images.length >= 5}
                    >
                      <VStack spacing={2}>
                        <Flex
                          w="42px"
                          h="42px"
                          borderRadius="xl"
                          bg="white"
                          border="1px solid rgba(11, 94, 215, 0.2)"
                          align="center"
                          justify="center"
                          color="#0B5ED7"
                        >
                          <Icon as={FiUpload} boxSize={5} aria-hidden="true" />
                        </Flex>
                        <Text fontWeight="600" color="#0D1F44" fontSize="sm">
                          {formData.images.length === 0
                            ? t('fixItUploadTap')
                            : t('fixItChooseMoreImages').replace('{count}', formData.images.length)}
                        </Text>
                      </VStack>
                    </Button>

                    {previewImages.length > 0 && (
                      <SimpleGrid columns={{ base: 2, sm: 3, md: 5 }} spacing={3} mt={4}>
                        {previewImages.map((src, index) => (
                          <Box
                            key={index}
                            position="relative"
                            borderRadius="xl"
                            overflow="hidden"
                            border="1px solid rgba(13, 31, 68, 0.12)"
                          >
                            <Image
                              src={src}
                              alt={t('fixItPreviewAlt').replace('{index}', index + 1)}
                              w="100%"
                              h="92px"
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
                              top={1.5}
                              right={1.5}
                              size="xs"
                              minW="26px"
                              h="26px"
                              p={0}
                              borderRadius="full"
                              bg="rgba(13, 31, 68, 0.85)"
                              color="white"
                              _hover={{ bg: '#DC2626' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(index);
                              }}
                            >
                              <Icon as={FiX} boxSize={3.5} />
                            </Button>
                          </Box>
                        ))}
                      </SimpleGrid>
                    )}
                  </FormControl>

                  <FormControl>
                    <FormLabel fontWeight="600" color="#0D1F44">
                      {t('fixItNotes')}
                    </FormLabel>
                    <Textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder={t('fixItNotesPlaceholder')}
                      rows={3}
                    />
                  </FormControl>

                  <FormControl isRequired pt={1}>
                    <Box p={4} bg="#F8FAFC" borderRadius="xl" border="1.5px solid #CBD5E1">
                      <Flex align="flex-start" gap={3}>
                        <Checkbox
                          id="consent-checkbox"
                          name="consent"
                          isChecked={formData.consent}
                          onChange={(e) => setFormData((prev) => ({ ...prev, consent: e.target.checked }))}
                          size="lg"
                          colorScheme="brand"
                          mt={0.5}
                        />
                        <Text as="label" htmlFor="consent-checkbox" cursor="pointer" fontSize="sm" color="#0D1F44">
                          <Text as="span" color="#DC2626" fontWeight="700" mr={1}>
                            *
                          </Text>
                          {t('fixItConsentRequired')}: {t('fixItConsent')}{' '}
                          <Link
                            as={RouterLink}
                            to="/privacy"
                            color="#0B5ED7"
                            textDecoration="underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {t('fixItPrivacyLink')}
                          </Link>
                          {' · '}
                          <Link
                            as={RouterLink}
                            to="/terms"
                            color="#0B5ED7"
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
                    h="54px"
                    w="100%"
                    fontSize="md"
                    isLoading={isSubmitting}
                    loadingText={t('fixItSubmittingWait')}
                    rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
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
        <ModalOverlay bg="rgba(13, 31, 68, 0.5)" backdropFilter="blur(4px)" />
        <ModalContent bg="white" color="#0D1F44" borderRadius="2xl" border="1px solid rgba(13, 31, 68, 0.12)">
          <ModalHeader>{t('fixItPhotos')}</ModalHeader>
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
