import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Box,
  Flex,
  Text,
  Button,
  Wrap,
  WrapItem,
  HStack,
  Icon,
} from '@chakra-ui/react';
import { FiRotateCw, FiMove, FiCrosshair } from 'react-icons/fi';
import { useLanguage } from '../i18n/LanguageContext';

// Sculpted 3D fastback coupe vertices in meters (center at ground y = 0)
const HOTSPOTS = [
  { id: 'front', key: 'zoneFront', pos: [0, 0.62, 2.08], yaw: 0.25, pitch: 0.26 },
  { id: 'left', key: 'zoneLeft', pos: [-0.94, 0.72, 0.05], yaw: -1.35, pitch: 0.25 },
  { id: 'right', key: 'zoneRight', pos: [0.94, 0.72, 0.05], yaw: 1.35, pitch: 0.25 },
  { id: 'rear', key: 'zoneRear', pos: [0, 0.76, -2.06], yaw: 2.95, pitch: 0.28 },
  { id: 'roof', key: 'zoneRoof', pos: [0, 1.36, -0.18], yaw: 0.68, pitch: 0.52 },
  { id: 'custom', key: 'zoneCustom', pos: [0.85, 0.44, 1.55], yaw: 0.85, pitch: 0.24 },
];

function buildCarGeometry() {
  // Longitudinal cross-sections from front splitter (+z) to rear diffuser (-z)
  // Each section: { z, halfWBottom, halfWMid, halfWRoof, yBottom, yMid, yTop }
  const sections = [
    { z: 2.16, wB: 0.74, wM: 0.78, wT: 0.56, yB: 0.20, yM: 0.52, yT: 0.56 }, // Front bumper nose
    { z: 1.85, wB: 0.88, wM: 0.90, wT: 0.72, yB: 0.20, yM: 0.66, yT: 0.72 }, // Front fenders / hood lead
    { z: 1.05, wB: 0.92, wM: 0.94, wT: 0.78, yB: 0.21, yM: 0.76, yT: 0.82 }, // Windshield base
    { z: 0.35, wB: 0.92, wM: 0.94, wT: 0.66, yB: 0.21, yM: 0.79, yT: 1.32 }, // A-pillar / front roof
    { z: -0.45, wB: 0.92, wM: 0.94, wT: 0.65, yB: 0.21, yM: 0.80, yT: 1.31 }, // B-pillar / cabin peak
    { z: -1.35, wB: 0.91, wM: 0.93, wT: 0.68, yB: 0.22, yM: 0.84, yT: 1.05 }, // Fastback C-pillar
    { z: -2.02, wB: 0.82, wM: 0.86, wT: 0.68, yB: 0.25, yM: 0.80, yT: 0.86 }, // Rear deck / spoiler
    { z: -2.14, wB: 0.72, wM: 0.78, wT: 0.62, yB: 0.28, yM: 0.68, yT: 0.74 }, // Rear bumper fascia
  ];

  const quads = [];
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i];
    const b = sections[i + 1];

    // Left lower flank
    quads.push({
      kind: 'panel',
      pts: [
        [-a.wB, a.yB, a.z],
        [-a.wM, a.yM, a.z],
        [-b.wM, b.yM, b.z],
        [-b.wB, b.yB, b.z],
      ],
    });
    // Right lower flank
    quads.push({
      kind: 'panel',
      pts: [
        [a.wM, a.yM, a.z],
        [a.wB, a.yB, a.z],
        [b.wB, b.yB, b.z],
        [b.wM, b.yM, b.z],
      ],
    });
    // Left upper greenhouse / shoulder
    const isGlassSide = i === 2 || i === 3 || i === 4;
    quads.push({
      kind: isGlassSide ? 'glass' : 'panel',
      pts: [
        [-a.wM, a.yM, a.z],
        [-a.wT, a.yT, a.z],
        [-b.wT, b.yT, b.z],
        [-b.wM, b.yM, b.z],
      ],
    });
    // Right upper greenhouse / shoulder
    quads.push({
      kind: isGlassSide ? 'glass' : 'panel',
      pts: [
        [a.wT, a.yT, a.z],
        [a.wM, a.yM, a.z],
        [b.wM, b.yM, b.z],
        [b.wT, b.yT, b.z],
      ],
    });
    // Top spine (hood, windshield, roof, rear glass, trunk)
    const isGlassTop = i === 2 || i === 4;
    quads.push({
      kind: isGlassTop ? 'glass' : i === 3 ? 'roof' : 'hood',
      pts: [
        [-a.wT, a.yT, a.z],
        [a.wT, a.yT, a.z],
        [b.wT, b.yT, b.z],
        [-b.wT, b.yT, b.z],
      ],
    });
  }

  // Front grille & rear tail fascia
  const f = sections[0];
  quads.push({
    kind: 'front',
    pts: [
      [-f.wB, f.yB, f.z],
      [f.wB, f.yB, f.z],
      [f.wT, f.yT, f.z],
      [-f.wT, f.yT, f.z],
    ],
  });
  const r = sections[sections.length - 1];
  quads.push({
    kind: 'rear',
    pts: [
      [r.wB, r.yB, r.z],
      [-r.wB, r.yB, r.z],
      [-r.wT, r.yT, r.z],
      [r.wT, r.yT, r.z],
    ],
  });

  // Wheels (4 3D octadecagon rings)
  const wheels = [
    { x: -0.90, y: 0.34, z: 1.38 },
    { x: 0.90, y: 0.34, z: 1.38 },
    { x: -0.90, y: 0.34, z: -1.36 },
    { x: 0.90, y: 0.34, z: -1.36 },
  ];

  return { quads, wheels };
}

