import React, { useState, useRef } from 'react';
import { Box, Flex, Text, Icon } from '@chakra-ui/react';
import { FiMove } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';

const BeforeAfterSlider = () => {
  const { t } = useLanguage();
  const [position, setPosition] = useState(50);
  const containerRef = useRef(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, Math.round(pct))));
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (_err) {
        // Ignore if capture unsupported
      }
    }
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <Box w="100%">
      <Box
        ref={containerRef}
        position="relative"
        w="100%"
        aspectRatio="16 / 9"
        borderRadius="xl"
        overflow="hidden"
        border="1px solid"
        borderColor="ink.200"
        bg="ink.900"
        userSelect="none"
        touchAction="none"
        cursor="ew-resize"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Base Layer: After Repair */}
        <Box
          as="img"
          src="/images/repair-after.jpg"
          alt={t('sliderAfterAlt')}
          w="100%"
          h="100%"
          objectFit="cover"
          display="block"
          draggable={false}
          pointerEvents="none"
        />

        {/* Top Clipped Layer: Before Repair */}
        <Box
          position="absolute"
          inset="0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          pointerEvents="none"
        >
          <Box
            as="img"
            src="/images/repair-before.jpg"
            alt={t('sliderBeforeAlt')}
            w="100%"
            h="100%"
            objectFit="cover"
            display="block"
            draggable={false}
          />
        </Box>

        {/* On-brand Labels: Black for Before, Brand Blue for After */}
        <Box
          position="absolute"
          top={4}
          left={4}
          px={3}
          py={1}
          borderRadius="lg"
          bg="ink.900"
          color="white"
          fontSize="12px"
          fontWeight="700"
          letterSpacing="0.02em"
          pointerEvents="none"
        >
          {t('sliderBefore')}
        </Box>

        <Box
          position="absolute"
          top={4}
          right={4}
          px={3}
          py={1}
          borderRadius="lg"
          bg="brand.600"
          color="white"
          fontSize="12px"
          fontWeight="700"
          letterSpacing="0.02em"
          pointerEvents="none"
        >
          {t('sliderAfter')}
        </Box>

        {/* Divider Line & Crisp Tactile Handle */}
        <Box
          position="absolute"
          top="0"
          bottom="0"
          left={`${position}%`}
          transform="translateX(-50%)"
          w="2px"
          bg="white"
          pointerEvents="none"
        >
          <Flex
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            w="40px"
            h="40px"
            borderRadius="full"
            bg="sun.400"
            color="ink.900"
            align="center"
            justify="center"
            border="2px solid"
            borderColor="ink.900"
            boxShadow="floating"
          >
            <Icon as={FiMove} boxSize={4} color="ink.900" aria-hidden="true" />
          </Flex>
        </Box>

        {/* Accessible Range Input Overlay */}
        <Box
          as="input"
          type="range"
          min={4}
          max={96}
          value={position}
          aria-label={t('sliderAriaLabel')}
          aria-valuenow={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          position="absolute"
          inset="0"
          w="100%"
          h="100%"
          opacity="0"
          cursor="ew-resize"
          m="0"
        />
      </Box>

      <Flex justify="space-between" align="center" mt={4} gap={4}>
        <Text textStyle="bodySm" color="ink.700" fontWeight="500">
          {t('sliderCaption')}
        </Text>
        <Text fontSize="14px" fontWeight="800" color="brand.600" className="tabular-nums" flexShrink={0}>
          {position}%
        </Text>
      </Flex>
    </Box>
  );
};

export default BeforeAfterSlider;
