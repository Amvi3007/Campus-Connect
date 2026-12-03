import { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * TiltCard
 * Reusable 3D perspective card that tilts toward the pointer with a soft
 * moving shadow and warm gold glare.
 *
 * Tweakable values:
 * - maxTilt: maximum rotation angle in degrees (default: 7)
 * - scale: subtle hover lift scale (default: 1.015)
 * - glareOpacity: peak opacity of the radial highlight (default: 0.22)
 */
export default function TiltCard({
  children,
  className = '',
  maxTilt = 7,
  scale = 1.015,
  glareOpacity = 0.22,
}) {
  const cardRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  function handleMouseMove(e) {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    // Map [0..1] pointer position to [-maxTilt..+maxTilt]
    const rotateY = (x - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - y) * (maxTilt * 2);

    setTilt({
      rotateX,
      rotateY,
      glareX: x * 100,
      glareY: y * 100,
      active: true,
    });
  }

  function handleMouseLeave() {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  }

  const transformStyle =
    prefersReducedMotion || !tilt.active
      ? 'rotateX(0deg) rotateY(0deg) scale(1)'
      : `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) scale(${scale})`;

  // Dynamic shadow shifts opposite to the tilt angle for realistic depth
  const shadowStyle =
    prefersReducedMotion || !tilt.active
      ? undefined
      : `${(-tilt.rotateY * 1.4).toFixed(1)}px ${(tilt.rotateX * 1.4 + 14).toFixed(
          1
        )}px 34px rgba(20, 33, 61, 0.14)`;

  return (
    <div
      ref={cardRef}
      className={`tilt-card-outer ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className='tilt-card-inner'
        style={{
          transform: transformStyle,
          boxShadow: shadowStyle,
        }}
      >
        {/* Soft warm-gold glare following the cursor */}
        {!prefersReducedMotion && (
          <div
            className='tilt-card-glare'
            aria-hidden='true'
            style={{
              background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(227, 201, 131, ${glareOpacity}), transparent 65%)`,
            }}
          />
        )}
        {children}
      </div>
    </div>
  );
}