const CAR_GEOMETRY = buildCarGeometry();

function projectPoint(pt, yaw, pitch, cx, cy, scale) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const [px, pyRaw, pz] = pt;
  const py = pyRaw - 0.55; // center car vertically

  // Rotate around Y (yaw)
  const x1 = px * cosY - pz * sinY;
  const z1 = px * sinY + pz * cosY;

  // Rotate around X (pitch)
  const y2 = py * cosP - z1 * sinP;
  const z2 = py * sinP + z1 * cosP;

  const cameraDist = 6.2;
  const depth = cameraDist + z2;
  const factor = (scale * cameraDist) / Math.max(1.5, depth);

  return {
    x: cx + x1 * factor,
    y: cy - y2 * factor,
    z: z2,
    factor,
  };
}

const Car3DViewer = ({
  interactive = false,
  selectedZones = [],
  onToggleZone,
  height = { base: '270px', md: '360px' },
}) => {
  const { t } = useLanguage();
  const canvasRef = useRef(null);
  const stateRef = useRef({
    yaw: 0.72,
    pitch: 0.28,
    targetYaw: null,
    targetPitch: null,
    dragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    hoveredHotspot: null,
    projectedHotspots: [],
  });
  const [activeZone, setActiveZone] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const handler = (e) => setReducedMotion(e.matches);
      mq.addEventListener?.('change', handler);
      return () => mq.removeEventListener?.('change', handler);
    }
  }, []);

  const focusZone = useCallback(
    (spot) => {
      stateRef.current.targetYaw = spot.yaw;
      stateRef.current.targetPitch = spot.pitch;
      setActiveZone(spot.id);
      if (interactive && onToggleZone) {
        onToggleZone(spot.id, t(spot.key));
      }
    },
    [interactive, onToggleZone, t]
  );

  const resetView = () => {
    stateRef.current.targetYaw = 0.72;
    stateRef.current.targetPitch = 0.28;
    setActiveZone(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = null;

    const renderFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = rect.width;
      const h = rect.height;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const st = stateRef.current;
      if (st.targetYaw !== null && !st.dragging) {
        st.yaw += (st.targetYaw - st.yaw) * 0.1;
        st.pitch += (st.targetPitch - st.pitch) * 0.1;
        if (Math.abs(st.targetYaw - st.yaw) < 0.005) {
          st.targetYaw = null;
          st.targetPitch = null;
        }
      } else if (!st.dragging && !reducedMotion) {
        st.yaw += 0.0038;
      }

      const cx = w * 0.5;
      const cy = h * 0.52;
      const scale = Math.min(w, h) * 0.23;

      // Ambient studio radial floor glow
      const glow = ctx.createRadialGradient(cx, cy + scale * 0.65, 10, cx, cy + scale * 0.65, scale * 2.4);
      glow.addColorStop(0, 'rgba(234, 88, 12, 0.22)');
      glow.addColorStop(0.55, 'rgba(2, 132, 199, 0.10)');
      glow.addColorStop(1, 'rgba(11, 17, 32, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // 3D Turntable Ring + Perspective Grid on Floor (y = 0)
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let g = -2.4; g <= 2.41; g += 0.6) {
        const a = projectPoint([g, 0, -2.6], st.yaw, st.pitch, cx, cy, scale);
        const b = projectPoint([g, 0, 2.6], st.yaw, st.pitch, cx, cy, scale);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const c = projectPoint([-2.6, 0, g], st.yaw, st.pitch, cx, cy, scale);
        const d = projectPoint([2.6, 0, g], st.yaw, st.pitch, cx, cy, scale);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(234, 88, 12, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let s = 0; s <= 48; s++) {
        const ang = (s / 48) * Math.PI * 2;
        const p = projectPoint([Math.cos(ang) * 2.45, 0, Math.sin(ang) * 2.45], st.yaw, st.pitch, cx, cy, scale);
        if (s === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();

      // Project & depth-sort car quads
      const projectedQuads = CAR_GEOMETRY.quads.map((q) => {
        const proj = q.pts.map((pt) => projectPoint(pt, st.yaw, st.pitch, cx, cy, scale));
        const avgZ = proj.reduce((acc, p) => acc + p.z, 0) / proj.length;
        return { kind: q.kind, proj, avgZ };
      });
      projectedQuads.sort((a, b) => b.avgZ - a.avgZ);

      projectedQuads.forEach(({ kind, proj }) => {
        ctx.beginPath();
        proj.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();

        if (kind === 'glass') {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
        } else if (kind === 'roof' || kind === 'hood') {
          ctx.fillStyle = 'rgba(30, 41, 59, 0.88)';
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
        } else if (kind === 'front') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
        } else if (kind === 'rear') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        } else {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
        }
        ctx.lineWidth = 1.25;
        ctx.fill();
        ctx.stroke();
      });

      // Headlights & Taillights LED Strips
      const drawLight = (pts, color) => {
        const p0 = projectPoint(pts[0], st.yaw, st.pitch, cx, cy, scale);
        const p1 = projectPoint(pts[1], st.yaw, st.pitch, cx, cy, scale);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        ctx.restore();
      };
      drawLight([[-0.74, 0.50, 2.13], [-0.42, 0.52, 2.14]], '#38BDF8');
      drawLight([[0.42, 0.52, 2.14], [0.74, 0.50, 2.13]], '#38BDF8');
      drawLight([[-0.74, 0.64, -2.14], [0.74, 0.64, -2.14]], '#EF4444');

      // 3D Alloy Wheels
      CAR_GEOMETRY.wheels.forEach((wh) => {
        const rimPts = [];
        const rOuter = 0.34;
        for (let k = 0; k < 14; k++) {
          const ang = (k / 14) * Math.PI * 2;
          rimPts.push(
            projectPoint(
              [wh.x, wh.y + Math.sin(ang) * rOuter, wh.z + Math.cos(ang) * rOuter],
              st.yaw,
              st.pitch,
              cx,
              cy,
              scale
            )
          );
        }
        ctx.beginPath();
        rimPts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      });

      // Project Interactive Hotspots & store hit positions
      const projectedSpots = HOTSPOTS.map((spot) => {
        const p = projectPoint(spot.pos, st.yaw, st.pitch, cx, cy, scale);
        return { ...spot, x: p.x, y: p.y, z: p.z };
      }).sort((a, b) => b.z - a.z);

      st.projectedHotspots = projectedSpots;

      projectedSpots.forEach((spot) => {
        const isSelected = selectedZones.includes(spot.id) || activeZone === spot.id;
        const isHovered = st.hoveredHotspot === spot.id;
        const radius = isSelected || isHovered ? 9 : 7;

        // Outer pulse ring
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, radius + 5, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? 'rgba(234, 88, 12, 0.35)' : 'rgba(56, 189, 248, 0.20)';
        ctx.fill();

        // Core dot
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#EA580C' : isHovered ? '#38BDF8' : '#0284C7';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeZone, reducedMotion, selectedZones]);

  const getPointerPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const findHotspotAt = (x, y) => {
    const spots = stateRef.current.projectedHotspots;
    for (let i = spots.length - 1; i >= 0; i--) {
      const dx = spots[i].x - x;
      const dy = spots[i].y - y;
      if (dx * dx + dy * dy <= 20 * 20) return spots[i];
    }
    return null;
  };

  const handlePointerDown = (e) => {
    const pos = getPointerPos(e);
    stateRef.current.dragging = true;
    stateRef.current.dragMoved = false;
    stateRef.current.lastX = pos.x;
    stateRef.current.lastY = pos.y;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const pos = getPointerPos(e);
    const st = stateRef.current;
    if (st.dragging) {
      const dx = pos.x - st.lastX;
      const dy = pos.y - st.lastY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) st.dragMoved = true;
      st.yaw += dx * 0.011;
      st.pitch = Math.max(0.08, Math.min(0.85, st.pitch + dy * 0.008));
      st.targetYaw = null;
      st.targetPitch = null;
      st.lastX = pos.x;
      st.lastY = pos.y;
    } else {
      const hit = findHotspotAt(pos.x, pos.y);
      st.hoveredHotspot = hit ? hit.id : null;
    }
  };

  const handlePointerUp = (e) => {
    const st = stateRef.current;
    if (!st.dragMoved) {
      const pos = getPointerPos(e);
      const hit = findHotspotAt(pos.x, pos.y);
      if (hit) focusZone(hit);
    }
    st.dragging = false;
  };

  return (
    <Box
      bg="#0F172A"
      borderRadius="2xl"
      border="1px solid"
      borderColor="rgba(148, 163, 184, 0.2)"
      overflow="hidden"
      boxShadow="0 25px 50px -12px rgba(0, 0, 0, 0.5)"
    >
      {/* Top Studio Bar */}
      <Flex
        px={4}
        py={2.5}
        borderBottom="1px solid"
        borderColor="rgba(148, 163, 184, 0.14)"
        justify="space-between"
        align="center"
        bg="rgba(11, 17, 32, 0.75)"
      >
        <HStack spacing={2}>
          <Icon as={FiCrosshair} color="#EA580C" boxSize={4} aria-hidden="true" />
          <Text fontSize="xs" fontWeight="600" color="white" letterSpacing="0.04em" textTransform="uppercase">
            {t('viewerTitle')}
          </Text>
        </HStack>
        <Button
          size="xs"
          variant="ghost"
          color="gray.300"
          _hover={{ color: 'white', bg: 'rgba(255,255,255,0.08)' }}
          leftIcon={<Icon as={FiRotateCw} aria-hidden="true" />}
          onClick={resetView}
        >
          {t('viewerReset')}
        </Button>
      </Flex>

      {/* Interactive 3D Canvas */}
      <Box position="relative" h={height} w="100%" bg="#0B1120">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            stateRef.current.dragging = false;
          }}
          aria-label={t('viewerTitle')}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            cursor: stateRef.current.hoveredHotspot ? 'pointer' : 'grab',
            touchAction: 'none',
          }}
        />
        <HStack
          position="absolute"
          bottom={3}
          left={3}
          px={3}
          py={1.5}
          borderRadius="full"
          bg="rgba(11, 17, 32, 0.78)"
          border="1px solid rgba(148, 163, 184, 0.2)"
          spacing={1.5}
          pointerEvents="none"
        >
          <Icon as={FiMove} color="gray.300" boxSize={3} aria-hidden="true" />
          <Text fontSize="xs" color="gray.300">
            {interactive ? t('viewerHintInteractive') : t('viewerHint')}
          </Text>
        </HStack>
      </Box>

      {/* Accessible Keyboard / Mobile Tap Zone Buttons */}
      <Box px={3} py={3} bg="rgba(15, 23, 42, 0.95)" borderTop="1px solid rgba(148, 163, 184, 0.14)">
        <Wrap spacing={2} justify="center">
          {HOTSPOTS.map((spot) => {
            const isSelected = selectedZones.includes(spot.id) || activeZone === spot.id;
            return (
              <WrapItem key={spot.id}>
                <Button
                  type="button"
                  size="xs"
                  h="34px"
                  px={3}
                  borderRadius="full"
                  aria-pressed={isSelected}
                  onClick={() => focusZone(spot)}
                  bg={isSelected ? '#EA580C' : 'rgba(255, 255, 255, 0.06)'}
                  color="white"
                  border="1px solid"
                  borderColor={isSelected ? '#EA580C' : 'rgba(148, 163, 184, 0.22)'}
                  _hover={{
                    bg: isSelected ? '#C2410C' : 'rgba(255, 255, 255, 0.14)',
                  }}
                >
                  {t(spot.key)}
                </Button>
              </WrapItem>
            );
          })}
        </Wrap>
      </Box>
    </Box>
  );
};

export default Car3DViewer;
