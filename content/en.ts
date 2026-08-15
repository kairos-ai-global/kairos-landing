import type { SiteContent } from './types'

export const en = {
  meta: {
    title: "Kairos Discovery, your operation's discovery in one conversation",
    description:
      'Kairos Discovery interviews your team in plain language, maps the real process and returns initiatives ready to approve.',
  },
  nav: { cta: 'Request access', skipToContent: 'Skip to content' },
  hero: {
    eyebrow: 'Kairos Discovery',
    titleLead: "Your operation's discovery, ",
    titleAccent: 'in one conversation',
    titleTail: '.',
    sub: 'Discovery interviews your team in plain language, maps the real process as they talk, and returns initiatives ready to approve.',
    ctaPrimary: 'Request access',
    ctaSecondary: 'See the product',
  },
  partners: {
    kicker: 'In partnership with',
    items: [{ name: 'Terasys', logo: '/terasys.png' }],
  },
  statement: {
    // The tail must start with a space and end in a real word: the scroll-fill
    // renders one span per word, so a tail of just "." would render detached.
    lead: 'Understanding an operation ',
    accent: 'should not take',
    tail: ' weeks.',
  },
  product: {
    kicker: 'The product',
    title: 'Discovery, from the inside',
    sub: 'Three screens of the product running.',
    steps: [
      {
        step: '01',
        title: 'Describe the problem',
        body: 'Someone on the team writes two sentences. Discovery asks for no document and no template: it starts with whatever exists and asks for the rest.',
        image: '/product/discovery-brief.png',
        width: 1440,
        height: 680,
        alt: 'Discovery asking for a short description of the problem, with the problem, areas and people steps across the top.',
      },
      {
        step: '02',
        title: 'The agent interviews and maps',
        body: 'It asks what is missing, of the person who would know, and assembles the real process on the canvas beside the conversation. What nobody knows is marked as missing.',
        image: '/product/discovery-agent.png',
        width: 1440,
        height: 900,
        alt: 'A conversation with the Kairos assistant, the process canvas on the right and the list of initiatives on the left.',
      },
      {
        step: '03',
        title: 'One operation, every account',
        body: 'Each organization with its own space, initiatives and progress. Discovery shows what is waiting on whom, without anyone having to ask.',
        image: '/product/discovery-hq.png',
        width: 1440,
        height: 700,
        alt: 'A control panel showing active clients, initiatives in progress, participation rate and the list of accounts needing attention.',
      },
    ],
  },
  how: {
    kicker: 'How it works',
    title: 'The anatomy of Discovery',
    diagramLabel: 'Kairos Discovery core',
    callouts: [
      {
        title: 'Conversation',
        body: 'The team talks the way it already talks. No forms to fill in, no template to learn.',
      },
      {
        title: 'Reasoning core',
        body: 'The agent decides what is missing, who to ask, and when it has understood enough.',
      },
      {
        title: 'Living process',
        body: 'What it understands becomes a diagram and a set of initiatives, shared across the team.',
      },
      {
        title: 'Multi-tenant cloud',
        body: 'Every organization isolated. Adding an account deploys no new infrastructure.',
      },
    ],
  },
  pillars: [
    {
      kicker: 'Real time',
      title: 'The process draws itself as they talk',
      body: 'There is no documentation phase at the end. Every answer updates the diagram, and whatever nobody could answer is marked as missing rather than quietly lost.',
      visualLabel: 'live',
    },
    {
      kicker: 'Architecture',
      title: 'One cloud, one space per account',
      body: 'Discovery is multi-tenant: every organization gets its own data, users and initiatives, isolated. Opening a new account deploys no new infrastructure.',
      visualLabel: 'tenant isolation',
    },
  ],
  contact: {
    kicker: 'Request access',
    title: 'Put Discovery to work in your operation.',
    sub: 'Tell us what you want to understand and we will get you access.',
    labels: { name: 'Name', email: 'Email', company: 'Company', message: 'Message' },
    optional: 'optional',
    submit: 'Request access',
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
  footer: { tagline: 'Software for understanding operations.' },
} satisfies SiteContent
