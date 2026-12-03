import { motion, useReducedMotion } from 'framer-motion';

/**
 * ProbabilityGauge
 * Animated SVG progress ring for the Placement Predictor result.
 *
 * Tweakable values:
 * - SIZE / STROKE: dimensions of the SVG ring
 * - ANIMATION_DURATION: ring fill duration in seconds (default: 0.9)
 */
const SIZE = 190;
const STROKE = 12;
const ANIMATION_DURATION = 0.9;

export default function ProbabilityGauge({ percent, label }) {
  const prefersReducedMotion = useReducedMotion();
  const radius = (SIZE - STROKE) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const targetOffset = circumference - (clamped / 100) * circumference;

  // Use gold for higher probability, navy for moderate/lower
  const strokeColor = clamped >= 60 ? 'var(--gold)' : 'var(--navy)';

  return (
    <div className='gauge-wrap' role='img' aria-label={`${clamped}% chance: ${label}`}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {/* Background track */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={radius}
          fill='none'
          stroke='var(--bg-subtle)'
          strokeWidth={STROKE}
        />
        {/* Animated progress arc */}
        <motion.circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={radius}
          fill='none'
          stroke={strokeColor}
          strokeWidth={STROKE}
          strokeLinecap='round'
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: prefersReducedMotion ? targetOffset : circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={{
            duration: prefersReducedMotion ? 0 : ANIMATION_DURATION,
            ease: [0.22, 1, 0.36, 1],
          }}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </svg>
      <div className='gauge-center'>
        <span className='gauge-percent'>{clamped}%</span>
        <span className='gauge-caption'>{label}</span>
      </div>
    </div>
  );
}
