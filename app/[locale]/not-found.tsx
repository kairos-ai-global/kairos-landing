// KNOWN LIMITATION, verified empirically during Task 4 fix round 2:
// notFound() thrown from a page nested under app/[locale]/layout.tsx (the
// layout that owns <html>/<body> since it is this app's root layout) always
// serves a generic <html id="__next_error__"> shell with no `lang` and no
// stylesheet in the RAW server-rendered response. This file's markup only
// reaches the user after client-side hydration replaces that shell — it
// does not affect the initial HTML a non-JS crawler, screen reader, or
// social scraper sees. This is a Next.js App Router constraint for a root
// layout defined via a dynamic segment, not a bug in this file: confirmed
// by forcing app/[locale]/page.tsx to call notFound() unconditionally (in
// both `next dev` and a production `next build`/`next start`) and
// inspecting the raw response — the served `<html>` tag never carried the
// locale regardless of what this component rendered, including a version
// that tried to render its own <html lang> (React then discarded it, since
// nesting a second <html> inside the layout's own <html> is invalid).
//
// Practical effect today: harmless. Nothing in the shipped app currently
// reaches this file — app/[locale]/layout.tsx's `dynamicParams = false`
// rejects invalid locale segments at the routing layer before any
// component renders, and app/[locale]/page.tsx's own `notFound()` guard is
// unreachable dead code kept only as defence in depth. This file exists for
// a FUTURE page under a valid locale (Task 6+) that calls notFound() for
// missing content. When that happens, treat the raw-HTML lang/style gap
// here as a follow-up, not as solved by this file's existence.
//
// notFound.js does not reliably receive the [locale] route param (verified:
// destructuring a `params` prop here resolved to undefined), so this can't
// pick English vs Spanish copy from the URL. It defaults to Spanish, this
// project's DEFAULT_LOCALE, rather than guessing.
//
// TEMPORARY EXCEPTION: SiteContent (content/types.ts) has no 404 copy
// today. Adding that field is Task 3's territory (the content dictionary
// shape), not this task's. Until then this is the one place allowed to
// hardcode a user-visible string outside content/es.ts and content/en.ts.
// Follow-up: add a `notFound` block to SiteContent and replace this with a
// real dictionary lookup once there's a reliable way to know the locale.
export default function LocaleNotFound() {
  return (
    <main className="wrap band">
      <h1>Página no encontrada</h1>
      <p>La página que buscas no existe o fue movida.</p>
      <a className="cta" href="/es">
        Volver al inicio
      </a>
    </main>
  )
}
