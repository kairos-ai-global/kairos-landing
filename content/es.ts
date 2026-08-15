import type { SiteContent } from './types'

export const es = {
  meta: {
    title: 'Kairos, sistemas de IA aplicada',
    description:
      'Kairos diseña, construye y opera inteligencia artificial aplicada: telemetría en tiempo real, reportes automáticos y despliegue privado.',
  },
  nav: { cta: 'Hablemos', skipToContent: 'Ir al contenido' },
  hero: {
    eyebrow: 'Inteligencia artificial aplicada',
    titleLead: 'Sistemas de IA que ',
    titleAccent: 'entienden',
    titleTail: ' tu operación.',
    sub: 'Kairos diseña, construye y opera inteligencia artificial aplicada: desde telemetría en tiempo real hasta reportes que se escriben solos.',
    ctaPrimary: 'Hablemos',
    ctaSecondary: 'Cómo funciona',
  },
  partners: {
    kicker: 'En alianza con',
    items: [{ name: 'Terasys', logo: '/terasys.png' }],
  },
  statement: {
    lead: 'La IA sirve cuando ',
    accent: 'entiende el contexto',
    tail: ' de tu operación.',
  },
  how: {
    kicker: 'Cómo funciona',
    title: 'La anatomía de un sistema Kairos',
    diagramLabel: 'Núcleo del sistema Kairos',
    callouts: [
      {
        title: 'Ingesta en tiempo real',
        body: 'La telemetría de tu operación entra de forma continua, no por lotes al final del día.',
      },
      {
        title: 'Núcleo de razonamiento',
        body: 'Agentes y modelos que trabajan sobre el contexto de tu dominio, no sobre texto genérico.',
      },
      {
        title: 'Reportes automáticos',
        body: 'Los datos se vuelven narrativa, ajustada a quien la va a leer.',
      },
      {
        title: 'Despliegue privado',
        body: 'Corre en tu nube o en tus servidores. Tus datos no salen de donde deben estar.',
      },
    ],
  },
  pillars: [
    {
      kicker: 'Tiempo real',
      title: 'El circuito de coaching en tiempo real',
      body: 'Medir después no cambia nada. Kairos cierra el circuito mientras la operación ocurre: la telemetría entra, el sistema la interpreta y devuelve una señal útil en el momento en que todavía sirve.',
      visualLabel: 'en vivo',
    },
    {
      kicker: 'Infraestructura',
      title: 'Tu modelo, tu infraestructura',
      body: 'No toda operación puede mandar sus datos a una API pública. Diseñamos para inferencia privada desde el primer día, en tu nube o en tu propio hardware, con la misma calidad de resultado.',
      visualLabel: 'tu infraestructura',
    },
  ],
  contact: {
    kicker: 'Hablemos',
    title: 'Cuéntanos qué estás construyendo.',
    sub: 'Respondemos a todo el mundo. Si no somos la respuesta correcta, te lo decimos.',
    labels: { name: 'Nombre', email: 'Correo', company: 'Empresa', message: 'Mensaje' },
    optional: 'opcional',
    submit: 'Enviar',
    sending: 'Enviando',
    success: 'Gracias. Te escribimos pronto.',
    errors: {
      required: 'Este campo es obligatorio.',
      email: 'Escribe un correo válido.',
      tooLong: 'Este campo es demasiado largo.',
      failed: 'No se pudo enviar. Intenta de nuevo.',
      rateLimited: 'Demasiados intentos. Espera un minuto.',
    },
  },
  footer: { tagline: 'Inteligencia artificial aplicada.' },
} satisfies SiteContent
