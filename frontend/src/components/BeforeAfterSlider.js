import React, { useRef, useState } from 'react';
import { Box, Text, HStack, Icon } from '@chakra-ui/react';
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
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, Math.round(ratio * 10) / 10)));
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    updateFromClientX(e.clientX);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <Box>
      <Box
        ref={containerRef}
        position="relative"
        w="100%"
        aspectRatio="16 / 10"
        borderRadius="xl"
        overflow="hidden"
        border="1px solid #E2E7EE"
        boxShadow="0 12px 32px rgba(15, 33, 61, 0.1)"
        userSelect="none"
        bg="#0F213D"
        cursor="ew-resize"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
      >
        {/* Base Image: After Repair */}
        <Box
          as="img"
          src="/images/repair-after.jpg"
          alt={t('sliderAfterAlt')}
          w="100%"
          h="100%"
          objectFit="cover"
          display="block"
          pointerEvents="none"
        />

        {/* Clipped Top Layer: Before Repair */}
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
          />
        </Box>

        {/* Crisp Labels */}
        <Box
          position="absolute"
          top={3}
          left={3}
          px={3}
          py={1}
          borderRadius="md"
          bg="rgba(15, 33, 61, 0.85)"
          color="white"
          fontSize="xs"
          fontWeight="700"
          letterSpacing="0.03em"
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
          borderRadius="md"
          bg="rgba(14, 138, 95, 0.92)"
          color="white"
          fontSize="xs"
          fontWeight="700"
          letterSpacing="0.03em"
          pointerEvents="none"
        >
          {t('sliderAfter')}
        </Box>

        {/* Vertical Divider & Drag Handle */}
        <Box
          position="absolute"
          top="0"
          bottom="0"
          left={`${position}%`}
          transform="translateX(-50%)"
          w="2px"
          bg="white"
          boxShadow="0 0 8px rgba(15, 33, 61, 0.45)"
          pointerEvents="none"
        >
          <Box
            position="absolute"
            top="50%"
            left="50%"
            transform="translate(-50%, -50%)"
            w="38px"
            h="38px"
            borderRadius="full"
            bg="white"
            color="#0F213D"
            display="flex"
            alignItems="center"
            justifyContent="center"
            boxShadow="0 4px 14px rgba(15, 33, 61, 0.25)"
            border="1px solid #E2E7EE"
          >
            <Icon as={FiMove} boxSize={4} aria-hidden="true" />
          </Box>
        </Box>

        {/* Accessible Range Input for Keyboard Users */}
        <input
          type="range"
          min={4}
          max={96}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={t('sliderAriaLabel')}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
            cursor: 'ew-resize',
            margin: 0,
          }}
        />
      </Box>

      <HStack justify="space-between" mt={2.5} px={1} color="#42526B" fontSize="xs">
        <Text fontWeight="500">{t('sliderCaption')}</Text>
        <Text fontWeight="600" color="#1B4FD8" className="tabular-nums">
          {Math.round(position)}%
        </Text>
      </HStack>
    </Box>
  );
};

export default BeforeAfterSlider;
