export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 460,
  damping: 38,
  mass: 0.85,
} as const;

export const SPRING_GENTLE = {
  type: 'tween',
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1],
} as const;
