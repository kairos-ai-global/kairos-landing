import type { SiteContent } from './types'

export const es = {
  meta: {
    title: 'Kairos, del problema a la solución desplegada en un día',
    description:
      'Kairos automatiza el descubrimiento, arma la solución y la despliega en tu nube, en la nuestra o en tus servidores. El mismo día.',
  },
  nav: { cta: 'Empezar', skipToContent: 'Ir al contenido' },
  hero: {
    eyebrow: 'De la conversación al despliegue',
    titleLead: 'De un problema a una solución funcionando, ',
    titleAccent: 'en un día',
    titleTail: '.',
    sub: 'Kairos automatiza el descubrimiento, arma la solución y la despliega en tu nube, en la nuestra o en tus servidores. El mismo día.',
    ctaPrimary: 'Empezar',
    ctaSecondary: 'Ver cómo funciona',
  },
  partners: {
    kicker: 'En alianza con',
    items: [{ name: 'Terasys', logo: '/terasys.png' }],
  },
  statement: {
    // The tail must start with a space and end in a real word: the scroll-fill
    // renders one span per word, so a tail of just "." would render detached.
    lead: 'De la primera conversación al software funcionando: ',
    accent: 'un día',
    tail: ' y no un trimestre.',
  },
  product: {
    kicker: 'Paso uno',
    title: 'El descubrimiento, automatizado',
    sub: 'Antes de construir hay que entender. Esto es lo que pasa en las primeras horas del día, sin un solo taller.',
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
    kicker: 'El día completo',
    title: 'De la conversación al despliegue',
    diagramLabel: 'El recorrido de Kairos, de la conversación al despliegue',
    callouts: [
      {
        title: 'Descubrimiento automatizado',
        body: 'El agente entrevista al equipo y arma el proceso real. Horas, no semanas de talleres.',
      },
      {
        title: 'La solución se diseña sola',
        body: 'De lo entendido salen el alcance y las iniciativas, listos para aprobar.',
      },
      {
        title: 'Construcción sobre bloques',
        body: 'Nada empieza de cero. La solución se arma con piezas que ya corren en producción.',
      },
      {
        title: 'Despliegue donde tú decidas',
        body: 'En tu nube, en la nuestra o en tus servidores. El mismo día.',
      },
    ],
  },
  pillars: [
    {
      kicker: 'Velocidad',
      title: 'El mismo día, no el próximo trimestre',
      body: 'Lo que normalmente son semanas de levantamiento y meses de desarrollo aquí es un día. No porque se trabaje más rápido, sino porque casi nada se hace a mano.',
      visualLabel: 'en vivo',
    },
    {
      kicker: 'Despliegue',
      title: 'Tu nube, la nuestra, o tus servidores',
      body: 'La solución se despliega donde tenga que vivir: en tu proveedor de nube, alojada por nosotros o dentro de tu propia infraestructura. Tus datos no se mueven de donde deben estar.',
      visualLabel: 'tu infraestructura',
    },
  ],
  contact: {
    kicker: 'Empecemos',
    title: '¿Qué quieres resolver?',
    sub: 'Cuéntanos el problema en dos frases. El descubrimiento puede arrancar hoy mismo.',
    labels: { name: 'Nombre', email: 'Correo', company: 'Empresa', message: 'Mensaje' },
    optional: 'opcional',
    submit: 'Empezar',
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
  footer: { tagline: 'Del problema a la solución, en un día.' },
} satisfies SiteContent
