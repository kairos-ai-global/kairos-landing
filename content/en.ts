import type { SiteContent } from './types'

export const en = {
  meta: {
    title: 'Kairos, applied AI systems',
    description:
      'Kairos designs, builds and operates applied AI: real-time telemetry, automatic reporting and private deployment.',
  },
  nav: { cta: "Let's talk", skipToContent: 'Skip to content' },
  hero: {
    eyebrow: 'Applied artificial intelligence',
    titleLead: 'AI systems that ',
    titleAccent: 'understand',
    titleTail: ' your operation.',
    sub: 'Kairos designs, builds and operates applied AI, from real-time telemetry to reports that write themselves.',
    ctaPrimary: "Let's talk",
    ctaSecondary: 'How it works',
  },
  partners: {
    kicker: 'In partnership with',
    items: [{ name: 'Terasys', logo: '/terasys.png' }],
  },
  statement: {
    lead: 'AI is only useful when it ',
    accent: 'understands the context',
    tail: ' of your operation.',
  },
  how: {
    kicker: 'How it works',
    title: 'The anatomy of a Kairos system',
    diagramLabel: 'Kairos system core',
    callouts: [
      {
        title: 'Real-time ingest',
        body: 'Your operational telemetry arrives continuously, not in a batch at the end of the day.',
      },
      {
        title: 'Reasoning core',
        body: 'Agents and models that work on your domain context, not on generic text.',
      },
      {
        title: 'Automatic reporting',
        body: 'Data becomes narrative, pitched to whoever is going to read it.',
      },
      {
        title: 'Private deployment',
        body: 'Runs in your cloud or on your servers. Your data never leaves where it belongs.',
      },
    ],
  },
  pillars: [
    {
      kicker: 'Real time',
      title: 'The real-time coaching loop',
      body: 'Measuring afterwards changes nothing. Kairos closes the loop while the work is happening: telemetry arrives, the system reads it, and a useful signal comes back while it can still make a difference.',
      visualLabel: 'live',
    },
    {
      kicker: 'Infrastructure',
      title: 'Your model, your infrastructure',
      body: 'Not every operation can send its data to a public API. We design for private inference from day one, in your cloud or on your own hardware, with no loss of quality.',
      visualLabel: 'your infrastructure',
    },
  ],
  contact: {
    kicker: "Let's talk",
    title: 'Tell us what you are building.',
    sub: 'We reply to everyone. If we are not the right answer, we will say so.',
    labels: { name: 'Name', email: 'Email', company: 'Company', message: 'Message' },
    optional: 'optional',
    submit: 'Send',
    sending: 'Sending',
    success: 'Thank you. We will be in touch shortly.',
    errors: {
      required: 'This field is required.',
      email: 'Enter a valid email address.',
      tooLong: 'This field is too long.',
      failed: 'Could not send. Please try again.',
      rateLimited: 'Too many attempts. Please wait a minute.',
    },
  },
  footer: { tagline: 'Applied artificial intelligence.' },
} satisfies SiteContent
