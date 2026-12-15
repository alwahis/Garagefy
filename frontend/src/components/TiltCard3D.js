import React, { useRef, useState } from 'react';
import { Box } from '@chakra-ui/react';

const TiltCard3D = ({ children, maxTilt = 4, ...boxProps }) => {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState('rotateX(0deg) rotateY(0deg) translateZ(0)');

  const handleMouseMove = (e) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia?.('(pointer: coarse)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = (px * maxTilt * 2).toFixed(2);
    const rotX = (-py * maxTilt * 2).toFixed(2);
    setTransform(`rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-3px)`);
  };

  const handleMouseLeave = () => {
    setTransform('rotateX(0deg) rotateY(0deg) translateZ(0)');
  };

  return (
    <Box className="tilt-wrapper" h="100%">
      <Box
        ref={cardRef}
        className="tilt-surface"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ transform }}
        h="100%"
        {...boxProps}
      >
        {children}
      </Box>
    </Box>
  );
};

export default TiltCard3D;
