import React, { useState, useRef, useEffect, useMemo } from 'react';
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
  Badge,
  Wrap,
  WrapItem,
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
  FiArrowLeft,
  FiCheckCircle,
  FiHelpCircle,
  FiAward,
  FiDollarSign,
  FiLayers,
} from 'react-icons/fi';
import axios from 'axios';
import config from '../config';
import { useLanguage } from '../i18n/LanguageContext';
import { useGarageBySlug } from '../hooks/useGarages';
import Car3DViewer from '../components/Car3DViewer';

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

const POPULAR_BRANDS = ['Volkswagen', 'BMW', 'Mercedes-Benz', 'Audi', 'Renault', 'Peugeot', 'Tesla'];

const DAMAGE_TAGS = [
  { id: 'scratch', key: 'fixItTagScratch' },
  { id: 'dent', key: 'fixItTagDent' },
  { id: 'bumper', key: 'fixItTagBumper' },
  { id: 'collision', key: 'fixItTagCollision' },
  { id: 'custom', key: 'fixItTagCustom' },
  { id: 'rims', key: 'fixItTagRims' },
];

const ZONE_KEY_MAP = {
  front: 'zoneFront',
  rear: 'zoneRear',
  left: 'zoneLeft',
  right: 'zoneRight',
  roof: 'zoneRoof',
  custom: 'zoneCustom',
};

