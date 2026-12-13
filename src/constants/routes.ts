/**
 * Central route registry. Never hardcode route strings in components.
 * Import from here so route changes propagate everywhere automatically.
 */
export const ROUTES = {
  HOME: "/",
  SERVICES: "/servicios",
  BOOKING: "/reservar",
  GALLERY: "/galería",
  ABOUT: "/nosotros",
  CONTACT: "/contacto",
  FAQ: "/preguntas-frecuentes",

  POLICIES: {
    ROOT: "/politicas",
    CANCELLATION: "/politicas/cancelacion",
    NO_SHOW: "/politicas/no-show",
    PAYMENTS: "/politicas/pagos",
    PRIVACY: "/politicas/privacidad",
    TERMS: "/politicas/terminos",
  },

  AUTH: {
    LOGIN: "/auth/iniciar-sesion",
    REGISTER: "/auth/registrarse",
    FORGOT_PASSWORD: "/auth/recuperar-contrasena",
    RESET_PASSWORD: "/auth/nueva-contrasena",
    VERIFY_EMAIL: "/auth/verificar-email",
    ERROR: "/auth/error",
  },

  ACCOUNT: {
    ROOT: "/cuenta",
    APPOINTMENTS: "/cuenta/citas",
    APPOINTMENT: (id: string) => `/cuenta/citas/${id}`,
    PROFILE: "/cuenta/perfil",
    PAYMENTS: "/cuenta/pagos",
    STATUS: "/cuenta/estado",
  },

  ADMIN: {
    ROOT: "/admin",
    SCHEDULE: "/admin/agenda",
    APPOINTMENTS: "/admin/citas",
    APPOINTMENT: (id: string) => `/admin/citas/${id}`,
    BLOCKS: "/admin/bloqueos",
    NEW_BLOCK: "/admin/bloqueos/nuevo",
    SERVICES: "/admin/servicios",
    NEW_SERVICE: "/admin/servicios/nuevo",
    SERVICE: (id: string) => `/admin/servicios/${id}`,
    CLIENTS: "/admin/clientes",
    CLIENT: (id: string) => `/admin/clientes/${id}`,
    PENALTIES: "/admin/penalizaciones",
    PAYMENTS: "/admin/pagos",
    GALLERY: "/admin/galeria",
    TESTIMONIALS: "/admin/testimonios",
    SETTINGS: "/admin/configuracion",
    SETTINGS_HOURS: "/admin/configuracion/horarios",
    SETTINGS_POLICIES: "/admin/configuracion/politicas",
  },

  API: {
    AUTH: "/api/auth",
    AVAILABILITY: "/api/disponibilidad",
    APPOINTMENTS: "/api/citas",
    APPOINTMENT: (id: string) => `/api/citas/${id}`,
    BLOCKS: "/api/bloqueos",
    BLOCK: (id: string) => `/api/bloqueos/${id}`,
    SERVICES: "/api/servicios",
    HEALTH: "/api/health",
  },
} as const;
