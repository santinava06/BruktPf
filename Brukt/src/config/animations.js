// Spring presets (iOS-like feel)
export const SPRING = {
  gentle: { type: 'spring', stiffness: 300, damping: 30 },
  snappy: { type: 'spring', stiffness: 500, damping: 35 },
  bouncy: { type: 'spring', stiffness: 400, damping: 15 },
  stiff: { type: 'spring', stiffness: 600, damping: 40 },
};

// Easing curves (for non-spring transitions)
export const EASE = {
  smooth: [0.4, 0, 0.2, 1],
  snappy: [0.2, 0, 0, 1],
  elastic: [0.68, -0.55, 0.27, 1.55],
};

// Stagger delays (seconds between each child)
export const STAGGER = {
  fast: 0.05,
  normal: 0.08,
  slow: 0.12,
};

// Default viewport config for whileInView
export const VIEWPORT = { once: true, margin: '-60px' };

// Shared page transition variants
export const pageVariants = {
  initial: { opacity: 0, y: 24, scale: 0.98, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -8, scale: 0.99, filter: 'blur(4px)' },
};

export const pageTransition = {
  type: 'spring',
  stiffness: 350,
  damping: 30,
  mass: 0.8,
};

// Reusable stagger container/child variants
export function staggerContainer(staggerAmount = STAGGER.normal) {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: staggerAmount },
    },
  };
}

export const fadeUpChild = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SPRING.gentle,
  },
};

export const scaleInChild = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: SPRING.gentle,
  },
};
