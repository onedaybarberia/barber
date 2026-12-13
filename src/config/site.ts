export const siteConfig = {
  name: "ONE DAY Barbería",
  tagline: "Precisión que se nota. Presencia que permanece.",
  description:
    "Barbería premium en Chihuahua para hombres que entienden que el estilo también habla por ellos.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  locale: "es_MX",
  timezone: "America/Monterrey",
  currency: "MXN",
  foundedYear: 2017,

  contact: {
    phone: "614 443 4347",
    phoneHref: "tel:+526144434347",
    email: "",
    whatsapp: "",
    hoursSummary: "Lunes a sábado · 11:00 a 20:00",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Av.+H.+Colegio+Militar+9103,+Col.+2+de+Junio,+31134+Chihuahua,+Chihuahua,+Mexico",
    address: {
      line1: "Av. H. Colegio Militar #9103",
      line2: "Col. 2 de Junio",
      city: "Chihuahua",
      state: "Chihuahua",
      zip: "31134",
      country: "MX",
      formatted:
        "Av. H. Colegio Militar #9103, Col. 2 de Junio, 31134 Chihuahua, Chih., México",
    },
  },

  hours: [
    { label: "Lunes a sábado", value: "11:00 - 20:00" },
    { label: "Domingo", value: "Cerrado" },
  ],

  social: {
    instagram: "",
    facebook: "",
  },

  seo: {
    defaultTitle: "ONE DAY Barbería | Barbería premium en Chihuahua",
    defaultDescription:
      "Cortes, barba y rituales de imagen con técnica, detalle y una experiencia pensada para elevar tu presencia.",
    ogImage: "/images/hero-barber.svg",
  },
} as const;

export type SiteConfig = typeof siteConfig;