const FixIt = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const referringSlug = searchParams.get('garage') || '';
  const initialZone = searchParams.get('zone') || '';
  const { garage: referringGarage } = useGarageBySlug(referringSlug);

  const [step, setStep] = useState(1);
  const [selectedZones, setSelectedZones] = useState(() =>
    initialZone && ZONE_KEY_MAP[initialZone] ? [initialZone] : []
  );
  const [selectedTags, setSelectedTags] = useState([]);
  const [showVinHelp, setShowVinHelp] = useState(false);
  const [submittedRefId, setSubmittedRefId] = useState('');

  const [formData, setFormData] = useState({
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

  const [previewImages, setPreviewImages] = useState([]);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const fileInputRef = useRef(null);
  const requestIdRef = useRef('');
  const toast = useToast();

  useEffect(() => {
    if (initialZone && ZONE_KEY_MAP[initialZone]) {
      setSelectedZones((prev) => (prev.includes(initialZone) ? prev : [...prev, initialZone]));
    }
  }, [initialZone]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'vin' ? value.toUpperCase() : value,
    }));
  };

  const toggleZone = (zoneId) => {
    setSelectedZones((prev) =>
      prev.includes(zoneId) ? prev.filter((z) => z !== zoneId) : [...prev, zoneId]
    );
  };

  const toggleTag = (tagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((x) => x !== tagId) : [...prev, tagId]
    );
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
    setSelectedZones([]);
    setSelectedTags([]);
  };

  const validateVIN = (vin) => {
    const vinRegex = /^[A-HJ-NPR-Z0-9]{17}$/;
    return vinRegex.test((vin || '').trim().toUpperCase());
  };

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

  const validateStep = (targetStep) => {
    const errors = [];
    if (targetStep === 1) {
      if (formData.images.length === 0) errors.push(t('fixItErrPhotosRequired'));
    } else if (targetStep === 2) {
      if (!formData.carBrand) errors.push(t('fixItErrCarBrandRequired'));
      if (!formData.plateNumber.trim()) errors.push(t('fixItErrPlateRequired'));
      if (!formData.vin.trim()) {
        errors.push(t('fixItErrVinRequired'));
      } else if (!validateVIN(formData.vin)) {
        errors.push(t('fixItVinError'));
      }
    }
    return errors;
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

  const goToNextStep = () => {
    const errs = validateStep(step);
    if (errs.length > 0) {
      toast({
        title: t('fixItErrCompleteRequired'),
        description: (
          <Box>
            {errs.map((err, i) => (
              <Text key={i}>{err}</Text>
            ))}
          </Box>
        ),
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
      return;
    }
    setStep((s) => Math.min(3, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const compiledNotes = useMemo(() => {
    const parts = [];
    if (selectedZones.length > 0) {
      const zoneLabels = selectedZones.map((z) => t(ZONE_KEY_MAP[z] || z));
      parts.push(`Areas: ${zoneLabels.join(', ')}`);
    }
    if (selectedTags.length > 0) {
      const tagLabels = selectedTags.map((id) => {
        const match = DAMAGE_TAGS.find((item) => item.id === id);
        return match ? t(match.key) : id;
      });
      parts.push(`Type: ${tagLabels.join(', ')}`);
    }
    if (formData.notes.trim()) {
      parts.push(formData.notes.trim());
    }
    return parts.join('\n').slice(0, 2000);
  }, [selectedZones, selectedTags, formData.notes, t]);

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
                  {error}
                </Text>
              ))}
            </Box>
          ),
          status: 'error',
          duration: 7000,
          isClosable: true,
          position: 'top',
        });

        if (formData.images.length === 0) setStep(1);
        else if (!formData.carBrand || !formData.plateNumber.trim() || !validateVIN(formData.vin)) setStep(2);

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
      formDataToSend.append('notes', compiledNotes);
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

  const steps = [
    { num: 1, label: t('fixItStep1Label') },
    { num: 2, label: t('fixItStep2Label') },
    { num: 3, label: t('fixItStep3Label') },
  ];

  return (
    <Box bg="#F8FAFC" minH="100vh">
      {/* Dark Studio Top Banner */}
      <Box className="studio-grid-bg" color="white" py={{ base: 8, md: 10 }} borderBottom="1px solid #1E293B">
        <Container maxW="920px" px={{ base: 4, md: 6 }}>
          <VStack align={{ base: 'start', md: 'center' }} textAlign={{ base: 'left', md: 'center' }} spacing={3}>
            <Badge
              px={3}
              py={1}
              borderRadius="full"
              bg="rgba(234, 88, 12, 0.16)"
              color="#FB923C"
              border="1px solid rgba(251, 146, 60, 0.35)"
              fontSize="xs"
              fontWeight="700"
              whiteSpace="normal"
              textAlign="center"
              maxW="100%"
            >
              {t('fixItBadge')}
            </Badge>
            <Heading as="h1" fontSize={{ base: '2xl', md: '4xl' }} color="white">
              {t('fixItPageTitle')}
            </Heading>
            <Text fontSize={{ base: 'sm', md: 'md' }} color="gray.300" maxW="620px">
              {t('fixItPageSub')}
            </Text>
          </VStack>
        </Container>
      </Box>

      <Container maxW="920px" py={{ base: 6, md: 10 }} px={{ base: 4, md: 6 }}>
        <VStack spacing={6} align="stretch">
          {/* Optional Referring Shop Context */}
          {referringGarage && (
            <HStack
              bg="#F0F9FF"
              border="1px solid #BAE6FD"
              borderRadius="xl"
              px={4}
              py={3}
              spacing={3}
            >
              <Icon as={FiAward} color="#0284C7" boxSize={5} flexShrink={0} aria-hidden="true" />
              <Text fontSize="sm" color="#0C4A6E" fontWeight="500">
                {t('fixItReferringShop').replace('{name}', referringGarage.name)}
              </Text>
            </HStack>
          )}

          {/* Success State */}
          {submittedRefId ? (
            <Box
              bg="white"
              p={{ base: 8, md: 12 }}
              borderRadius="2xl"
              border="1px solid #E2E8F0"
              boxShadow="0 10px 30px rgba(15, 23, 42, 0.06)"
              textAlign="center"
            >
              <VStack spacing={5}>
                <Box p={4} borderRadius="full" bg="#ECFDF5">
                  <Icon as={FiCheckCircle} boxSize={12} color="#059669" aria-hidden="true" />
                </Box>
                <Heading as="h2" size="lg" color="#0F172A">
                  {t('fixItSuccessTitle')}
                </Heading>
                <Text color="#475569" maxW="520px">
                  {t('fixItSuccessDesc')}
                </Text>
                <Box bg="#F8FAFC" px={5} py={3} borderRadius="xl" border="1px solid #E2E8F0">
                  <Text fontSize="xs" color="#64748B" textTransform="uppercase" fontWeight="700">
                    {t('fixItSuccessRequestId')}
                  </Text>
                  <Text fontFamily="mono" fontSize="sm" fontWeight="700" color="#0F172A">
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
                  <Button
                    variant="outline"
                    borderColor="#CBD5E1"
                    h="48px"
                    px={6}
                    onClick={() => {
                      setSubmittedRefId('');
                      setStep(1);
                    }}
                  >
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
              bg="white"
              p={{ base: 5, md: 9 }}
              borderRadius="2xl"
              border="1px solid #E2E8F0"
              boxShadow="0 12px 35px rgba(15, 23, 42, 0.06)"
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

              {/* 3-Step Indicator */}
              <SimpleGrid columns={3} spacing={2} mb={8}>
                {steps.map((s) => {
                  const isCurrent = step === s.num;
                  const isDone = step > s.num;
                  return (
                    <Button
                      key={s.num}
                      type="button"
                      variant="unstyled"
                      h="auto"
                      p={{ base: 2.5, sm: 3 }}
                      borderRadius="xl"
                      border="1.5px solid"
                      borderColor={isCurrent ? '#EA580C' : isDone ? '#10B981' : '#E2E8F0'}
                      bg={isCurrent ? '#FFF7ED' : isDone ? '#ECFDF5' : '#F8FAFC'}
                      onClick={() => {
                        if (s.num < step) setStep(s.num);
                      }}
                      cursor={s.num < step ? 'pointer' : 'default'}
                      whiteSpace="normal"
                    >
                      <Flex
                        direction={{ base: 'column', sm: 'row' }}
                        align="center"
                        justify={{ base: 'center', sm: 'flex-start' }}
                        gap={{ base: 1.5, sm: 2 }}
                      >
                        <Box
                          w="24px"
                          h="24px"
                          borderRadius="full"
                          bg={isCurrent ? '#EA580C' : isDone ? '#059669' : '#CBD5E1'}
                          color="white"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="xs"
                          fontWeight="700"
                          flexShrink={0}
                        >
                          {s.num}
                        </Box>
                        <Text
                          fontSize={{ base: 'xs', sm: 'sm' }}
                          fontWeight="700"
                          color="#0F172A"
                          lineHeight="1.2"
                          textAlign={{ base: 'center', sm: 'left' }}
                        >
                          {s.label}
                        </Text>
                      </Flex>
                    </Button>
                  );
                })}
              </SimpleGrid>

              {/* STEP 1: 3D Damage Selector + Quick Tags + Photos + Notes */}
              {step === 1 && (
                <VStack spacing={6} align="stretch">
                  <Car3DViewer
                    interactive
                    selectedZones={selectedZones}
                    onToggleZone={toggleZone}
                    height={{ base: '220px', md: '270px' }}
                  />

                  <FormControl>
                    <FormLabel fontWeight="600" color="#0F172A" fontSize="sm">
                      {t('fixItQuickTagsLabel')}
                    </FormLabel>
                    <Wrap spacing={2}>
                      {DAMAGE_TAGS.map((tag) => {
                        const active = selectedTags.includes(tag.id);
                        return (
                          <WrapItem key={tag.id}>
                            <Button
                              type="button"
                              size="sm"
                              h="36px"
                              borderRadius="full"
                              onClick={() => toggleTag(tag.id)}
                              bg={active ? '#0B1120' : '#F8FAFC'}
                              color={active ? 'white' : '#334155'}
                              border="1px solid"
                              borderColor={active ? '#0B1120' : '#CBD5E1'}
                              _hover={{ bg: active ? '#1E293B' : '#F1F5F9' }}
                              aria-pressed={active}
                            >
                              {t(tag.key)}
                            </Button>
                          </WrapItem>
                        );
                      })}
                    </Wrap>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel fontWeight="600" color="#0F172A">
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
                      bg="#F8FAFC"
                      border="2px dashed"
                      borderColor={formData.images.length > 0 ? '#0284C7' : '#CBD5E1'}
                      borderRadius="2xl"
                      _hover={{ bg: '#F0F9FF', borderColor: '#0284C7' }}
                      isDisabled={formData.images.length >= 5}
                    >
                      <VStack spacing={2}>
                        <Icon as={FiUpload} boxSize={6} color="#0284C7" aria-hidden="true" />
                        <Text fontWeight="600" color="#0F172A" fontSize="sm">
                          {formData.images.length === 0
                            ? t('fixItUploadTap')
                            : t('fixItChooseMoreImages').replace('{count}', formData.images.length)}
                        </Text>
                      </VStack>
                    </Button>

                    {previewImages.length > 0 && (
                      <SimpleGrid columns={{ base: 2, sm: 3, md: 5 }} spacing={3} mt={4}>
                        {previewImages.map((src, index) => (
                          <Box key={index} position="relative" borderRadius="xl" overflow="hidden" border="1px solid #E2E8F0">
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
                              top={1.5}
                              right={1.5}
                              size="xs"
                              minW="28px"
                              h="28px"
                              p={0}
                              borderRadius="full"
                              bg="rgba(15, 23, 42, 0.85)"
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
                    <FormLabel fontWeight="600" color="#0F172A">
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

                  <Flex justify="flex-end" pt={2}>
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      h="50px"
                      px={8}
                      w={{ base: '100%', sm: 'auto' }}
                      onClick={goToNextStep}
                      rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                    >
                      {t('fixItNextBtn')}
                    </Button>
                  </Flex>
                </VStack>
              )}

              {/* STEP 2: Vehicle Details (Brand, License Plate, 17-char VIN) */}
              {step === 2 && (
                <VStack spacing={6} align="stretch">
                  <FormControl isRequired>
                    <FormLabel fontWeight="600" color="#0F172A">
                      {t('fixItCarBrand')}
                    </FormLabel>
                    <Text fontSize="xs" color="#64748B" mb={2}>
                      {t('fixItPopularBrands')}
                    </Text>
                    <Wrap spacing={2} mb={3}>
                      {POPULAR_BRANDS.map((brand) => {
                        const active = formData.carBrand === brand;
                        return (
                          <WrapItem key={brand}>
                            <Button
                              type="button"
                              size="xs"
                              h="34px"
                              px={3}
                              borderRadius="full"
                              onClick={() => setFormData((prev) => ({ ...prev, carBrand: brand }))}
                              bg={active ? '#0B1120' : '#F8FAFC'}
                              color={active ? 'white' : '#334155'}
                              border="1px solid"
                              borderColor={active ? '#0B1120' : '#CBD5E1'}
                              _hover={{ bg: active ? '#1E293B' : '#F1F5F9' }}
                            >
                              {brand}
                            </Button>
                          </WrapItem>
                        );
                      })}
                    </Wrap>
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

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
                    <FormControl isRequired>
                      <FormLabel fontWeight="600" color="#0F172A">
                        {t('fixItPlateNumber')}
                      </FormLabel>
                      <Input
                        type="text"
                        name="plateNumber"
                        value={formData.plateNumber}
                        onChange={handleChange}
                        placeholder={t('fixItPlatePlaceholder')}
                        maxLength={15}
                        h="48px"
                        fontWeight="600"
                        letterSpacing="0.06em"
                        textTransform="uppercase"
                      />
                    </FormControl>

                    <FormControl isRequired isInvalid={Boolean(formData.vin && !validateVIN(formData.vin))}>
                      <Flex justify="space-between" align="center">
                        <FormLabel fontWeight="600" color="#0F172A" mb={2}>
                          {t('fixItVin')}
                        </FormLabel>
                        <Text
                          fontSize="xs"
                          fontWeight="700"
                          color={validateVIN(formData.vin) ? '#059669' : '#64748B'}
                          mb={2}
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
                      color="#0284C7"
                      leftIcon={<Icon as={FiHelpCircle} aria-hidden="true" />}
                      onClick={() => setShowVinHelp((v) => !v)}
                    >
                      {t('fixItVinHelpTitle')}
                    </Button>
                    <Collapse in={showVinHelp} animateOpacity>
                      <Box mt={2} p={3.5} bg="#F0F9FF" borderRadius="xl" border="1px solid #BAE6FD">
                        <Text fontSize="xs" color="#075985">
                          {t('fixItVinHelpDesc')}
                        </Text>
                      </Box>
                    </Collapse>
                  </Box>

                  <Flex justify="space-between" gap={3} pt={2} direction={{ base: 'column-reverse', sm: 'row' }}>
                    <Button
                      type="button"
                      variant="outline"
                      borderColor="#CBD5E1"
                      h="50px"
                      px={6}
                      onClick={() => setStep(1)}
                      leftIcon={<Icon as={FiArrowLeft} aria-hidden="true" />}
                    >
                      {t('fixItBackBtn')}
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="lg"
                      h="50px"
                      px={8}
                      onClick={goToNextStep}
                      rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                    >
                      {t('fixItNextBtn')}
                    </Button>
                  </Flex>
                </VStack>
              )}

              {/* STEP 3: Owner Contact + Privacy Shield + Consent + Submit */}
              {step === 3 && (
                <VStack spacing={5} align="stretch">
                  <Box p={4} bg="#F8FAFC" borderRadius="xl" border="1px solid #E2E8F0">
                    <Text fontSize="xs" fontWeight="700" textTransform="uppercase" color="#64748B" mb={2}>
                      {t('fixItReviewSummary')}
                    </Text>
                    <HStack justify="space-between" flexWrap="wrap" gap={2} fontSize="sm">
                      <Text color="#0F172A">
                        <Box as="span" fontWeight="700">{t('fixItReviewVehicle')}: </Box>
                        {formData.carBrand} · {formData.plateNumber.toUpperCase()}
                      </Text>
                      <Badge colorScheme="blue" borderRadius="full" px={3} py={0.5}>
                        {t('fixItReviewPhotos')}: {formData.images.length}/5
                      </Badge>
                    </HStack>
                  </Box>

                  <FormControl isRequired>
                    <FormLabel fontWeight="600" color="#0F172A">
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

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
                    <FormControl isRequired>
                      <FormLabel fontWeight="600" color="#0F172A">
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
                      <FormLabel fontWeight="600" color="#0F172A">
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

                  <HStack p={4} bg="#ECFDF5" borderRadius="xl" border="1px solid #A7F3D0" spacing={3}>
                    <Icon as={FiShield} color="#059669" boxSize={5} flexShrink={0} aria-hidden="true" />
                    <Text fontSize="sm" color="#065F46" fontWeight="500">
                      {t('fixItSecurityNote')}
                    </Text>
                  </HStack>

                  <FormControl isRequired>
                    <Box p={4} bg="#F8FAFC" borderRadius="xl" border="1.5px solid #CBD5E1">
                      <Flex align="flex-start" gap={3}>
                        <Checkbox
                          id="consent-checkbox"
                          name="consent"
                          isChecked={formData.consent}
                          onChange={(e) => setFormData((prev) => ({ ...prev, consent: e.target.checked }))}
                          size="lg"
                          colorScheme="orange"
                          mt={0.5}
                        />
                        <Text as="label" htmlFor="consent-checkbox" cursor="pointer" fontSize="sm" color="#0F172A">
                          <Text as="span" color="#DC2626" fontWeight="700" mr={1}>
                            *
                          </Text>
                          {t('fixItConsentRequired')}: {t('fixItConsent')}{' '}
                          <Link
                            as={RouterLink}
                            to="/privacy"
                            color="#0284C7"
                            textDecoration="underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {t('fixItPrivacyLink')}
                          </Link>
                          {' · '}
                          <Link
                            as={RouterLink}
                            to="/terms"
                            color="#0284C7"
                            textDecoration="underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {t('fixItTermsLink')}
                          </Link>
                        </Text>
                      </Flex>
                    </Box>
                  </FormControl>

                  <Flex justify="space-between" gap={3} pt={2} direction={{ base: 'column-reverse', sm: 'row' }}>
                    <Button
                      type="button"
                      variant="outline"
                      borderColor="#CBD5E1"
                      h="52px"
                      px={6}
                      onClick={() => setStep(2)}
                      leftIcon={<Icon as={FiArrowLeft} aria-hidden="true" />}
                    >
                      {t('fixItBackBtn')}
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      h="52px"
                      px={8}
                      flex="1"
                      isLoading={isSubmitting}
                      loadingText={t('fixItSubmittingWait')}
                      rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
                    >
                      {t('fixItSubmit')}
                    </Button>
                  </Flex>
                </VStack>
              )}
            </Box>
          )}

          {/* Bottom Marketplace Value Cards */}
          <Box bg="#0B1120" color="white" p={{ base: 7, md: 10 }} borderRadius="2xl" border="1px solid #1E293B">
            <Heading as="h2" fontSize={{ base: 'xl', md: '2xl' }} textAlign="center" mb={2} color="white">
              {t('fixItWhyTitle')}
            </Heading>
            <Text fontSize="sm" color="gray.300" textAlign="center" maxW="640px" mx="auto" mb={7}>
              {t('fixItWhyDesc')}
            </Text>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
              {[
                { icon: FiLayers, title: t('fixItWhyCompareTitle'), desc: t('fixItWhyCompareDesc') },
                { icon: FiAward, title: t('fixItWhyQualityTitle'), desc: t('fixItWhyQualityDesc') },
                { icon: FiDollarSign, title: t('fixItWhySaveTitle'), desc: t('fixItWhySaveDesc') },
              ].map((item, idx) => (
                <VStack key={idx} bg="rgba(255,255,255,0.04)" p={5} borderRadius="xl" border="1px solid rgba(148,163,184,0.14)">
                  <Icon as={item.icon} boxSize={6} color="#FB923C" aria-hidden="true" />
                  <Text fontWeight="700" color="white" fontSize="sm" textAlign="center">
                    {item.title}
                  </Text>
                  <Text fontSize="xs" color="gray.400" textAlign="center">
                    {item.desc}
                  </Text>
                </VStack>
              ))}
            </SimpleGrid>
          </Box>
        </VStack>
      </Container>

      {/* Image Preview Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
        <ModalOverlay />
        <ModalContent bg="white" color="#0F172A" borderRadius="2xl">
          <ModalHeader>{t('fixItPhotos')}</ModalHeader>
          <ModalCloseButton />
          <ModalBody p={4} display="flex" justifyContent="center">
            <Image src={selectedImage} alt={t('fixItFullPreviewAlt')} maxH="70vh" objectFit="contain" borderRadius="lg" />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default FixIt;
