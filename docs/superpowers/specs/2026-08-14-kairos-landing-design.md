# Kairos Landing Page, Design

**Date:** 2026-08-14
**Repo:** `kairos-ai-global/kairos-landing`
**Status:** approved, ready for implementation planning

## Context

`kairos-landing` is an empty repo holding a README and a Next.js flavored
`.gitignore`. This spec covers scaffolding it into the public marketing site for
Kairos, deployed to Render.

The site positions **Kairos the AI company**, not a single product. Simulator
work appears as evidence of capability rather than as the thing being sold.

Visual language comes from the existing Kairos design system at
`kairos-core/skills/create-deck/references/design-system.md`. This repo becomes
the canonical living implementation of that system. Deviations are enumerated at
the end of this document and are deliberate.

### Goals

1. A single scrolling landing page, bilingual Spanish and English, that explains
   what Kairos builds and invites a conversation.
2. Visually indistinguishable in character from a Kairos deck or proposal.
3. A working contact form whose delivery mechanism can be swapped in later
   without touching the UI.
4. Deployable to Render from a committed blueprint, no console clicking.

### Non-goals

- Blog, case study pages, or any second route. Single page per locale.
- CMS. Copy lives in typed TypeScript files.
- Analytics, cookie banner, chat widget. None requested, none added.
- Dark mode. The design system is a light canvas system.

## Stack

Next.js 15 App Router, TypeScript, React 19, plain CSS with CSS Modules.

No UI library, no animation library, no i18n library. The design system is
already expressed as CSS custom properties and component classes, so copying it
verbatim loses nothing in translation and keeps the diff against
`design-system.md` legible. A utility framework would re-express CSS we already
have and make drift invisible.

## File layout

```
middleware.ts               root-path locale negotiation, redirect
app/
  globals.css               Kairos tokens and primitives
  [locale]/
    layout.tsx              ROOT layout: renders <html lang={locale}>, fonts, metadata
    page.tsx                composes sections, no logic
    not-found.tsx           in-locale 404, styled, correctly langed
  api/contact/route.ts      POST handler
components/
  Nav.tsx
  LocaleToggle.tsx
  Footer.tsx
  sections/
    Hero.tsx
    Partners.tsx
    Statement.tsx
    HowItWorks.tsx
    Pillars.tsx
    Contact.tsx
  motion/
    Reveal.tsx
    useScrollProgress.ts
    scrollStore.ts
content/
  types.ts                  SiteContent interface
  es.ts
  en.ts
lib/
  locales.ts                locale list, default, negotiation helper
public/
  kairos-isotipo-celestial.png
  kairos-isotipo-white.png
docs/superpowers/specs/
render.yaml
.node-version
next.config.ts
```

One section per file. Each section component takes its slice of content as a
prop and renders it. A section that outgrows a single screenful of JSX is doing
too much and gets split.

## Content model

`content/types.ts` declares one interface covering every string on the page.
Both dictionaries satisfy it:

```ts
export const es = { ... } satisfies SiteContent
export const en = { ... } satisfies SiteContent
```

Shape:

```ts
export interface SiteContent {
  meta:      { title: string; description: string }
  nav:       { cta: string }
  hero:      { eyebrow: string; titleLead: string; titleAccent: string
               titleTail: string; sub: string
               ctaPrimary: string; ctaSecondary: string }
  partners:  { kicker: string; names: string[] }
  statement: { lead: string; accent: string; tail: string }
  how:       { kicker: string; title: string
               callouts: Array<{ title: string; body: string }> }
  pillars:   Array<{ kicker: string; title: string; body: string }>
  contact:   { kicker: string; title: string; sub: string
               labels: { name: string; email: string
                         company: string; message: string }
               submit: string; sending: string; success: string
               errors: { required: string; email: string; failed: string } }
  footer:    { tagline: string }
}
```

**No copy is hardcoded in JSX.** The payoff: adding a capability to `es.ts` and
forgetting `en.ts` fails `tsc` rather than shipping a half-translated page. That
single constraint is most of what keeps a bilingual site honest, and it costs
one interface. It also lets copy be edited in two files without reading React.

