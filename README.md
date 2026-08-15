# kairos-landing

KairosAI landing page. Bilingual (Spanish default, English), single page, deployed to Render.

## Develop

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root path (`/`) is handled by `middleware.ts`,
which negotiates `Accept-Language` and redirects to `/es` or `/en`. The root
layout lives at `app/[locale]/layout.tsx` and renders `<html lang={locale}>`
itself; there is no top-level `app/layout.tsx` or `app/page.tsx`.

## Test

```bash
npm test        # unit tests
npm run e2e     # Playwright smoke suite
npm run build   # type check and production build
```

No linter is configured yet.

## Editing copy

All site copy lives in `content/es.ts` and `content/en.ts`, both typed by
`content/types.ts`. Adding a key to one and not the other fails the build.
No user-visible string belongs in a component.

Kairos house style: never use em dashes. A test enforces it.

## Design system

`app/globals.css` holds the Kairos design tokens and shared primitives, taken
from the `kairos-core` plugin's `design-system.md`. Two rules matter:

- `--brand` (#469DD8) is decoration only: the mark, glows, status dots. It
  never carries text, because it fails WCAG AA at that contrast.
- `--accent` (#0F6BA8) carries text, links, kickers, and CTA fills.

`app/globals.test.ts` fails the build if an accent that carries text drops
below AA.

## Environment variables

See `.env.example`.

- `NEXT_PUBLIC_SITE_URL`: absolute origin the site is served from (e.g.
  `https://aikairos.co`). Used to build `metadataBase`, so canonical and
  hreflang URLs are absolute rather than relative. Defaults to
  `https://aikairos.co` when unset.
- `RESEND_API_KEY`, `CONTACT_TO`: declared ahead of contact form delivery,
  which is not wired yet. `app/api/contact/route.ts` validates, rate limits,
  enforces the body size cap, logs the submission, and returns 200 to the
  visitor, regardless of whether these are set: nothing in the route reads
  them today. Setting them in the Render dashboard has no effect on
  behaviour until the `TODO(resend)` block in that file is implemented.

## Deploy

`render.yaml` is a Render blueprint. Point a new Blueprint instance at this
repo and it provisions the service. `NEXT_PUBLIC_SITE_URL` ships as a
literal value in the blueprint, since the `NEXT_PUBLIC_` prefix means it is
exposed to the client regardless and is not a secret; override it in the
dashboard if the site moves to a different domain. `RESEND_API_KEY` and
`CONTACT_TO` are real secrets and must be set in the Render dashboard, but
doing so does not turn on contact form delivery by itself: see "Environment
variables" above, and the `TODO(resend)` comment in
`app/api/contact/route.ts` for what still needs to be implemented.

The `start` script (`next start -p ${PORT:-3000}`) binds Render's injected
`$PORT`. `healthCheckPath` is `/es` rather than `/`, because `/` issues a
redirect and a health check that follows a 307 on every probe is noise.

## Docs

- Design: `docs/superpowers/specs/2026-08-14-kairos-landing-design.md`
- Plan: `docs/superpowers/plans/2026-08-14-kairos-landing.md`
