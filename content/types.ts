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
  /**
   * `items` stays in content, rather than moving to a data module, so that
   * emptying it remains a one-line edit. Whether a partner may be named
   * publicly is a commercial question, and dropping the band must never
   * require a code change.
   */
  partners: { kicker: string; items: Array<{ name: string; logo: string }> }
  statement: { lead: string; accent: string; tail: string }
  /**
   * The product tour. Each step pairs a real screenshot of Kairos Discovery
   * with a plain-language description of what that screen does.
   *
   * `image` points at a file in public/product. `alt` describes the screen
   * for anyone who cannot see it, so it carries the same information the
   * screenshot does rather than repeating the step title.
   */
  product: {
    kicker: string
    title: string
    sub: string
    steps: Array<{
      step: string
      title: string
      body: string
      image: string
      /** Intrinsic pixel size of `image`. Wrong values cause layout shift. */
      width: number
      height: number
      alt: string
    }>
  }
  how: {
    kicker: string
    title: string
    diagramLabel: string
    callouts: Array<{ title: string; body: string }>
  }
  pillars: Array<{ kicker: string; title: string; body: string; visualLabel: string }>
  contact: {
    kicker: string
    title: string
    sub: string
    labels: { name: string; email: string; company: string; message: string }
    optional: string
    submit: string
    sending: string
    success: string
    errors: { required: string; email: string; tooLong: string; failed: string; rateLimited: string }
  }
  footer: { tagline: string }
}
