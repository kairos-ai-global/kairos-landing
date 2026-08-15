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

`npm run lint` is wired to `next lint`, but ESLint has not been configured
for this project, so the script prompts interactively for a config and
cannot run non-interactively (e.g. in CI). It is left as-is rather than
configured, since that is a separate decision for the repo owner.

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
- `RESEND_API_KEY`, `CONTACT_TO`: contact form delivery. Until both are set,
  the `/api/contact` route validates and logs submissions instead of sending,
  and still returns 200 to the visitor.

## Deploy

`render.yaml` is a Render blueprint. Point a new Blueprint instance at this
repo and it provisions the service. Set `NEXT_PUBLIC_SITE_URL`,
`RESEND_API_KEY`, and `CONTACT_TO` in the Render dashboard; until the latter
two are set, the contact route logs submissions and still returns success to
the visitor.

The `start` script (`next start -p ${PORT:-3000}`) binds Render's injected
`$PORT`. `healthCheckPath` is `/es` rather than `/`, because `/` issues a
redirect and a health check that follows a 307 on every probe is noise.

## Docs

- Design: `docs/superpowers/specs/2026-08-14-kairos-landing-design.md`
- Plan: `docs/superpowers/plans/2026-08-14-kairos-landing.md`
