import React from 'react';
import {
  Box,
  HStack,
  VStack,
  Text,
  Icon,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverBody,
  PopoverCloseButton,
  PopoverHeader,
  Button,
} from '@chakra-ui/react';
import { FiCheckCircle, FiInfo } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Consistent "Verified Independent" badge with an inline, keyboard-accessible
 * popover explaining both what Garagefy checks and what it does not guarantee.
 */
export const VerifiedBadge = ({ onYellow = false, size = 'sm' }) => {
  const { t } = useLanguage();
  const isCompact = size === 'sm';

  return (
    <Popover placement="bottom-start" isLazy>
      <PopoverTrigger>
        <Button
          type="button"
          variant="unstyled"
          display="inline-flex"
          alignItems="center"
          gap={1}
          h="auto"
          minH={isCompact ? '24px' : '32px'}
          px={isCompact ? 2 : 3}
          py={1}
          borderRadius="full"
          bg={onYellow ? 'white' : 'brand.50'}
          color="brand.800"
          border="1px solid"
          borderColor={onYellow ? 'border.onYellow' : 'brand.200'}
          fontSize="12px"
          fontWeight="700"
          lineHeight="1.2"
          cursor="pointer"
          aria-label={`${t('garagesVerifiedBadge')} — ${t('verifiedInfoBtnLabel')}`}
          _hover={{
            bg: onYellow ? 'sun.50' : 'brand.100',
            borderColor: 'brand.600',
          }}
          _focusVisible={{
            boxShadow: '0 0 0 3px rgba(11, 94, 215, 0.30)',
            outline: 'none',
          }}
        >
          <Icon as={FiCheckCircle} boxSize="14px" color="brand.800" flexShrink={0} aria-hidden="true" />
          <Text as="span">{t('garagesVerifiedBadge')}</Text>
          <Icon as={FiInfo} boxSize="12px" color="brand.600" flexShrink={0} aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        bg="white"
        color="ink.900"
        border="1px solid"
        borderColor="ink.300"
        borderRadius="xl"
        boxShadow="floating"
        maxW="320px"
        zIndex={1400}
        textAlign="left"
        _focus={{ outline: 'none' }}
      >
        <PopoverCloseButton top={2} right={2} color="ink.900" />
        <PopoverHeader
          fontWeight="700"
          fontSize="14px"
          color="ink.900"
          borderBottom="1px solid"
          borderColor="ink.200"
          py={3}
          pl={4}
          pr={8}
        >
          {t('verifiedTitle')}
        </PopoverHeader>
        <PopoverBody p={4}>
          <VStack align="start" spacing={2}>
            <Text fontSize="13px" color="ink.700" lineHeight="1.5">
              <Text as="strong" color="ink.900">
                {t('verifiedCheckedLabel')}{' '}
              </Text>
              {t('verifiedCheckedDesc')}
            </Text>
            <Text fontSize="13px" color="ink.700" lineHeight="1.5">
              <Text as="strong" color="ink.900">
                {t('verifiedNotGuaranteeLabel')}{' '}
              </Text>
              {t('verifiedNotGuaranteeDesc')}
            </Text>
          </VStack>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
};

/**
 * Always-visible plain-language explanation of what "Verified Independent" means
 * (what was checked, and what it does not guarantee). Safe for SSR & no-JS HTML.
 */
export const VerifiedExplainer = ({ variant = 'default', onYellow = false }) => {
  const { t } = useLanguage();

  if (variant === 'compact') {
    return (
      <HStack
        align="flex-start"
        spacing={2}
        bg={onYellow ? 'white' : 'brand.50'}
        border="1px solid"
        borderColor={onYellow ? 'border.onYellow' : 'brand.200'}
        borderRadius="xl"
        px={4}
        py={3}
        textAlign="left"
      >
        <Icon as={FiInfo} boxSize="16px" color="brand.800" mt="2px" flexShrink={0} aria-hidden="true" />
        <Text fontSize="13px" color="ink.800" lineHeight="1.5">
          <Text as="strong" color="ink.900">
            {t('verifiedTitle')}:{' '}
          </Text>
          {t('verifiedShortInline')}
        </Text>
      </HStack>
    );
  }

  return (
    <Box
      bg={onYellow ? 'white' : 'brand.50'}
      border="1px solid"
      borderColor={onYellow ? 'border.onYellow' : 'brand.200'}
      borderRadius="2xl"
      p={{ base: 4, md: 6 }}
      textAlign="left"
    >
      <HStack align="flex-start" spacing={3}>
        <Box
          w="32px"
          h="32px"
          borderRadius="full"
          bg={onYellow ? 'brand.50' : 'white'}
          border="1px solid"
          borderColor="brand.200"
          display="flex"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          mt="2px"
        >
          <Icon as={FiCheckCircle} boxSize="16px" color="brand.800" aria-hidden="true" />
        </Box>
        <VStack align="start" spacing={2}>
          <Text fontSize="15px" fontWeight="700" color="ink.900" lineHeight="1.35">
            {t('verifiedTitle')}
          </Text>
          <Text fontSize="14px" color="ink.700" lineHeight="1.55">
            <Text as="strong" color="ink.900">
              {t('verifiedCheckedLabel')}{' '}
            </Text>
            {t('verifiedCheckedDesc')}
          </Text>
          <Text fontSize="14px" color="ink.700" lineHeight="1.55">
            <Text as="strong" color="ink.900">
              {t('verifiedNotGuaranteeLabel')}{' '}
            </Text>
            {t('verifiedNotGuaranteeDesc')}
          </Text>
        </VStack>
      </HStack>
    </Box>
  );
};
