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
        border="1px solid rgba(13, 31, 68, 0.12)"
        boxShadow="0 10px 30px -10px rgba(13, 31, 68, 0.16)"
        bg="#0D1F44"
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

        {/* Labels */}
        <Box
          position="absolute"
          top={3}
          left={3}
          px={3}
          py={1}
          borderRadius="lg"
          bg="rgba(13, 31, 68, 0.88)"
          color="white"
          fontSize="xs"
          fontWeight="700"
          letterSpacing="0.02em"
          pointerEvents="none"
        >
          {t('sliderBefore')}
        </Box>

        <Box
          position="absolute"
          top={3}
          right={3}
          px={3}
          py={1}
          borderRadius="lg"
          bg="rgba(14, 138, 95, 0.94)"
          color="white"
          fontSize="xs"
          fontWeight="700"
          letterSpacing="0.02em"
          pointerEvents="none"
        >
          {t('sliderAfter')}
        </Box>

        {/* Divider Line & Tactile Handle */}
        <Box
          position="absolute"
          top="0"
          bottom="0"
          left={`${position}%`}
          transform="translateX(-50%)"
          w="2px"
          bg="white"
          boxShadow="0 0 12px rgba(13, 31, 68, 0.45)"
          pointerEvents="none"
        >
          <Flex
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            w="42px"
            h="42px"
            borderRadius="full"
            bg="white"
            color="#0D1F44"
            align="center"
            justify="center"
            border="2px solid #0B5ED7"
            boxShadow="0 6px 18px rgba(13, 31, 68, 0.28)"
          >
            <Icon as={FiMove} boxSize={4} color="#0B5ED7" aria-hidden="true" />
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

      <Flex justify="space-between" align="center" mt={3} px={1} gap={3}>
        <Text fontSize="sm" color="#475569" fontWeight="500">
          {t('sliderCaption')}
        </Text>
        <Text fontSize="sm" fontWeight="800" color="#0B5ED7" className="tabular-nums" flexShrink={0}>
          {position}%
        </Text>
      </Flex>
    </Box>
  );
};

export default BeforeAfterSlider;
