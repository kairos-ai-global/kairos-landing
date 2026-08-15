import type { SiteContent } from './types'

export const es = {
  meta: {
    title: 'Kairos Discovery, el discovery de tu operación en una conversación',
    description:
      'Kairos Discovery entrevista a tu equipo en lenguaje natural, dibuja el proceso real y devuelve iniciativas listas para aprobar.',
  },
  nav: { cta: 'Solicita acceso', skipToContent: 'Ir al contenido' },
  hero: {
    eyebrow: 'Kairos Discovery',
    titleLead: 'El discovery de tu operación, ',
    titleAccent: 'en una conversación',
    titleTail: '.',
    sub: 'Discovery entrevista a tu equipo en lenguaje natural, dibuja el proceso real mientras hablan y devuelve iniciativas listas para aprobar.',
    ctaPrimary: 'Solicita acceso',
    ctaSecondary: 'Ver el producto',
  },
  partners: {
    kicker: 'En alianza con',
    items: [{ name: 'Terasys', logo: '/terasys.png' }],
  },
  statement: {
    // The tail must start with a space and end in a real word: the scroll-fill
    // renders one span per word, so a tail of just "." would render detached.
    lead: 'Entender una operación ',
    accent: 'no debería tomar',
    tail: ' semanas.',
  },
  product: {
    kicker: 'El producto',
    title: 'Discovery, por dentro',
    sub: 'Tres pantallas del producto funcionando.',
    steps: [
      {
        step: '01',
        title: 'Cuenta el problema',
        body: 'Alguien del equipo escribe dos frases. Discovery no pide un documento ni una plantilla: arranca con lo que hay y pregunta el resto.',
        image: '/product/discovery-brief.png',
        width: 1440,
        height: 680,
        alt: 'Pantalla de Discovery pidiendo una descripción breve del problema, con los pasos problema, áreas y personas en la parte superior.',
      },
      {
        step: '02',
        title: 'El agente entrevista y dibuja',
        body: 'Pregunta lo que falta, a quien corresponde, y va armando el proceso real en el lienzo de al lado. Lo que nadie sabe queda marcado como falta.',
        image: '/product/discovery-agent.png',
        width: 1440,
        height: 900,
        alt: 'Conversación con el asistente de Kairos, con el lienzo del proceso a la derecha y la lista de iniciativas a la izquierda.',
      },
      {
        step: '03',
        title: 'Una operación, todas las cuentas',
        body: 'Cada organización con su espacio, sus iniciativas y su avance. Discovery muestra qué está esperando a quién, sin que nadie tenga que preguntar.',
        image: '/product/discovery-hq.png',
        width: 1440,
        height: 700,
        alt: 'Panel de control con clientes activos, iniciativas en curso, porcentaje de participación y la lista de cuentas que necesitan atención.',
      },
    ],
  },
  how: {
    kicker: 'Cómo funciona',
    title: 'La anatomía de Discovery',
    diagramLabel: 'Núcleo de Kairos Discovery',
    callouts: [
      {
        title: 'Conversación',
        body: 'El equipo habla como habla. No hay formularios que llenar ni plantillas que aprender.',
      },
      {
        title: 'Núcleo de razonamiento',
        body: 'El agente decide qué falta, a quién preguntarle y cuándo ya entendió lo suficiente.',
      },
      {
        title: 'Proceso vivo',
        body: 'Lo entendido se vuelve diagrama e iniciativas, compartidas por todo el equipo.',
      },
      {
        title: 'Multi-tenant en la nube',
        body: 'Cada organización aislada. Sumar una cuenta no despliega infraestructura nueva.',
      },
    ],
  },
  pillars: [
    {
      kicker: 'Tiempo real',
      title: 'El proceso se dibuja mientras hablan',
      body: 'No hay una fase de documentación al final. Cada respuesta actualiza el diagrama, y lo que nadie supo responder queda marcado como falta en lugar de perderse.',
      visualLabel: 'en vivo',
    },
    {
      kicker: 'Arquitectura',
      title: 'Una nube, un espacio por cliente',
      body: 'Discovery es multi-tenant: cada organización tiene sus datos, sus usuarios y sus iniciativas aislados. Abrir una cuenta nueva no despliega infraestructura nueva.',
      visualLabel: 'aislamiento por cliente',
    },
  ],
  contact: {
    kicker: 'Solicita acceso',
    title: 'Pon a Discovery en tu operación.',
    sub: 'Cuéntanos qué quieres entender y te damos acceso.',
    labels: { name: 'Nombre', email: 'Correo', company: 'Empresa', message: 'Mensaje' },
    optional: 'opcional',
    submit: 'Solicitar acceso',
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
  footer: { tagline: 'Software para entender operaciones.' },
} satisfies SiteContent
