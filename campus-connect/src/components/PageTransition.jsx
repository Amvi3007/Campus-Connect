import { motion, useReducedMotion } from 'framer-motion';

/**
 * PageTransition
 * Wraps each route in a subtle fade + vertical slide.
 * Tweak `DURATION` or `OFFSET_Y` to adjust transition speed and distance.
 */
const DURATION = 0.28; // seconds
const OFFSET_Y = 10; // pixels

export default function PageTransition({ children }) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: OFFSET_Y }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -OFFSET_Y }}
      transition={{ duration: DURATION, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
