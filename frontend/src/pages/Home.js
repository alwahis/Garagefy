import React from 'react';
import {
  Box,
  Container,
  Heading,
  VStack,
  Text,
  Button,
  Icon,
  SimpleGrid,
  HStack,
  Flex,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { FiCamera, FiSend, FiCheckCircle, FiArrowRight } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';
import BeforeAfterSlider from '../components/BeforeAfterSlider';

const Home = () => {
  const { t } = useLanguage();

  const steps = [
    {
      badge: t('homeStep1Badge'),
      title: t('homeStep1Title'),
      desc: t('homeStep1Desc'),
      icon: FiCamera,
    },
    {
      badge: t('homeStep2Badge'),
      title: t('homeStep2Title'),
      desc: t('homeStep2Desc'),
      icon: FiSend,
    },
    {
      badge: t('homeStep3Badge'),
      title: t('homeStep3Title'),
      desc: t('homeStep3Desc'),
      icon: FiCheckCircle,
    },
  ];

  return (
    <Box className="garagefy-yellow-canvas" minH="calc(100vh - 64px)">
      <Container maxW="920px" py={{ base: 10, md: 16 }} px={{ base: 4, md: 6 }}>
        <VStack spacing={{ base: 9, md: 12 }} align="center">
          {/* Focused Hero Section */}
          <VStack spacing={5} textAlign="center" w="100%">
            <HStack
              spacing={2}
              bg="rgba(255, 255, 255, 0.9)"
              backdropFilter="blur(8px)"
              border="1px solid rgba(13, 31, 68, 0.10)"
              borderRadius="full"
              px={4}
              py={1.5}
              boxShadow="0 4px 14px rgba(13, 31, 68, 0.06)"
            >
              <Icon as={FiCheckCircle} color="#0E8A5F" boxSize={4} flexShrink={0} aria-hidden="true" />
              <Text fontSize="xs" fontWeight="700" color="#0D1F44">
                {t('heroBadge')}
              </Text>
            </HStack>

            <Heading
              as="h1"
              fontSize={{ base: '3xl', sm: '4xl', md: '5xl' }}
              fontWeight="800"
              lineHeight="1.1"
              letterSpacing="-0.03em"
              color="#0D1F44"
              maxW="780px"
            >
              {t('homeTitle')}
            </Heading>

            <Text
              fontSize={{ base: 'lg', sm: 'xl', md: '2xl' }}
              fontWeight="700"
              color="#0B5ED7"
              maxW="700px"
            >
              {t('homeSubtitle')}
            </Text>

            <Text
              fontSize={{ base: 'md', md: 'lg' }}
              color="rgba(13, 31, 68, 0.84)"
              maxW="620px"
              lineHeight="1.65"
            >
              {t('homeHeroDesc')}
            </Text>

            <Flex
              direction={{ base: 'column', sm: 'row' }}
              gap={3.5}
              pt={2}
              w={{ base: '100%', sm: 'auto' }}
              justify="center"
            >
              <Button
                as={RouterLink}
                to="/fix-it"
                variant="primary"
                h={{ base: '54px', md: '58px' }}
                px={{ base: 7, md: 10 }}
                fontSize={{ base: 'md', md: 'lg' }}
                rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
              >
                {t('homeCtaButton')}
              </Button>
              <Button
                as={RouterLink}
                to="/garages"
                variant="outline"
                h={{ base: '54px', md: '58px' }}
                px={6}
                fontSize="md"
              >
                {t('homeSecondaryCta')}
              </Button>
            </Flex>

            <HStack spacing={{ base: 3, md: 6 }} flexWrap="wrap" justify="center" pt={1}>
              {[t('homeTrustFree'), t('homeTrustFast'), t('homeTrustNoObligation')].map((item) => (
                <HStack key={item} spacing={1.5}>
                  <Icon as={FiCheckCircle} color="#0E8A5F" boxSize={4} aria-hidden="true" />
                  <Text fontSize="sm" fontWeight="600" color="#0D1F44">
                    {item}
                  </Text>
                </HStack>
              ))}
            </HStack>
          </VStack>

          {/* Single Elevated White "How It Works" Card */}
          <Box
            w="100%"
            className="garagefy-card"
            borderRadius="2xl"
            borderTop="4px solid #0B5ED7"
            p={{ base: 6, md: 10 }}
          >
            <VStack spacing={2} textAlign="center" mb={8}>
              <Heading as="h2" fontSize={{ base: '2xl', md: '3xl' }} color="#0D1F44">
                {t('homeHowItWorks')}
              </Heading>
              <Text fontSize="md" color="#475569" maxW="540px">
                {t('homeHowItWorksSub')}
              </Text>
            </VStack>

            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={{ base: 6, md: 8 }}>
              {steps.map((step) => (
                <VStack key={step.badge} spacing={3.5} textAlign="center" px={2}>
                  <Flex
                    w="56px"
                    h="56px"
                    borderRadius="xl"
                    bg="#FFF6CC"
                    border="1px solid #F2D25C"
                    align="center"
                    justify="center"
                    color="#0B5ED7"
                  >
                    <Icon as={step.icon} boxSize={6} aria-hidden="true" />
                  </Flex>

                  <Text
                    fontSize="xs"
                    fontWeight="800"
                    color="#0B5ED7"
                    bg="#EBF3FF"
                    px={3}
                    py={0.5}
                    borderRadius="full"
                    className="tabular-nums"
                  >
                    {step.badge}
                  </Text>

                  <Text fontSize="lg" fontWeight="700" color="#0D1F44" lineHeight="1.3">
                    {step.title}
                  </Text>

                  <Text fontSize="sm" color="#475569" lineHeight="1.6">
                    {step.desc}
                  </Text>
                </VStack>
              ))}
            </SimpleGrid>
          </Box>

          {/* Interactive Before / After Craftsmanship Card */}
          <Box
            w="100%"
            className="garagefy-card"
            borderRadius="2xl"
            borderTop="4px solid #0B5ED7"
            p={{ base: 5, md: 8 }}
          >
            <Heading as="h2" fontSize={{ base: 'xl', md: '2xl' }} color="#0D1F44" mb={5} textAlign="center">
              {t('sliderTitle')}
            </Heading>
            <Box maxW="680px" mx="auto">
              <BeforeAfterSlider />
            </Box>
          </Box>

          {/* Compact Trust Strip & Bottom CTA */}
          <VStack spacing={5} w="100%" pt={1}>
            <Flex
              direction={{ base: 'column', sm: 'row' }}
              gap={3}
              justify="center"
              align="center"
              flexWrap="wrap"
            >
              {[
                t('homeTrustBadgeFree'),
                t('homeTrustBadgeNoObligation'),
                t('homeTrustBadge2Days'),
              ].map((badge) => (
                <HStack
                  key={badge}
                  spacing={2}
                  bg="rgba(255, 255, 255, 0.92)"
                  border="1px solid rgba(13, 31, 68, 0.10)"
                  px={4}
                  py={2}
                  borderRadius="full"
                  boxShadow="0 4px 12px rgba(13, 31, 68, 0.06)"
                >
                  <Icon as={FiCheckCircle} color="#0E8A5F" boxSize={4} aria-hidden="true" />
                  <Text fontSize="sm" fontWeight="600" color="#0D1F44">
                    {badge}
                  </Text>
                </HStack>
              ))}
            </Flex>

            <Button
              as={RouterLink}
              to="/fix-it"
              variant="primary"
              h="54px"
              px={{ base: 7, md: 10 }}
              w={{ base: '100%', sm: 'auto' }}
              fontSize="md"
              rightIcon={<Icon as={FiArrowRight} aria-hidden="true" />}
            >
              {t('homeCtaBottom')}
            </Button>
          </VStack>
        </VStack>
      </Container>
    </Box>
  );
};

export default Home;
