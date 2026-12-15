import React from 'react';
import {
  Box,
  Flex,
  Text,
  Button,
  Wrap,
  WrapItem,
  VStack,
} from '@chakra-ui/react';
import { useLanguage } from '../i18n/LanguageContext';

export const DAMAGE_ZONES = [
  { id: 'front', key: 'zoneFront' },
  { id: 'left', key: 'zoneLeft' },
  { id: 'right', key: 'zoneRight' },
  { id: 'rear', key: 'zoneRear' },
  { id: 'roof', key: 'zoneRoof' },
  { id: 'custom', key: 'zoneCustom' },
];

const CarDamageDiagram = ({ selectedZones = [], onToggleZone }) => {
  const { t } = useLanguage();

  const handleToggle = (zone) => {
    if (onToggleZone) onToggleZone(zone.id, t(zone.key));
  };

  const zoneFill = (id) =>
    selectedZones.includes(id) ? 'rgba(27, 79, 216, 0.28)' : 'rgba(246, 247, 249, 0.85)';
  const zoneStroke = (id) => (selectedZones.includes(id) ? '#1B4FD8' : '#94A3B8');

  return (
    <Box
      bg="#F6F7F9"
      borderRadius="xl"
      border="1px solid #E2E7EE"
      p={{ base: 4, md: 5 }}
    >
      <Flex justify="space-between" align="center" mb={3} flexWrap="wrap" gap={2}>
        <Text fontSize="sm" fontWeight="700" color="#0F213D">
          {t('viewerTitle')}
        </Text>
        <Text fontSize="xs" color="#42526B">
          {t('viewerHintInteractive')}
        </Text>
      </Flex>

      {/* Clean Architectural European Top-Down Car Body Diagram */}
      <VStack spacing={4}>
        <Box w="100%" maxW="420px" mx="auto">
          <svg
            viewBox="0 0 420 200"
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label={t('viewerTitle')}
          >
            <defs>
              <filter id="carShadow" x="-10%" y="-10%" width="120%" height="130%">
                <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F213D" floodOpacity="0.1" />
              </filter>
            </defs>

            {/* Wheels */}
            <rect x="64" y="24" width="52" height="14" rx="4" fill="#1E293B" />
            <rect x="304" y="24" width="52" height="14" rx="4" fill="#1E293B" />
            <rect x="64" y="162" width="52" height="14" rx="4" fill="#1E293B" />
            <rect x="304" y="162" width="52" height="14" rx="4" fill="#1E293B" />

            {/* Car Chassis Silhouette */}
            <rect
              x="32"
              y="34"
              width="356"
              height="132"
              rx="36"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="2"
              filter="url(#carShadow)"
            />

            {/* Front Bumper & Hood (Left side of horizontal diagram) */}
            <path
              d="M36 72 C36 52 50 40 72 40 L132 40 L132 160 L72 160 C50 160 36 148 36 128 Z"
              fill={zoneFill('front')}
              stroke={zoneStroke('front')}
              strokeWidth="2"
              style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
              onClick={() => handleToggle(DAMAGE_ZONES[0])}
            />
            <line x1="60" y1="62" x2="122" y2="68" stroke="#CBD5E1" strokeWidth="1.5" pointerEvents="none" />
            <line x1="60" y1="138" x2="122" y2="132" stroke="#CBD5E1" strokeWidth="1.5" pointerEvents="none" />

            {/* Left Side & Doors (Top side in top-down facing left) */}
            <path
              d="M132 38 L296 38 L296 66 L132 66 Z"
              fill={zoneFill('left')}
              stroke={zoneStroke('left')}
              strokeWidth="2"
              style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
              onClick={() => handleToggle(DAMAGE_ZONES[1])}
            />

            {/* Right Side & Doors (Bottom side in top-down facing left) */}
            <path
              d="M132 134 L296 134 L296 162 L132 162 Z"
              fill={zoneFill('right')}
              stroke={zoneStroke('right')}
              strokeWidth="2"
              style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
              onClick={() => handleToggle(DAMAGE_ZONES[2])}
            />

            {/* Roof & Glass Cabin (Center) */}
            <rect
              x="136"
              y="68"
              width="156"
              height="64"
              rx="14"
              fill={zoneFill('roof')}
              stroke={zoneStroke('roof')}
              strokeWidth="2"
              style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
              onClick={() => handleToggle(DAMAGE_ZONES[4])}
            />
            {/* Windshield & Rear Glass Accents */}
            <path d="M138 74 L164 74 L164 126 L138 126 Z" fill="rgba(27,79,216,0.08)" pointerEvents="none" />
            <path d="M268 74 L290 74 L290 126 L268 126 Z" fill="rgba(27,79,216,0.08)" pointerEvents="none" />

            {/* Rear Bumper & Trunk (Right side of diagram) */}
            <path
              d="M296 40 L348 40 C370 40 384 52 384 72 L384 128 C384 148 370 160 348 160 L296 160 Z"
              fill={zoneFill('rear')}
              stroke={zoneStroke('rear')}
              strokeWidth="2"
              style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
              onClick={() => handleToggle(DAMAGE_ZONES[3])}
            />

            {/* Side Mirrors */}
            <rect x="132" y="25" width="14" height="10" rx="3" fill="#CBD5E1" pointerEvents="none" />
            <rect x="132" y="165" width="14" height="10" rx="3" fill="#CBD5E1" pointerEvents="none" />
          </svg>
        </Box>

        {/* Keyboard & Touch Accessible Zone Chips */}
        <Wrap spacing={2} justify="center">
          {DAMAGE_ZONES.map((zone) => {
            const active = selectedZones.includes(zone.id);
            return (
              <WrapItem key={zone.id}>
                <Button
                  type="button"
                  size="sm"
                  h="36px"
                  px={3.5}
                  borderRadius="full"
                  aria-pressed={active}
                  onClick={() => handleToggle(zone)}
                  bg={active ? '#1B4FD8' : 'white'}
                  color={active ? 'white' : '#0F213D'}
                  border="1px solid"
                  borderColor={active ? '#1B4FD8' : '#CBD5E1'}
                  _hover={{
                    bg: active ? '#143FB0' : '#EFF2F6',
                  }}
                >
                  {t(zone.key)}
                </Button>
              </WrapItem>
            );
          })}
        </Wrap>
      </VStack>
    </Box>
  );
};

export default CarDamageDiagram;