The `hero.title*` split exists so exactly one word can carry the accent color
without embedding markup in a content string.

## Routing and locale

- Locales: `es` (default) and `en`. Routes `/es` and `/en`, both prerendered via
  `generateStaticParams`.
- `middleware.ts` handles the root path: it reads `Accept-Language` and
  redirects. Colombian visitors land on Spanish, everyone else on English, both
  one click apart. Its matcher is the exact path `/`, so it never intercepts
  `/api/*`, `/_next/*`, or static files.
- `app/[locale]/layout.tsx` is the **root layout** and renders
  `<html lang={locale}>` itself.
- An unknown `[locale]` segment is rejected at the routing layer by
  `dynamicParams = false`, not by `notFound()` inside the layout.

**Revised 2026-08-14, superseding an earlier version of this section.** The
first draft put negotiation in `app/page.tsx`, which forces a root layout that
hardcodes `lang`. That shipped `/en` with `lang="es"` in the server-rendered
HTML, corrected only once JavaScript ran. Crawlers on a non-JS pass, screen
readers, and browser translate prompts all read the raw attribute, and it
contradicted the `hreflang` alternates emitted on the same page: a page cannot
credibly claim to be the English alternate while declaring itself Spanish.

`dynamicParams = false` rather than a `notFound()` guard is the second half of
the same lesson. When `notFound()` throws from the component that owns `<html>`,
React never reaches the real shell and Next substitutes a bare one, so the 404
loses its `lang`, its stylesheet, and its fonts. Rejecting at the routing layer
means an unknown locale never enters the layout. The `isLocale` guard stays as
defence in depth.

The residual: a genuinely unmatched top-level path still gets Next's bare shell,
because the only root layout requires a locale param. That is documented Next
behaviour for a `[locale]`-rooted app. The fix would be the experimental
`global-not-found.tsx`, which is not worth an experimental flag for a path no
real visitor reaches.
- `LocaleToggle` swaps the first path segment in place, preserving scroll
  position rather than bouncing to the top.
- `<html lang>` is set per locale. Each page emits `hreflang` alternates for
  both locales plus `x-default`, which is real SEO value for a `.co` domain
  competing in two languages.

## Design tokens

Every token from `design-system.md` carries over unchanged except the accent,
which splits by role:

```css
--brand:#469DD8;                      /* mark, glow, dots. never carries text */
--accent:#0F6BA8;                     /* CTA fill, links, kickers */
--accent-deep:#0A5183;                /* hover */
--accent-tint:rgba(70,157,216,.10);   /* glow and tint, from the brand hue */
--accent-ink:#ffffff;
```

**Rationale.** Brand blue `#469DD8` fails WCAG AA wherever it carries text.
White text on it measures ~2.97:1, against a 4.5:1 requirement for body text and
3:1 for large text and UI components. `#0F6BA8` measures ~5.28:1 on white and
reads as the same blue. The design system's `#2D5BFF` placeholder, which it
explicitly marks for replacement with the real brand color, is dropped.

Anywhere the brand blue appears as pure decoration, a glow, a status dot, the
isotipo, it stays `--brand` at full saturation.

## Typography

Geist for display, Geist Mono for kickers and labels, system SF Pro stack for
body, exactly as the design system specifies.

Loaded via `next/font/google` rather than the template's `<link>` tag. Next
downloads the font at build time and self-hosts it, removing a render-blocking
round trip to Google and a third-party dependency from the critical path. Same
typeface, better delivery.

## Page composition

| # | Section | Purpose |
|---|---|---|
| 1 | Nav | Frosted on scroll, isotipo and wordmark, locale toggle, mini CTA |
| 2 | Hero | Headline with one accent word, one-sentence promise, brand glow, primary CTA to the form plus a secondary anchor to the pinned scene |
| 3 | Partners | Restrained proof band |
| 4 | Statement | Scroll-fill, one sentence lighting word by word |
| 5 | How it works | Pinned scene, system anatomy, four sequential callouts |
| 6 | Pillars | Two alternating rows with animated mock visuals |
| 7 | Contact | The form |
| 8 | Footer | Brand, aikairos.co, locale links |

