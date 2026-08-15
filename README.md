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

- `NEXT_PUBLIC_SITE_URL`: absolute origin the site is served from. Used to
  build `metadataBase`, so canonical and hreflang URLs are absolute rather
  than relative. Set to `https://www.aikairos.co`, the canonical host, and
  defaults to the same when unset.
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

Validate the blueprint before applying it:

```bash
render blueprints validate ./render.yaml
```

This catches things the dashboard only tells you after a failed deploy. It
is also account-aware: `plan: starter` fails with `need_payment_info` when
the workspace has no payment method on file.

**The service must be a Web Service, not a Static Site.** `middleware.ts`
handles root locale negotiation and `app/api/contact/route.ts` is a dynamic
route, so a static host would 404 the root URL and break the contact form
entirely. There is no `output: 'export'` in `next.config.ts` and no publish
directory to point at.

**The plan is `free`,** which sleeps after roughly 15 minutes idle and makes
the next visitor wait 30 to 50 seconds. That is fine while testing and wrong
for a URL given to a reviewer or a prospect. Switching to `starter` is a
one-line change in `render.yaml` plus a redeploy, once the account has a
payment method.

### Custom domain

`render.yaml` declares both `www.aikairos.co` and `aikairos.co` under
`domains`, so the blueprint asks Render for them.

**`www` is canonical.** That is the URL given to AWS on the credits
application, so it is the one a reviewer will type, and
`NEXT_PUBLIC_SITE_URL` is set to `https://www.aikairos.co` to match. The
apex is declared too so that someone typing `aikairos.co` still lands
somewhere rather than nowhere.

Render cannot finish on its own: it verifies ownership through DNS, and the
DNS lives at the registrar (Namecheap).

1. Deploy the blueprint. In the Render dashboard, open the service, then
   Settings, then Custom Domains. Both hosts are listed as pending.
2. Render shows the exact DNS record to create for each. Use the values it
   displays rather than any written down elsewhere: `www` takes a CNAME and
   the apex takes an A or ALIAS record, and Render's target address is
   theirs to change, so a value copied from an old document is the usual
   reason this step fails.
3. Create both records at the registrar, then press Verify in Render. The TLS
   certificate is issued automatically once verification passes, which is
   usually minutes but the registrar's TTL can make it longer.

Two things to be careful about:

**`static.aikairos.co` is a separate record** pointing at GitHub Pages for
the decks site. Adding an apex record for `aikairos.co` does not affect it.
Do not remove or repoint that CNAME.

**Confirm the redirect direction in the dashboard.** Both hosts are
declared, and Render's Custom Domains screen is where you see which one it
treats as primary and which it redirects. It must redirect the apex to
`www`, not the other way round: `NEXT_PUBLIC_SITE_URL` builds canonical
links, `hreflang` alternates and the Open Graph image URL, so if Render
redirects to the apex while that variable says `www`, every shared link and
canonical tag points at the host visitors are being redirected away from.

## Docs

- Design: `docs/superpowers/specs/2026-08-14-kairos-landing-design.md`
- Plan: `docs/superpowers/plans/2026-08-14-kairos-landing.md`
