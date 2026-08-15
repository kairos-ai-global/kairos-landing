import type { SiteContent } from './types'

export const en = {
  meta: {
    title: 'Kairos, from problem to deployed solution in one day',
    description:
      'Kairos automates discovery, assembles the solution and deploys it to your cloud, ours, or your own servers. Same day.',
  },
  nav: { cta: 'Get started', skipToContent: 'Skip to content' },
  hero: {
    eyebrow: 'From conversation to deployment',
    titleLead: 'From a problem to working software, ',
    titleAccent: 'in one day',
    titleTail: '.',
    sub: 'Kairos automates discovery, assembles the solution and deploys it to your cloud, ours, or your own servers. Same day.',
    ctaPrimary: 'Get started',
    ctaSecondary: 'See how it works',
  },
  partners: {
    kicker: 'In partnership with',
    items: [{ name: 'Terasys', logo: '/terasys.png' }],
  },
  statement: {
    // The tail must start with a space and end in a real word: the scroll-fill
    // renders one span per word, so a tail of just "." would render detached.
    lead: 'From the first conversation to working software: ',
    accent: 'one day',
    tail: ' and not one quarter.',
  },
  product: {
    kicker: 'Step one',
    title: 'Discovery, automated',
    sub: 'Before building anything you have to understand. This is what happens in the first hours of the day, without a single workshop.',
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
    kicker: 'The whole day',
    title: 'From conversation to deployment',
    diagramLabel: 'The Kairos path, from conversation to deployment',
    callouts: [
      {
        title: 'Automated discovery',
        body: 'The agent interviews the team and assembles the real process. Hours, not weeks of workshops.',
      },
      {
        title: 'The solution designs itself',
        body: 'What it understood becomes scope and initiatives, ready to approve.',
      },
      {
        title: 'Built from proven blocks',
        body: 'Nothing starts from zero. The solution is assembled from pieces already running in production.',
      },
      {
        title: 'Deployed where you choose',
        body: 'Your cloud, ours, or your own servers. The same day.',
      },
    ],
  },
  pillars: [
    {
      kicker: 'Speed',
      title: 'The same day, not next quarter',
      body: 'What is normally weeks of requirements gathering and months of development is a day here. Not because anyone works faster, but because almost none of it is done by hand.',
      visualLabel: 'live',
    },
    {
      kicker: 'Deployment',
      title: 'Your cloud, ours, or your own servers',
      body: 'The solution is deployed wherever it has to live: in your cloud provider, hosted by us, or inside your own infrastructure. Your data never moves from where it belongs.',
      visualLabel: 'your infrastructure',
    },
  ],
  contact: {
    kicker: "Let's start",
    title: 'What do you want to solve?',
    sub: 'Tell us the problem in two sentences. Discovery can start today.',
    labels: { name: 'Name', email: 'Email', company: 'Company', message: 'Message' },
    optional: 'optional',
    submit: 'Get started',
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
  footer: { tagline: 'From problem to solution, in one day.' },
} satisfies SiteContent