### Avoiding repetition across 5 and 6

All four capabilities are featured, but not twice. The pinned scene presents
them as **parts of one system that assemble as the viewer scrolls**:

1. Real-time ingest
2. Reasoning core
3. Automatic reporting
4. Private deployment

The two pillar rows then go deep on the two most differentiated:

1. The real-time coaching loop, with an animated telemetry visual
2. Private and on-premise inference, on a dark card showing the trust boundary

A card grid listing the same four alongside the scene would say everything twice
and drain both.

### Partners band

No logo files exist for Terasys or any other partner, and reconstructing a
partner's mark from memory would mean inventing brand assets. Names are set in
Geist Mono at `--ink-3`, which reads as deliberate restraint and matches the
house style. Real SVGs drop in later without a layout change.

**Blocking before deploy:** confirm which partner names are cleared for public
use. See Open items.

### Draft copy

Subject to review. Written to the design system rule that Kairos copy never uses
em dashes.

| Slot | Spanish | English |
|---|---|---|
| Hero title | Sistemas de IA que **entienden** tu operación. | AI systems that **understand** your operation. |
| Hero sub | Kairos diseña, construye y opera inteligencia artificial aplicada: desde telemetría en tiempo real hasta reportes que se escriben solos. | Kairos designs, builds and operates applied AI, from real-time telemetry to reports that write themselves. |
| Statement | La IA sirve cuando **entiende el contexto** de tu operación. | AI is only useful when it **understands the context** of your operation. |

Bold marks the accent-colored words.

## Motion

Two primitives, no library.

- **`<Reveal>`**, a wrapper running one-shot fade and rise on
  IntersectionObserver, matching the design system's `.reveal` class and its two
  signature easing curves.
- **`useScrollProgress(ref)`**, returning 0 to 1 for a section's travel through
  the viewport, driving the scroll-fill statement and the pinned showcase.

Both subscribe to **one** shared, rAF-throttled scroll listener in
`scrollStore.ts`, rather than attaching a listener per scene. This mirrors the
single `frame()` function in the template.

`prefers-reduced-motion` is honored twice: the CSS kill-switch from the design
system, and a JS guard so scrubbed transforms are never applied. Pinned scenes
un-pin below 900px exactly as the template specifies.

## Contact form

Client component, `POST /api/contact`, JSON.

**Request:** `{ name, email, company?, message, website? }`

`website` is a honeypot, visually hidden and never shown to a real user.

**Responses:**

| Case | Status | Body |
|---|---|---|
| Valid | 200 | `{ ok: true }` |
| Validation failure | 400 | `{ ok: false, errors: Record<field, ErrorCode> }` |
| Honeypot filled | 200 | `{ ok: true }`, nothing logged, nothing sent |
| Rate limited | 429 | `{ ok: false, error: "rate_limited" }` |

Validation with zod. The honeypot returns 200 so a bot cannot distinguish
rejection from success.

**The route returns error codes, never prose.** `ErrorCode` is
`'required' | 'email'`, and the client maps codes to localized strings through
`content.contact.errors`. A server returning "Invalid email address" would leak
untranslated English into the Spanish page, which is exactly the failure the
typed content model exists to prevent.

Rate limiting is an in-memory `Map` keyed by IP, a small fixed window. **This
resets on every deploy and does not survive multiple instances.** It is a speed
bump against casual scraping, not a security control, and is documented as such
in the code.

Today the handler validates and logs. A `TODO(resend)` comment marks the exact
insertion point. `RESEND_API_KEY` and `CONTACT_TO` are read from env and, while
unset, the handler logs instead of sending, so an unconfigured deploy still
returns 200 to the user rather than erroring.

UI states: idle, sending, success replacing the form with a confirmation, and
per-field inline errors. The form requires JavaScript: it sets `noValidate` and
carries no `action` or `method`, so with scripting disabled it does nothing at
all. A no-JS fallback is not a requirement for this site. Native `required` and
`type="email"` are in-browser hints only; the server is the real validator.

