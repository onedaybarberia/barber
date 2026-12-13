export const ANIMATION = {
  DURATION_FAST: 0.15,
  DURATION_BASE: 0.25,
  DURATION_SLOW: 0.4,
  EASE: [0.4, 0, 0.2, 1] as const,

  ENTRANCE: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] as const },
  },

  MODAL: {
    initial: { opacity: 0, y: 16, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 8, scale: 0.99 },
    transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] as const },
  },

  FADE: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 },
  },

  STAGGER_CONTAINER: {
    animate: { transition: { staggerChildren: 0.06 } },
  },
} as const;

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  "2XL": 1536,
} as const;

export const BOOKING_STEPS = [
  "servicio",
  "fecha",
  "datos",
  "pago",
  "confirmar",
] as const;

export type BookingStep = (typeof BOOKING_STEPS)[number];
