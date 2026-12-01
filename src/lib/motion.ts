export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 380,
  damping: 28,
} as const;

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 260,
  damping: 26,
} as const;

export const REVEAL_VIEWPORT = {
  once: true,
  margin: '-60px',
} as const;