## Deploy

`render.yaml` blueprint, committed:

```yaml
services:
  - type: web
    name: kairos-landing
    runtime: node
    region: oregon
    plan: starter
    branch: main
    buildCommand: npm ci && npm run build
    startCommand: npm start
    healthCheckPath: /
    envVars:
      - key: RESEND_API_KEY
        sync: false
      - key: CONTACT_TO
        sync: false
```

`package.json` start script binds Render's injected port:

```json
"start": "next start -p ${PORT:-3000}"
```

**Failing to bind `$PORT` is the single most common cause of a first Next.js
deploy hanging on Render**, so it is in the blueprint from the start. Node is
pinned to `22` in `.node-version`, matching Next.js 15's supported LTS.

`NODE_ENV` is deliberately absent from `envVars`. Setting it to `production`
makes `npm ci` omit devDependencies, and `typescript` plus the `@types/*`
packages live there, so the build fails with `Cannot find module 'typescript'`.
Next sets `NODE_ENV=production` itself for `next build` and `next start`.

`plan: starter` is the paid tier. The free tier spins down after inactivity and
makes a cold visitor wait roughly thirty seconds, which is the wrong trade for a
marketing site. Changing to `free` is a one-line edit if cost matters more.

## Testing

Vitest for logic, not markup. Testing that a heading renders proves nothing a
type error would not already catch.

1. **Contact route.** Valid payload returns 200. Malformed email returns 400
   with a field error. Filled honeypot returns 200 and logs nothing. Exceeding
   the window returns 429.
2. **Locale negotiation.** `Accept-Language: es-CO` resolves to `es`,
   `en-US` to `en`, an unknown or absent header to the `es` default.
3. **Content parity.** `es` and `en` have identical key trees at every nesting
   depth, equal-length arrays, and no empty strings. The type system catches
   missing keys; this catches keys present but blank.

One Playwright smoke spec: both locales render, the toggle preserves scroll
position, the form submits and shows the success state.

## Deviations from `design-system.md`

Deliberate, each with cause.

| Deviation | Reason |
|---|---|
| Accent split into `--brand` and `--accent` | `#469DD8` fails WCAG AA on text and buttons |
| `#2D5BFF` placeholder dropped | The design system marks it for replacement with the real brand color |
| Fonts via `next/font/google`, not `<link>` | Self-hosting removes a render-blocking third-party request |
| `robots` set to `index,follow` | The design system's `noindex` exists because decks and landings are private client artifacts. This is a public marketing site, and the tag must not be copied across by reflex |
| Reduced-motion block also neutralises `transition-duration` | The design system's kill-switch sets `animation: none`, which does nothing to a CSS transition. Hover transforms on `.cta`, `.card` and `.link .chev` still played for users who asked for reduced motion. **This is an upstream defect in `design-system.md` and should be fixed there too.** |
| `metadataBase` from `NEXT_PUBLIC_SITE_URL` | Without it, `hreflang` alternates emit relative URLs, undercutting the SEO benefit that justifies having them |

Everything else, tokens, easing curves, component classes, status marks, the
reduced-motion block, the no-em-dash copy rule, carries over unchanged.

## Open items

These do not block implementation. They block deploy.

1. **Partner name clearance. RESOLVED 2026-08-15.** Terasys is cleared for
   public use: the repo owner confirmed it directly with their CEO. Their
   logo now appears in the partners band under "En alianza con".
2. **Copy review.** The draft copy above is a starting point, not final.
3. **Resend wiring.** Account, verified sending domain, and destination address.
4. **Render plan.** Starter versus free, per the trade above.
5. **Domain. RESOLVED 2026-08-15.** `www.aikairos.co` is canonical, because
   that is the URL submitted on the AWS credits application. Both `www` and
   the apex are declared in `render.yaml`; `NEXT_PUBLIC_SITE_URL` and the
   code fallback both point at `www`.
