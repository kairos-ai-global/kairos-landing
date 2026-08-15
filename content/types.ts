export interface SiteContent {
  meta: { title: string; description: string }
  nav: { cta: string; skipToContent: string }
  hero: {
    eyebrow: string
    titleLead: string
    titleAccent: string
    titleTail: string
    sub: string
    ctaPrimary: string
    ctaSecondary: string
  }
  partners: { kicker: string; names: string[] }
  statement: { lead: string; accent: string; tail: string }
  how: {
    kicker: string
    title: string
    diagramLabel: string
    callouts: Array<{ title: string; body: string }>
  }
  pillars: Array<{ kicker: string; title: string; body: string }>
  visuals: { boundaryLabel: string; liveLabel: string }
  contact: {
    kicker: string
    title: string
    sub: string
    labels: { name: string; email: string; company: string; message: string }
    optional: string
    submit: string
    sending: string
    success: string
    errors: { required: string; email: string; failed: string; rateLimited: string }
  }
  footer: { tagline: string }
}
