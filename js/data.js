export const siteData = {
  verificationDate: "septiembre de 2026",
  treaSavings: 4.5,
  bankAccounts: [
    { label: "Cuenta digital de alto rendimiento", value: 4.5 },
    { label: "Cuenta tradicional sin mantenimiento", value: 0.0 },
    { label: "Cuenta con mantenimiento", value: -9.6 },
  ],
  trii: {
    feePerOperation: 12.5,
    feeAboveTwoThousand: 0.6,
    warning: "Ojo con las comisiones: Trii cobra S/ 12.50 por operación hasta S/ 2,000 (0.60% por encima), más costos de terceros. En montos pequeños eso pesa: comprar S/ 200 te costaría más del 6%. Mejor acumula y compra menos veces."
  },
  spiva: [
    {
      value: 75.6,
      description: "fondos activos de renta variable en México no le ganaron a su índice de referencia en 10 años.",
    },
    {
      value: 91.4,
      description: "de los fondos de bonos públicos de Brasil rindieron menos que su índice en 10 años.",
    },
  ],
  dividendDefaults: {
    initial: 1000,
    monthly: 100,
    yield: 7,
    growth: 0,
    years: 10,
    reinvest: true,
  },
  savingsDefaults: {
    amount: 3000,
    trea: 4.5,
    months: 12,
  },
  news: [
    {
      category: "Ahorro",
      title: "Título de la noticia",
      date: "12 sep 2026",
      excerpt: "Resumen breve de la noticia para ilustrar la sección de contenidos del sitio.",
    },
    {
      category: "Inversión",
      title: "Título de la noticia",
      date: "10 sep 2026",
      excerpt: "Resumen breve de la noticia para ilustrar la sección de contenidos del sitio.",
    },
    {
      category: "Educación",
      title: "Título de la noticia",
      date: "08 sep 2026",
      excerpt: "Resumen breve de la noticia para ilustrar la sección de contenidos del sitio.",
    },
  ],
  influencers: [
    { name: "Nombre del influencer", platform: "Instagram", topic: "Presupuesto personal", initials: "NI" },
    { name: "Nombre del influencer", platform: "TikTok", topic: "Ahorro e inversión", initials: "NI" },
    { name: "Nombre del influencer", platform: "YouTube", topic: "Educación financiera", initials: "NI" },
    { name: "Nombre del influencer", platform: "X", topic: "Análisis de mercados", initials: "NI" },
    { name: "Nombre del influencer", platform: "LinkedIn", topic: "Carrera financiera", initials: "NI" },
    { name: "Nombre del influencer", platform: "Instagram", topic: "Metas y hábitos", initials: "NI" },
  ],
  checklist: [
    "comisión de administración anual",
    "plazo mínimo de permanencia",
    "nivel de riesgo vs tu perfil",
    "rendimiento a 3 y 5 años",
    "comparación con su índice",
    "leer el Prospecto Simplificado",
  ],
};

export const currencyFormatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
