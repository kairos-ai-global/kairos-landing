# Kairos Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold `kairos-landing` into a bilingual (Spanish/English) single-page Next.js marketing site for Kairos, styled with the Kairos design system, with a working contact endpoint, deployable to Render from a committed blueprint.

**Architecture:** Next.js 15 App Router with two prerendered locale routes (`/es`, `/en`). All copy lives in two typed dictionaries that satisfy one shared `SiteContent` interface, so locale drift fails the build. Styling is plain CSS custom properties and component classes copied from the Kairos design system, with section-scoped CSS Modules. Motion is two hand-rolled primitives over a single shared scroll listener, no animation library.

**Tech Stack:** Next.js 15, React 19, TypeScript, plain CSS + CSS Modules, zod, Vitest + Testing Library, Playwright, Render.

**Spec:** `docs/superpowers/specs/2026-08-14-kairos-landing-design.md`

## Global Constraints

These apply to every task. Do not restate them per task; they are always in force.

- **Node 22.** Pinned in `.node-version`.
- **No copy in JSX.** Every user-visible string comes from `content/es.ts` or `content/en.ts` via the `SiteContent` interface. A hardcoded Spanish or English string in a component is a defect.
- **Never use em dashes (—) in site copy.** Kairos design system rule. Use commas, colons, or periods. This applies to `content/*.ts`, not to code comments.
- **One accent, used like a scalpel.** Accent color appears only on: the primary CTA, links, kickers, and the single most important number. Never introduce a second accent color.
- **`--brand` (#469DD8) never carries text.** It is for the isotipo, glows, and status dots only. Anything with text on it, or any text itself, uses `--accent` (#0F6BA8).
- **`robots` is `index,follow`.** This is a public marketing site. Never copy the design system's `noindex` tag across.
- **Always respect `prefers-reduced-motion`.** Both the CSS kill-switch and a JS guard.
- **No new runtime dependencies** beyond those named in Task 1 without flagging it.

## File Structure

| File | Responsibility |
|---|---|
| `package.json`, `tsconfig.json`, `next.config.ts`, `.node-version` | Toolchain |
| `vitest.config.ts`, `vitest.setup.ts` | Unit test harness, browser API stubs |
| `app/globals.css` | Kairos tokens and shared primitives, the whole design system |
| `app/layout.tsx` | Root shell, fonts, base metadata |
| `app/page.tsx` | Locale negotiation and redirect |
| `app/[locale]/layout.tsx` | Locale validation, static params, per-locale metadata |
| `app/[locale]/page.tsx` | Section composition only, no logic |
| `app/api/contact/route.ts` | Contact POST handler |
| `lib/locales.ts` | Locale list, default, `Accept-Language` negotiation |
| `lib/rateLimit.ts` | In-memory fixed-window limiter |
| `content/types.ts` | `SiteContent` interface, the contract between locales |
| `content/es.ts`, `content/en.ts` | All site copy |
| `components/motion/scrollStore.ts` | One rAF-throttled scroll listener, many subscribers |
| `components/motion/useScrollProgress.ts` | Section scroll progress 0..1, plus the pure math |
| `components/motion/Reveal.tsx` | One-shot fade and rise on IntersectionObserver |
| `components/Nav.tsx`, `LocaleToggle.tsx`, `Footer.tsx` | Chrome |
| `components/sections/*.tsx` + `*.module.css` | One file per section |
| `render.yaml` | Deploy blueprint |
| `e2e/smoke.spec.ts`, `playwright.config.ts` | Smoke test |

Each section owns its CSS Module. Shared primitives (`.cta`, `.kicker`, `.card`, `.reveal`, `.wrap`) live once in `globals.css` and are used by class name.

---

### Task 1: Project scaffold and test harness

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `.node-version`, `vitest.config.ts`, `vitest.setup.ts`, `app/layout.tsx`, `app/page.tsx`, `lib/smoke.ts`
- Test: `lib/smoke.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: a working `npm run build`, `npm test`, and `npm run dev`. The `@/*` path alias resolving to the repo root, used by every later task.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "kairos-landing",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start -p ${PORT:-3000}",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest",
    "e2e": "playwright test"
  },
  "dependencies": {
    "next": "^15.5.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "zod": "^3.25.76"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@types/node": "^22.10.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^25.0.1",
    "typescript": "^5.7.0",
    "vitest": "^2.1.8"
  }
}
```

`zod` is pinned to the 3.x line deliberately. Zod 4 moved string format validators to top level (`z.email()` instead of `z.string().email()`), and this plan's Task 11 uses the 3.x form. Do not run `npm install zod@latest`.

- [ ] **Step 2: Create `.node-version`**

```
22
```

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "e2e"]
}
```

- [ ] **Step 4: Create `next.config.ts`**

```ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
}

export default nextConfig
```

- [ ] **Step 5: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['**/*.test.{ts,tsx}'],
    exclude: ['node_modules', '.next', 'e2e'],
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) },
  },
})
```

`__dirname` does not exist in an ES module, and this config is loaded as one. `import.meta.url` is the portable form.

- [ ] **Step 6: Create `test/observer.ts`**

jsdom implements neither `IntersectionObserver` nor `matchMedia`, and Tasks 5 and 6 need both.

The mock lives in its own module rather than inside `vitest.setup.ts`, because tests need to import `triggerIntersection` to drive it. A setup file that is also imported by tests risks being instantiated twice, with the test holding a different `observers` array than the one the component registered against, which fails in a way that looks like the component is broken.

```ts
import { vi } from 'vitest'

class MockIntersectionObserver {
  callback: IntersectionObserverCallback
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    observers.push(this)
  }
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
  takeRecords = vi.fn(() => [])
  root = null
  rootMargin = ''
  thresholds = []
}

export const observers: MockIntersectionObserver[] = []

/** Fire an intersection for every element observed by every observer. */
export function triggerIntersection(isIntersecting: boolean) {
  for (const o of observers) {
    const targets = o.observe.mock.calls.map((c) => c[0] as Element)
    if (targets.length === 0) continue
    o.callback(
      targets.map((target) => ({ target, isIntersecting })) as IntersectionObserverEntry[],
      o as unknown as IntersectionObserver,
    )
  }
}

export function installBrowserMocks() {
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}
```

Then create `vitest.setup.ts`:

```ts
import '@testing-library/jest-dom/vitest'
import { installBrowserMocks } from './test/observer'

installBrowserMocks()
```

- [ ] **Step 7: Write the failing smoke test**

This test exists to prove the harness itself works. It is deleted in Step 12.

Create `lib/smoke.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { harnessWorks } from '@/lib/smoke'

describe('test harness', () => {
  it('resolves the @/ alias and runs', () => {
    expect(harnessWorks()).toBe(true)
  })
})
```

- [ ] **Step 8: Run the test to verify it fails**

```bash
npm install
npm test
```

Expected: FAIL, cannot resolve `@/lib/smoke`.

- [ ] **Step 9: Create `lib/smoke.ts`**

```ts
export function harnessWorks(): boolean {
  return true
}
```

- [ ] **Step 10: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 1 test.

- [ ] **Step 11: Create a minimal app so `next build` succeeds**

Create `app/layout.tsx`:

```tsx
import type { ReactNode } from 'react'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
```

Create `app/page.tsx`:

```tsx
export default function Page() {
  return <main>Kairos</main>
}
```

- [ ] **Step 12: Verify the build, then delete the smoke files**

```bash
npm run build
rm lib/smoke.ts lib/smoke.test.ts
```

Expected: build completes with no type errors. The smoke test has done its job; the harness is proven and later tasks supply real tests.

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js 15 app with Vitest harness"
```

---

### Task 2: Design tokens and global stylesheet

**Files:**
- Create: `app/globals.css`
- Modify: `app/layout.tsx`
- Test: `app/globals.test.ts`

**Interfaces:**
- Consumes: Task 1's build.
- Produces: CSS custom properties `--bg`, `--bg-alt`, `--bg-dark`, `--ink`, `--ink-2`, `--ink-3`, `--dim`, `--hair`, `--hair-2`, `--brand`, `--accent`, `--accent-deep`, `--accent-tint`, `--accent-ink`, `--radius`, `--maxw`, `--ease`, `--ease-io`, `--font-display`, `--font`, `--font-mono`. Shared classes `.wrap`, `.kicker`, `.cta`, `.card`, `.reveal`, `.reveal.in`, `.link`, `.accent`, `.section-head`, `.band`. Every later task uses these by name.

- [ ] **Step 1: Write the failing contrast test**

The spec's central styling decision is that any accent that carries text must pass WCAG AA. This test enforces that against the real stylesheet, so a future edit that "restores the brand blue" on buttons fails CI instead of shipping.

Create `app/globals.test.ts`:

```ts
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// Vitest runs from the project root. `__dirname` does not exist in ESM.
const css = readFileSync(resolve(process.cwd(), 'app/globals.css'), 'utf8')

function tokenValue(name: string): string {
  const match = css.match(new RegExp(`--${name}\\s*:\\s*([^;]+);`))
  if (!match) throw new Error(`token --${name} not found in globals.css`)
  return match[1].trim()
}

function channel(v: number): number {
  const s = v / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('design tokens', () => {
  it('defines the Kairos brand blue', () => {
    expect(tokenValue('brand').toLowerCase()).toBe('#469dd8')
  })

  it('accent passes WCAG AA for body text on white', () => {
    expect(contrast(tokenValue('accent'), '#ffffff')).toBeGreaterThanOrEqual(4.5)
  })

  it('accent-deep passes WCAG AA for body text on white', () => {
    expect(contrast(tokenValue('accent-deep'), '#ffffff')).toBeGreaterThanOrEqual(4.5)
  })

  it('body ink passes WCAG AA on the light canvas', () => {
    expect(contrast(tokenValue('ink'), tokenValue('bg'))).toBeGreaterThanOrEqual(4.5)
  })

  it('secondary ink passes WCAG AA on the light canvas', () => {
    expect(contrast(tokenValue('ink-2'), tokenValue('bg'))).toBeGreaterThanOrEqual(4.5)
  })

  it('ships the reduced-motion kill switch', () => {
    expect(css).toMatch(/prefers-reduced-motion\s*:\s*reduce/)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, `ENOENT` on `globals.css`.

- [ ] **Step 3: Create `app/globals.css`**

Tokens are copied from the Kairos design system, with the accent split described in the spec.

```css
:root{
  /* canvas */
  --bg:#ffffff;
  --bg-alt:#f5f5f7;
  --bg-dark:#0b0c0e;

  /* ink ramp */
  --ink:#1d1d1f;
  --ink-2:#6e6e73;
  --ink-3:#86868b;
  --dim:#d2d2d7;
  --hair:rgba(0,0,0,.10);
  --hair-2:rgba(0,0,0,.055);

  /* brand mark blue. decoration only, never carries text */
  --brand:#469DD8;

  /* the ONE accent. carries text and CTA fills, passes WCAG AA on white */
  --accent:#0F6BA8;
  --accent-deep:#0A5183;
  --accent-tint:rgba(70,157,216,.10);
  --accent-ink:#ffffff;

  /* form */
  --radius:20px;
  --maxw:1080px;

  /* motion, the two signature curves */
  --ease:cubic-bezier(.22,.61,.36,1);
  --ease-io:cubic-bezier(.28,.11,.32,1);

  /* type */
  --font-display:var(--font-geist),'SF Pro Display',-apple-system,BlinkMacSystemFont,system-ui,sans-serif;
  --font:-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',Inter,system-ui,sans-serif;
  --font-mono:var(--font-geist-mono),ui-monospace,SFMono-Regular,Menlo,monospace;
}

*{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;-webkit-font-smoothing:antialiased;}
body{font-family:var(--font);color:var(--ink);background:var(--bg);
  line-height:1.47;letter-spacing:-.01em;overflow-x:clip;}
a{color:inherit;text-decoration:none;}
img,svg{max-width:100%;}
h1,h2,h3,h4{font-family:var(--font-display);font-weight:800;letter-spacing:-.03em;line-height:1.05;}

.wrap{max-width:var(--maxw);margin:0 auto;padding:0 24px;}
.accent{color:var(--accent);}

.kicker{font-family:var(--font-mono);color:var(--accent);font-weight:500;
  font-size:14px;letter-spacing:.02em;margin-bottom:12px;}

.cta{display:inline-flex;align-items:center;gap:8px;background:var(--accent);
  color:var(--accent-ink);font-family:var(--font);font-weight:500;font-size:16px;
  padding:14px 26px;border-radius:980px;border:0;cursor:pointer;white-space:nowrap;
  transition:transform .3s var(--ease),background .3s var(--ease);}
.cta:hover{background:var(--accent-deep);transform:translateY(-1px);}
.cta:disabled{opacity:.55;cursor:default;transform:none;}

.cta-ghost{background:var(--hair-2);color:var(--ink);}
.cta-ghost:hover{background:var(--hair);}

.link{display:inline-flex;align-items:center;gap:5px;color:var(--accent);font-weight:500;}
.link .chev{transition:transform .35s var(--ease);}
.link:hover .chev{transform:translateX(4px);}

.card{background:#fff;border:1px solid var(--hair);border-radius:var(--radius);
  padding:32px 28px;transition:transform .5s var(--ease),box-shadow .5s var(--ease);}
.card:hover{transform:translateY(-6px);box-shadow:0 30px 70px -24px rgba(0,0,0,.18);}

.band{padding:112px 0;}
.band.grey{background:var(--bg-alt);}
.section-head{text-align:center;max-width:720px;margin:0 auto 56px;}
.section-head h2{font-size:clamp(30px,5vw,52px);}
.section-head p{font-size:19px;color:var(--ink-2);margin-top:16px;}

.reveal{opacity:0;transform:translateY(22px);
  transition:opacity .7s var(--ease-io),transform .7s var(--ease-io);
  will-change:opacity,transform;}
.reveal.in{opacity:1;transform:none;}

/* focus ring, needed because .cta strips the default on buttons */
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px;}

@media (prefers-reduced-motion:reduce){
  *{animation:none!important;scroll-behavior:auto!important;}
  .reveal{opacity:1!important;transform:none!important;transition:none!important;}
}
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 6 tests.

- [ ] **Step 5: Wire fonts and the stylesheet into the root layout**

Replace `app/layout.tsx`:

```tsx
import type { ReactNode } from 'react'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' })

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${geist.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
```

`next/font/google` downloads Geist at build time and self-hosts it, which is why `--font-display` in `globals.css` reads `var(--font-geist)` rather than a quoted family name.

- [ ] **Step 6: Verify the build**

```bash
npm run build
```

Expected: build completes. Font download requires network access on first build.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: add Kairos design tokens with WCAG-safe accent split"
```

---

### Task 3: Content model and bilingual dictionaries

**Files:**
- Create: `content/types.ts`, `content/es.ts`, `content/en.ts`, `content/index.ts`
- Test: `content/content.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `SiteContent` interface, shape exactly as written in Step 3.
  - `getContent(locale: Locale): SiteContent` from `content/index.ts`.
  - Both dictionaries as `es` and `en`.

- [ ] **Step 1: Write the failing parity test**

TypeScript catches a missing key. It does not catch a key present but empty, which is the realistic failure when someone stubs out a translation and moves on.

Create `content/content.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { es } from '@/content/es'
import { en } from '@/content/en'

type Json = string | string[] | { [k: string]: Json } | Json[]

function keyPaths(value: Json, prefix = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((v, i) => keyPaths(v as Json, `${prefix}[${i}]`))
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value).flatMap(([k, v]) =>
      keyPaths(v as Json, prefix ? `${prefix}.${k}` : k),
    )
  }
  return [prefix]
}

function stringValues(value: Json): string[] {
  if (Array.isArray(value)) return value.flatMap((v) => stringValues(v as Json))
  if (typeof value === 'object' && value !== null) {
    return Object.values(value).flatMap((v) => stringValues(v as Json))
  }
  return [String(value)]
}

describe('content dictionaries', () => {
  it('have identical key trees', () => {
    expect(keyPaths(en as unknown as Json)).toEqual(keyPaths(es as unknown as Json))
  })

  it('have no empty strings', () => {
    for (const [name, dict] of [['es', es], ['en', en]] as const) {
      const empties = stringValues(dict as unknown as Json).filter((s) => s.trim() === '')
      expect(empties, `${name} has empty strings`).toEqual([])
    }
  })

  it('use no em dashes, per the Kairos design system', () => {
    for (const [name, dict] of [['es', es], ['en', en]] as const) {
      const offenders = stringValues(dict as unknown as Json).filter((s) => s.includes('—'))
      expect(offenders, `${name} uses em dashes`).toEqual([])
    }
  })

  it('exposes exactly four how-it-works callouts', () => {
    expect(es.how.callouts).toHaveLength(4)
    expect(en.how.callouts).toHaveLength(4)
  })

  it('exposes exactly two pillars', () => {
    expect(es.pillars).toHaveLength(2)
    expect(en.pillars).toHaveLength(2)
  })
})
```

The em dash test enforces a house style rule that is otherwise only enforced by someone remembering it.

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/content/es`.

- [ ] **Step 3: Create `content/types.ts`**

```ts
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
    callouts: Array<{ title: string; body: string }>
  }
  pillars: Array<{ kicker: string; title: string; body: string }>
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
```

`hero.title*` is split into three pieces so exactly one word can carry the accent color without embedding markup inside a content string.

- [ ] **Step 4: Create `content/es.ts`**

```ts
import type { SiteContent } from './types'

export const es = {
  meta: {
    title: 'Kairos, sistemas de IA aplicada',
    description:
      'Kairos diseña, construye y opera inteligencia artificial aplicada: telemetría en tiempo real, reportes automáticos y despliegue privado.',
  },
  nav: { cta: 'Hablemos', skipToContent: 'Ir al contenido' },
  hero: {
    eyebrow: 'Inteligencia artificial aplicada',
    titleLead: 'Sistemas de IA que ',
    titleAccent: 'entienden',
    titleTail: ' tu operación.',
    sub: 'Kairos diseña, construye y opera inteligencia artificial aplicada: desde telemetría en tiempo real hasta reportes que se escriben solos.',
    ctaPrimary: 'Hablemos',
    ctaSecondary: 'Cómo funciona',
  },
  partners: { kicker: 'Construido con', names: ['Terasys'] },
  statement: {
    lead: 'La IA sirve cuando ',
    accent: 'entiende el contexto',
    tail: ' de tu operación.',
  },
  how: {
    kicker: 'Cómo funciona',
    title: 'La anatomía de un sistema Kairos',
    callouts: [
      {
        title: 'Ingesta en tiempo real',
        body: 'La telemetría de tu operación entra de forma continua, no por lotes al final del día.',
      },
      {
        title: 'Núcleo de razonamiento',
        body: 'Agentes y modelos que trabajan sobre el contexto de tu dominio, no sobre texto genérico.',
      },
      {
        title: 'Reportes automáticos',
        body: 'Los datos se vuelven narrativa, ajustada a quien la va a leer.',
      },
      {
        title: 'Despliegue privado',
        body: 'Corre en tu nube o en tus servidores. Tus datos no salen de donde deben estar.',
      },
    ],
  },
  pillars: [
    {
      kicker: 'Tiempo real',
      title: 'El circuito de coaching en tiempo real',
      body: 'Medir después no cambia nada. Kairos cierra el circuito mientras la operación ocurre: la telemetría entra, el sistema la interpreta y devuelve una señal útil en el momento en que todavía sirve.',
    },
    {
      kicker: 'Infraestructura',
      title: 'Tu modelo, tu infraestructura',
      body: 'No toda operación puede mandar sus datos a una API pública. Diseñamos para inferencia privada desde el primer día, en tu nube o en tu propio hardware, con la misma calidad de resultado.',
    },
  ],
  contact: {
    kicker: 'Hablemos',
    title: 'Cuéntanos qué estás construyendo.',
    sub: 'Respondemos a todo el mundo. Si no somos la respuesta correcta, te lo decimos.',
    labels: { name: 'Nombre', email: 'Correo', company: 'Empresa', message: 'Mensaje' },
    optional: 'opcional',
    submit: 'Enviar',
    sending: 'Enviando',
    success: 'Gracias. Te escribimos pronto.',
    errors: {
      required: 'Este campo es obligatorio.',
      email: 'Escribe un correo válido.',
      failed: 'No se pudo enviar. Intenta de nuevo.',
      rateLimited: 'Demasiados intentos. Espera un minuto.',
    },
  },
  footer: { tagline: 'Inteligencia artificial aplicada.' },
} satisfies SiteContent
```

- [ ] **Step 5: Create `content/en.ts`**

```ts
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
  partners: { kicker: 'Built with', names: ['Terasys'] },
  statement: {
    lead: 'AI is only useful when it ',
    accent: 'understands the context',
    tail: ' of your operation.',
  },
  how: {
    kicker: 'How it works',
    title: 'The anatomy of a Kairos system',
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
    },
    {
      kicker: 'Infrastructure',
      title: 'Your model, your infrastructure',
      body: 'Not every operation can send its data to a public API. We design for private inference from day one, in your cloud or on your own hardware, with no loss of quality.',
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
      failed: 'Could not send. Please try again.',
      rateLimited: 'Too many attempts. Please wait a minute.',
    },
  },
  footer: { tagline: 'Applied artificial intelligence.' },
} satisfies SiteContent
```

- [ ] **Step 6: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 5 content tests plus the 6 token tests from Task 2.

- [ ] **Step 7: Commit**

The `content/index.ts` accessor is added in Task 4, once `Locale` exists to type it.

```bash
git add -A
git commit -m "feat: add typed bilingual content dictionaries"
```

---

### Task 4: Locale negotiation and routing

**Files:**
- Create: `lib/locales.ts`, `content/index.ts`, `app/[locale]/layout.tsx`, `app/[locale]/page.tsx`
- Modify: `app/page.tsx`
- Test: `lib/locales.test.ts`

**Interfaces:**
- Consumes: `es`, `en` from Task 3.
- Produces:
  - `LOCALES: readonly ['es','en']`, `type Locale = 'es' | 'en'`, `DEFAULT_LOCALE: Locale`
  - `isLocale(value: string): value is Locale`
  - `negotiateLocale(acceptLanguage: string | null): Locale`
  - `getContent(locale: Locale): SiteContent`
  - Routes `/es` and `/en`, both statically generated.

- [ ] **Step 1: Write the failing negotiation test**

Create `lib/locales.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { DEFAULT_LOCALE, isLocale, negotiateLocale } from '@/lib/locales'

describe('isLocale', () => {
  it('accepts supported locales', () => {
    expect(isLocale('es')).toBe(true)
    expect(isLocale('en')).toBe(true)
  })

  it('rejects anything else', () => {
    expect(isLocale('fr')).toBe(false)
    expect(isLocale('')).toBe(false)
    expect(isLocale('ES')).toBe(false)
  })
})

describe('negotiateLocale', () => {
  it('defaults to Spanish', () => {
    expect(DEFAULT_LOCALE).toBe('es')
  })

  it('matches a regional Spanish tag', () => {
    expect(negotiateLocale('es-CO,es;q=0.9,en;q=0.8')).toBe('es')
  })

  it('matches a regional English tag', () => {
    expect(negotiateLocale('en-US,en;q=0.9')).toBe('en')
  })

  it('honours quality values over document order', () => {
    expect(negotiateLocale('en;q=0.8,es;q=0.9')).toBe('es')
    expect(negotiateLocale('es;q=0.3,en;q=0.7')).toBe('en')
  })

  it('skips unsupported languages and takes the next best', () => {
    expect(negotiateLocale('fr-FR,fr;q=0.9,en;q=0.5')).toBe('en')
  })

  it('falls back to the default for unsupported or absent headers', () => {
    expect(negotiateLocale('fr-FR,de;q=0.9')).toBe('es')
    expect(negotiateLocale(null)).toBe('es')
    expect(negotiateLocale('')).toBe('es')
  })

  it('treats a malformed quality value as q=1', () => {
    expect(negotiateLocale('en;q=banana')).toBe('en')
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/lib/locales`.

- [ ] **Step 3: Create `lib/locales.ts`**

```ts
export const LOCALES = ['es', 'en'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'es'

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/**
 * Pick the best supported locale from an Accept-Language header.
 * Falls back to DEFAULT_LOCALE when nothing matches.
 */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE

  const ranked = acceptLanguage
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';')
      const qParam = params.find((p) => p.trim().startsWith('q='))
      const parsed = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1
      const q = Number.isFinite(parsed) ? parsed : 1
      return { base: tag.trim().toLowerCase().split('-')[0], q }
    })
    .filter((entry) => entry.base.length > 0)
    .sort((a, b) => b.q - a.q)

  for (const entry of ranked) {
    if (isLocale(entry.base)) return entry.base
  }

  return DEFAULT_LOCALE
}
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, all locale tests green.

- [ ] **Step 5: Create `content/index.ts`**

```ts
import type { Locale } from '@/lib/locales'
import { es } from './es'
import { en } from './en'
import type { SiteContent } from './types'

const DICTIONARIES: Record<Locale, SiteContent> = { es, en }

export function getContent(locale: Locale): SiteContent {
  return DICTIONARIES[locale]
}

export type { SiteContent }
```

- [ ] **Step 6: Create `app/[locale]/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { notFound } from 'next/navigation'
import { getContent } from '@/content'
import { LOCALES, isLocale } from '@/lib/locales'

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const content = getContent(locale)

  return {
    title: content.meta.title,
    description: content.meta.description,
    // This is a public marketing site. Never carry the design system's
    // noindex across from decks and client landings.
    robots: { index: true, follow: true },
    alternates: {
      canonical: `/${locale}`,
      languages: { es: '/es', en: '/en', 'x-default': '/es' },
    },
    openGraph: {
      title: content.meta.title,
      description: content.meta.description,
      locale: locale === 'es' ? 'es_CO' : 'en_US',
      type: 'website',
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <>{children}</>
}
```

- [ ] **Step 7: Set `<html lang>` per locale**

The root layout cannot read the locale param, so it renders a default and the locale layout corrects it. Add this to `app/[locale]/layout.tsx`, replacing the `return <>{children}</>` line:

```tsx
  return (
    <>
      {/* The root layout renders <html lang="es"> and cannot see the locale
          param, so English pages would otherwise be mislabelled to screen
          readers and translation tools. This corrects the attribute for /en.
          The content is a locale string from a closed union, not user input. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(locale)}`,
        }}
      />
      {children}
    </>
  )
```

**Be honest about this one in review.** It is a workaround, not a clean solution. The clean alternative is to delete `app/layout.tsx` and `app/page.tsx`, make `app/[locale]/layout.tsx` the root layout rendering `<html lang={locale}>` directly, and move root-path negotiation into `middleware.ts`. That is what Next's own i18n example does. It was not chosen here only because the approved spec puts negotiation in `app/page.tsx`. If the reviewer prefers the clean structure, take it, and update the spec to match rather than leaving the two out of step.

- [ ] **Step 8: Create a placeholder `app/[locale]/page.tsx`**

Sections arrive in Tasks 6 through 11. This proves routing works now.

```tsx
import { getContent } from '@/content'
import { isLocale } from '@/lib/locales'
import { notFound } from 'next/navigation'

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const content = getContent(locale)

  return <main>{content.hero.titleAccent}</main>
}
```

- [ ] **Step 9: Replace `app/page.tsx` with locale negotiation**

```tsx
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { negotiateLocale } from '@/lib/locales'

export default async function RootPage() {
  const headerList = await headers()
  redirect(`/${negotiateLocale(headerList.get('accept-language'))}`)
}
```

`headers()` is async in Next 15. Reading it opts this route into dynamic rendering, which is correct: negotiation is per request.

- [ ] **Step 10: Verify routing end to end**

```bash
npm run build
npm start &
sleep 3
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/es
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/en
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/fr
curl -s -H 'Accept-Language: en-US,en;q=0.9' -o /dev/null -w '%{redirect_url}\n' http://localhost:3000/
kill %1
```

Expected: `200`, `200`, `404`, and a redirect URL ending in `/en`.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: add locale negotiation and prerendered es/en routes"
```

---

### Task 5: Motion primitives

**Files:**
- Create: `components/motion/scrollStore.ts`, `components/motion/useScrollProgress.ts`, `components/motion/Reveal.tsx`
- Test: `components/motion/scrollStore.test.ts`, `components/motion/useScrollProgress.test.ts`, `components/motion/Reveal.test.tsx`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `subscribe(fn: () => void): () => void` from `scrollStore.ts`
  - `progressFor(top: number, sectionHeight: number, viewportHeight: number): number` from `useScrollProgress.ts`
  - `useScrollProgress(ref: RefObject<HTMLElement | null>): number`
  - `prefersReducedMotion(): boolean` from `scrollStore.ts`
  - `<Reveal as?: 'div'|'section'|'header' className?: string delay?: number>` from `Reveal.tsx`

- [ ] **Step 1: Write the failing scroll store test**

Create `components/motion/scrollStore.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from 'vitest'
import { subscribe } from '@/components/motion/scrollStore'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('scrollStore', () => {
  it('attaches exactly one scroll listener regardless of subscriber count', () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const a = subscribe(() => {})
    const b = subscribe(() => {})
    const scrollCalls = addSpy.mock.calls.filter(([type]) => type === 'scroll')
    expect(scrollCalls).toHaveLength(1)
    a()
    b()
  })

  it('notifies every subscriber on scroll', async () => {
    const first = vi.fn()
    const second = vi.fn()
    const unsubA = subscribe(first)
    const unsubB = subscribe(second)

    window.dispatchEvent(new Event('scroll'))
    await new Promise((r) => requestAnimationFrame(() => r(null)))

    expect(first).toHaveBeenCalled()
    expect(second).toHaveBeenCalled()
    unsubA()
    unsubB()
  })

  it('stops notifying after unsubscribe', async () => {
    const fn = vi.fn()
    const unsub = subscribe(fn)
    unsub()

    window.dispatchEvent(new Event('scroll'))
    await new Promise((r) => requestAnimationFrame(() => r(null)))

    expect(fn).not.toHaveBeenCalled()
  })

  it('coalesces bursts of scroll events into one frame', async () => {
    const fn = vi.fn()
    const unsub = subscribe(fn)

    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    await new Promise((r) => requestAnimationFrame(() => r(null)))

    expect(fn).toHaveBeenCalledTimes(1)
    unsub()
  })
})
```

The coalescing test is the one that matters. Without rAF throttling, a scroll gesture fires this callback dozens of times per frame and every scrubbed section recomputes layout each time.

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/motion/scrollStore`.

- [ ] **Step 3: Create `components/motion/scrollStore.ts`**

```ts
type Subscriber = () => void

const subscribers = new Set<Subscriber>()
let listening = false
let ticking = false

function flush() {
  ticking = false
  for (const fn of subscribers) fn()
}

function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(flush)
}

/**
 * Subscribe to scroll and resize, throttled to one callback per animation
 * frame and sharing a single listener across every subscriber.
 * Returns an unsubscribe function.
 */
export function subscribe(fn: Subscriber): () => void {
  subscribers.add(fn)

  if (!listening) {
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    listening = true
  }

  return () => {
    subscribers.delete(fn)
    if (subscribers.size === 0 && listening) {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      listening = false
    }
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 4 scroll store tests.

- [ ] **Step 5: Write the failing progress test**

The scroll math is extracted as a pure function because jsdom reports every `getBoundingClientRect` as zeros, making the hook itself untestable in a unit test. The math is the part with bugs in it.

Create `components/motion/useScrollProgress.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { progressFor } from '@/components/motion/useScrollProgress'

describe('progressFor', () => {
  const VH = 800
  const SECTION = 2400 // 300vh, travel distance is 2400 - 800 = 1600

  it('is 0 before the section reaches the top of the viewport', () => {
    expect(progressFor(1200, SECTION, VH)).toBe(0)
    expect(progressFor(0, SECTION, VH)).toBe(0)
  })

  it('is 0.5 at the midpoint of the travel', () => {
    expect(progressFor(-800, SECTION, VH)).toBeCloseTo(0.5)
  })

  it('is 1 once the section has fully passed', () => {
    expect(progressFor(-1600, SECTION, VH)).toBe(1)
    expect(progressFor(-99999, SECTION, VH)).toBe(1)
  })

  it('clamps to 0..1', () => {
    const values = [-99999, -1600, -800, 0, 1200].map((t) => progressFor(t, SECTION, VH))
    for (const v of values) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })

  it('returns 0 rather than dividing by zero when the section is shorter than the viewport', () => {
    expect(progressFor(-100, 600, VH)).toBe(0)
    expect(progressFor(-100, VH, VH)).toBe(0)
  })
})
```

The divide-by-zero case is real: it happens on a short viewport, or on mobile where the pinned section collapses to `height:auto`.

- [ ] **Step 6: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/motion/useScrollProgress`.

- [ ] **Step 7: Create `components/motion/useScrollProgress.ts`**

```ts
'use client'

import { type RefObject, useEffect, useState } from 'react'
import { subscribe } from './scrollStore'

/**
 * How far a section has travelled through the viewport, 0 to 1.
 * `top` is the section's bounding-rect top, negative once it scrolls past.
 */
export function progressFor(top: number, sectionHeight: number, viewportHeight: number): number {
  const travel = sectionHeight - viewportHeight
  if (travel <= 0) return 0
  const raw = -top / travel
  return Math.max(0, Math.min(1, raw))
}

export function useScrollProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const el = ref.current
      if (!el) return
      setProgress(progressFor(el.getBoundingClientRect().top, el.offsetHeight, window.innerHeight))
    }

    update()
    return subscribe(update)
  }, [ref])

  return progress
}
```

- [ ] **Step 8: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 5 progress tests.

- [ ] **Step 9: Write the failing Reveal test**

Create `components/motion/Reveal.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Reveal } from '@/components/motion/Reveal'
import { triggerIntersection } from '@/test/observer'

describe('Reveal', () => {
  it('renders its children', () => {
    render(<Reveal>hello</Reveal>)
    expect(screen.getByText('hello')).toBeInTheDocument()
  })

  it('starts hidden and becomes visible on intersection', () => {
    render(<Reveal>content</Reveal>)
    const el = screen.getByText('content')

    expect(el).toHaveClass('reveal')
    expect(el).not.toHaveClass('in')

    triggerIntersection(true)
    expect(el).toHaveClass('in')
  })

  it('merges a caller-supplied className', () => {
    render(<Reveal className="custom">content</Reveal>)
    expect(screen.getByText('content')).toHaveClass('custom')
  })

  it('applies a stagger delay as an inline transition-delay', () => {
    render(<Reveal delay={120}>content</Reveal>)
    expect(screen.getByText('content')).toHaveStyle({ transitionDelay: '120ms' })
  })
})
```

- [ ] **Step 10: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/motion/Reveal`.

- [ ] **Step 11: Create `components/motion/Reveal.tsx`**

```tsx
'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
}

/**
 * One-shot fade and rise as the element enters the viewport.
 * Matches the .reveal / .reveal.in pair in globals.css, which also carries
 * the prefers-reduced-motion kill switch.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true)
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.16, rootMargin: '0px 0px -8% 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={['reveal', shown ? 'in' : '', className].filter(Boolean).join(' ')}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}
```

- [ ] **Step 12: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 4 Reveal tests.

- [ ] **Step 13: Commit**

```bash
git add -A
git commit -m "feat: add motion primitives over a single shared scroll listener"
```

---

### Task 6: Nav, locale toggle, and footer

**Files:**
- Create: `components/Nav.tsx`, `components/Nav.module.css`, `components/LocaleToggle.tsx`, `components/LocaleToggle.module.css`, `components/Footer.tsx`, `components/Footer.module.css`, `components/BrandMark.tsx`
- Modify: `app/[locale]/page.tsx`
- Test: `components/LocaleToggle.test.tsx`, `components/Nav.test.tsx`

**Interfaces:**
- Consumes: `SiteContent` (Task 3), `Locale`, `LOCALES` (Task 4), `subscribe` (Task 5).
- Produces:
  - `<Nav content={SiteContent} locale={Locale} />`
  - `<LocaleToggle locale={Locale} />`
  - `<Footer content={SiteContent} locale={Locale} />`
  - `<BrandMark className?: string />`, the Kairos isotipo as inline SVG.

- [ ] **Step 1: Write the failing locale toggle test**

Create `components/LocaleToggle.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LocaleToggle } from '@/components/LocaleToggle'

vi.mock('next/navigation', () => ({
  usePathname: () => '/es',
}))

describe('LocaleToggle', () => {
  it('links to the other locale', () => {
    render(<LocaleToggle locale="es" />)
    expect(screen.getByRole('link', { name: /english/i })).toHaveAttribute('href', '/en')
  })

  it('marks the current locale for assistive technology', () => {
    render(<LocaleToggle locale="es" />)
    expect(screen.getByRole('link', { name: /english/i })).toHaveAttribute('lang', 'en')
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/LocaleToggle`.

- [ ] **Step 3: Create `components/LocaleToggle.module.css`**

```css
.toggle{
  font-family:var(--font-mono);
  font-size:12px;
  font-weight:500;
  letter-spacing:.08em;
  text-transform:uppercase;
  color:var(--ink-2);
  padding:6px 10px;
  border-radius:980px;
  transition:color .25s var(--ease),background .25s var(--ease);
}
.toggle:hover{color:var(--ink);background:var(--hair-2);}
```

- [ ] **Step 4: Create `components/LocaleToggle.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Locale } from '@/lib/locales'
import styles from './LocaleToggle.module.css'

const LABEL: Record<Locale, string> = { es: 'Español', en: 'English' }

export function LocaleToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname()
  const other: Locale = locale === 'es' ? 'en' : 'es'
  const href = pathname.replace(/^\/(es|en)/, `/${other}`) || `/${other}`

  return (
    <Link className={styles.toggle} href={href} lang={other} hrefLang={other}>
      {LABEL[other]}
    </Link>
  )
}
```

Swapping only the first path segment preserves the rest of the URL, and Next's client navigation keeps scroll position, so a reader switching language stays where they were.

- [ ] **Step 5: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 2 toggle tests.

- [ ] **Step 6: Create `components/BrandMark.tsx`**

The Kairos isotipo is an angular geometric X. Inline SVG rather than a PNG, so it inherits `currentColor` and stays crisp.

```tsx
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" role="img" aria-label="Kairos" fill="none">
      <path d="M4 3 L14 16 L4 29 L10.5 29 L20.5 16 L10.5 3 Z" fill="currentColor" />
      <path d="M18.5 16 L28 3 L21.5 3 L15.5 11.2 Z" fill="currentColor" opacity=".55" />
      <path d="M15.5 20.8 L21.5 29 L28 29 L18.5 16 Z" fill="currentColor" opacity=".55" />
    </svg>
  )
}
```

If the real isotipo files are added to `public/` later, replace this component's body with an `<Image>` and nothing else changes.

- [ ] **Step 7: Write the failing Nav test**

Create `components/Nav.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Nav } from '@/components/Nav'
import { es } from '@/content/es'

vi.mock('next/navigation', () => ({
  usePathname: () => '/es',
}))

describe('Nav', () => {
  it('renders the brand and the CTA from content', () => {
    render(<Nav content={es} locale="es" />)
    expect(screen.getByRole('img', { name: 'Kairos' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: es.nav.cta })).toHaveAttribute('href', '#contact')
  })

  it('offers a skip link as the first focusable element', () => {
    render(<Nav content={es} locale="es" />)
    expect(screen.getByRole('link', { name: es.nav.skipToContent })).toHaveAttribute(
      'href',
      '#main',
    )
  })
})
```

- [ ] **Step 8: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/Nav`.

- [ ] **Step 9: Create `components/Nav.module.css`**

```css
.nav{
  position:fixed;inset:0 0 auto 0;z-index:100;height:56px;display:flex;align-items:center;
  border-bottom:1px solid transparent;
  transition:background .4s var(--ease-io),backdrop-filter .4s var(--ease-io),border-color .4s var(--ease-io);
}
.nav.solid{
  background:rgba(255,255,255,.72);
  backdrop-filter:saturate(180%) blur(20px);
  -webkit-backdrop-filter:saturate(180%) blur(20px);
  border-bottom:1px solid var(--hair);
}
.inner{display:flex;align-items:center;justify-content:space-between;width:100%;}
.brand{display:inline-flex;align-items:center;gap:9px;font-family:var(--font-display);
  font-weight:800;font-size:19px;letter-spacing:-.02em;color:var(--ink);}
.mark{height:20px;width:20px;color:var(--brand);}
.right{display:flex;align-items:center;gap:10px;}
.mini{font-size:14px;font-weight:500;padding:8px 16px;border-radius:980px;
  background:var(--accent);color:var(--accent-ink);
  transition:background .25s var(--ease),transform .25s var(--ease);}
.mini:hover{background:var(--accent-deep);transform:translateY(-1px);}

.skip{
  position:absolute;left:-9999px;top:8px;
  background:var(--ink);color:#fff;padding:10px 16px;border-radius:10px;font-size:14px;
}
.skip:focus{left:24px;z-index:200;}
```

- [ ] **Step 10: Create `components/Nav.tsx`**

```tsx
'use client'

import { useEffect, useState } from 'react'
import type { SiteContent } from '@/content/types'
import type { Locale } from '@/lib/locales'
import { subscribe } from '@/components/motion/scrollStore'
import { BrandMark } from './BrandMark'
import { LocaleToggle } from './LocaleToggle'
import styles from './Nav.module.css'

export function Nav({ content, locale }: { content: SiteContent; locale: Locale }) {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const update = () => setSolid(window.scrollY > 12)
    update()
    return subscribe(update)
  }, [])

  return (
    <header className={`${styles.nav} ${solid ? styles.solid : ''}`}>
      <div className={`wrap ${styles.inner}`}>
        <a className={styles.skip} href="#main">
          {content.nav.skipToContent}
        </a>
        <span className={styles.brand}>
          <BrandMark className={styles.mark} />
          Kairos
        </span>
        <div className={styles.right}>
          <LocaleToggle locale={locale} />
          <a className={styles.mini} href="#contact">
            {content.nav.cta}
          </a>
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 11: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 2 Nav tests.

- [ ] **Step 12: Create `components/Footer.module.css` and `components/Footer.tsx`**

`components/Footer.module.css`:

```css
.footer{background:var(--bg-alt);border-top:1px solid var(--hair);padding:54px 0 40px;}
.inner{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;
  font-size:13px;color:var(--ink-3);}
.brand{display:inline-flex;align-items:center;gap:9px;font-family:var(--font-display);
  font-weight:800;font-size:16px;color:var(--ink);letter-spacing:-.02em;}
.mark{height:17px;width:17px;color:var(--brand);}
.tagline{color:var(--ink-3);}
.site{color:var(--accent);font-weight:500;}
```

`components/Footer.tsx`:

```tsx
import type { SiteContent } from '@/content/types'
import type { Locale } from '@/lib/locales'
import { BrandMark } from './BrandMark'
import { LocaleToggle } from './LocaleToggle'
import styles from './Footer.module.css'

export function Footer({ content, locale }: { content: SiteContent; locale: Locale }) {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <span className={styles.brand}>
          <BrandMark className={styles.mark} />
          Kairos
        </span>
        <span className={styles.tagline}>{content.footer.tagline}</span>
        <span className={styles.site}>aikairos.co</span>
        <LocaleToggle locale={locale} />
      </div>
    </footer>
  )
}
```

- [ ] **Step 13: Wire chrome into the page**

Replace `app/[locale]/page.tsx`:

```tsx
import { notFound } from 'next/navigation'
import { getContent } from '@/content'
import { isLocale } from '@/lib/locales'
import { Nav } from '@/components/Nav'
import { Footer } from '@/components/Footer'

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const content = getContent(locale)

  return (
    <>
      <Nav content={content} locale={locale} />
      <main id="main" />
      <Footer content={content} locale={locale} />
    </>
  )
}
```

- [ ] **Step 14: Verify build and tests**

```bash
npm test && npm run build
```

Expected: all tests pass, build completes.

- [ ] **Step 15: Commit**

```bash
git add -A
git commit -m "feat: add nav, locale toggle, and footer"
```

---

### Task 7: Hero and partners sections

**Files:**
- Create: `components/sections/Hero.tsx`, `components/sections/Hero.module.css`, `components/sections/Partners.tsx`, `components/sections/Partners.module.css`
- Modify: `app/[locale]/page.tsx`
- Test: `components/sections/Hero.test.tsx`

**Interfaces:**
- Consumes: `SiteContent`, `Reveal`.
- Produces: `<Hero content={SiteContent} />`, `<Partners content={SiteContent} />`.

- [ ] **Step 1: Write the failing Hero test**

Create `components/sections/Hero.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Hero } from '@/components/sections/Hero'
import { es } from '@/content/es'
import { en } from '@/content/en'

describe('Hero', () => {
  it('renders the full headline as one heading', () => {
    render(<Hero content={es} />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('Sistemas de IA que entienden tu operación.')
  })

  it('puts the accent word in its own element so only it is coloured', () => {
    const { container } = render(<Hero content={es} />)
    const accent = container.querySelector('h1 span')
    expect(accent).toHaveTextContent(es.hero.titleAccent)
  })

  it('links the primary CTA to the contact section', () => {
    render(<Hero content={es} />)
    expect(screen.getByRole('link', { name: es.hero.ctaPrimary })).toHaveAttribute(
      'href',
      '#contact',
    )
  })

  it('links the secondary CTA to the how-it-works section', () => {
    render(<Hero content={es} />)
    expect(screen.getByRole('link', { name: es.hero.ctaSecondary })).toHaveAttribute(
      'href',
      '#how',
    )
  })

  it('renders English content when given the English dictionary', () => {
    render(<Hero content={en} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'AI systems that understand your operation.',
    )
  })
})
```

The first test is the one that catches a real bug: splitting a headline across three spans easily produces `Sistemas de IA que entiendentu operación` if the leading and trailing spaces in the content strings get trimmed.

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/sections/Hero`.

- [ ] **Step 3: Create `components/sections/Hero.module.css`**

```css
.hero{position:relative;padding:170px 0 90px;text-align:center;overflow:hidden;}
.glow{
  position:absolute;top:2%;left:50%;transform:translateX(-50%);
  width:860px;max-width:120vw;height:560px;pointer-events:none;z-index:0;filter:blur(10px);
  background:radial-gradient(closest-side,var(--accent-tint),transparent 70%);
}
.inner{position:relative;z-index:1;}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:15px;font-weight:500;
  color:var(--accent);margin-bottom:16px;}
.dot{width:6px;height:6px;border-radius:50%;background:var(--brand);
  box-shadow:0 0 0 4px var(--accent-tint);}
.title{font-size:clamp(42px,8vw,92px);line-height:1.02;letter-spacing:-.04em;
  max-width:15ch;margin:0 auto;text-wrap:balance;}
.title span{color:var(--accent);}
.sub{font-size:clamp(18px,2.1vw,23px);color:var(--ink-2);font-weight:400;
  max-width:46ch;margin:24px auto 0;line-height:1.42;}
.ctaRow{display:flex;gap:12px;justify-content:center;margin-top:32px;flex-wrap:wrap;}
@media(max-width:640px){.hero{padding:130px 0 70px;}}
```

- [ ] **Step 4: Create `components/sections/Hero.tsx`**

```tsx
import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import styles from './Hero.module.css'

export function Hero({ content }: { content: SiteContent }) {
  const { hero } = content

  return (
    <header className={styles.hero}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={`wrap ${styles.inner}`}>
        <Reveal className={styles.eyebrow}>
          <span className={styles.dot} aria-hidden="true" />
          {hero.eyebrow}
        </Reveal>

        <Reveal delay={80}>
          <h1 className={styles.title}>
            {hero.titleLead}
            <span>{hero.titleAccent}</span>
            {hero.titleTail}
          </h1>
        </Reveal>

        <Reveal delay={160}>
          <p className={styles.sub}>{hero.sub}</p>
        </Reveal>

        <Reveal delay={240} className={styles.ctaRow}>
          <a className="cta" href="#contact">
            {hero.ctaPrimary}
          </a>
          <a className="cta cta-ghost" href="#how">
            {hero.ctaSecondary}
          </a>
        </Reveal>
      </div>
    </header>
  )
}
```

- [ ] **Step 5: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 5 Hero tests.

- [ ] **Step 6: Create `components/sections/Partners.module.css`**

```css
.partners{padding:16px 0 84px;text-align:center;}
.kicker{font-family:var(--font-mono);font-size:12px;letter-spacing:.14em;
  text-transform:uppercase;color:var(--ink-3);margin-bottom:22px;}
.names{display:flex;flex-wrap:wrap;gap:14px 40px;justify-content:center;align-items:center;}
.name{font-family:var(--font-display);font-weight:700;font-size:22px;
  letter-spacing:-.02em;color:var(--ink-3);
  transition:color .35s var(--ease);}
.name:hover{color:var(--ink-2);}
```

Names are set as type rather than logos. See the spec: no partner logo files exist, and reconstructing a partner's mark from memory would mean inventing brand assets.

- [ ] **Step 7: Create `components/sections/Partners.tsx`**

```tsx
import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import styles from './Partners.module.css'

export function Partners({ content }: { content: SiteContent }) {
  const { partners } = content
  if (partners.names.length === 0) return null

  return (
    <section className={styles.partners}>
      <div className="wrap">
        <Reveal>
          <p className={styles.kicker}>{partners.kicker}</p>
          <ul className={styles.names}>
            {partners.names.map((name) => (
              <li key={name} className={styles.name}>
                {name}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
```

The empty-list guard means dropping the band before launch is a one-line content edit, not a code change. That matters because partner name clearance is an open item in the spec.

- [ ] **Step 8: Add both sections to the page**

In `app/[locale]/page.tsx`, add the imports and replace `<main id="main" />`:

```tsx
import { Hero } from '@/components/sections/Hero'
import { Partners } from '@/components/sections/Partners'
```

```tsx
      <main id="main">
        <Hero content={content} />
        <Partners content={content} />
      </main>
```

- [ ] **Step 9: Verify build and tests**

```bash
npm test && npm run build
```

Expected: all green.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: add hero and partners sections"
```

---

### Task 8: Scroll-fill statement section

**Files:**
- Create: `components/sections/Statement.tsx`, `components/sections/Statement.module.css`
- Modify: `app/[locale]/page.tsx`
- Test: `components/sections/Statement.test.tsx`

**Interfaces:**
- Consumes: `SiteContent`, `useScrollProgress`, `prefersReducedMotion`.
- Produces: `<Statement content={SiteContent} />`, plus the exported pure helper `litCount(progress: number, total: number): number`.

- [ ] **Step 1: Write the failing test**

Create `components/sections/Statement.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Statement, litCount } from '@/components/sections/Statement'
import { es } from '@/content/es'

describe('litCount', () => {
  it('lights nothing at the start', () => {
    expect(litCount(0, 10)).toBe(0)
  })

  it('lights everything at the end', () => {
    expect(litCount(1, 10)).toBe(10)
  })

  it('lights proportionally in between', () => {
    expect(litCount(0.5, 10)).toBe(5)
  })

  it('never exceeds the word count', () => {
    expect(litCount(2, 10)).toBe(10)
    expect(litCount(-1, 10)).toBe(0)
  })
})

describe('Statement', () => {
  it('renders every word of the sentence', () => {
    render(<Statement content={es} />)
    const full = `${es.statement.lead}${es.statement.accent}${es.statement.tail}`
    for (const word of full.split(/\s+/).filter(Boolean)) {
      expect(screen.getAllByText(word).length).toBeGreaterThan(0)
    }
  })

  it('exposes the sentence to assistive technology as one readable string', () => {
    render(<Statement content={es} />)
    const full = `${es.statement.lead}${es.statement.accent}${es.statement.tail}`
    expect(screen.getByRole('heading', { level: 2 })).toHaveAccessibleName(full.replace(/\s+/g, ' ').trim())
  })
})
```

Splitting a sentence into one span per word is exactly the pattern that produces a screen-reader experience of disconnected words, so the accessibility assertion is not decoration.

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/sections/Statement`.

- [ ] **Step 3: Create `components/sections/Statement.module.css`**

```css
.fill{height:210vh;position:relative;}
.stage{position:sticky;top:0;height:100vh;display:grid;place-items:center;
  text-align:center;padding:0 24px;}
.line{font-family:var(--font-display);max-width:15ch;font-size:clamp(32px,6vw,76px);
  font-weight:800;letter-spacing:-.03em;line-height:1.08;}
.word{color:var(--dim);transition:color .35s var(--ease);}
.lit{color:var(--ink);}
.accent.lit{color:var(--accent);}

@media(prefers-reduced-motion:reduce){
  .fill{height:auto;}
  .stage{position:static;height:auto;padding:110px 24px;}
  .word{color:var(--ink)!important;}
  .accent{color:var(--accent)!important;}
}
```

Under reduced motion the section collapses from 210vh to its natural height and every word is already lit. A 210vh section that never animates is two screens of dead scrolling.

- [ ] **Step 4: Create `components/sections/Statement.tsx`**

```tsx
'use client'

import { useMemo, useRef } from 'react'
import type { SiteContent } from '@/content/types'
import { useScrollProgress } from '@/components/motion/useScrollProgress'
import { prefersReducedMotion } from '@/components/motion/scrollStore'
import styles from './Statement.module.css'

export function litCount(progress: number, total: number): number {
  return Math.max(0, Math.min(total, Math.round(progress * total)))
}

type Word = { text: string; accent: boolean }

function toWords(lead: string, accent: string, tail: string): Word[] {
  const part = (text: string, isAccent: boolean): Word[] =>
    text
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => ({ text: w, accent: isAccent }))

  return [...part(lead, false), ...part(accent, true), ...part(tail, false)]
}

export function Statement({ content }: { content: SiteContent }) {
  const ref = useRef<HTMLElement | null>(null)
  const progress = useScrollProgress(ref)
  const { lead, accent, tail } = content.statement

  const words = useMemo(() => toWords(lead, accent, tail), [lead, accent, tail])
  const sentence = `${lead}${accent}${tail}`.replace(/\s+/g, ' ').trim()

  const reduced = prefersReducedMotion()
  const lit = reduced ? words.length : litCount(progress, words.length)

  return (
    <section className={styles.fill} ref={ref}>
      <div className={styles.stage}>
        {/* aria-label carries the whole sentence so assistive technology reads
            it as prose rather than as a list of disconnected words. */}
        <h2 className={styles.line} aria-label={sentence}>
          <span aria-hidden="true">
            {words.map((word, i) => (
              <span
                key={`${word.text}-${i}`}
                className={[
                  styles.word,
                  word.accent ? styles.accent : '',
                  i < lit ? styles.lit : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {word.text}
                {i < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </span>
        </h2>
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 6 Statement tests.

- [ ] **Step 6: Add the section to the page**

In `app/[locale]/page.tsx`, import `Statement` and place it after `<Partners />`:

```tsx
import { Statement } from '@/components/sections/Statement'
```

```tsx
        <Partners content={content} />
        <Statement content={content} />
```

- [ ] **Step 7: Verify build and tests**

```bash
npm test && npm run build
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add scroll-fill statement section"
```

---

### Task 9: Pinned how-it-works section

**Files:**
- Create: `components/sections/HowItWorks.tsx`, `components/sections/HowItWorks.module.css`, `components/sections/SystemCore.tsx`
- Modify: `app/[locale]/page.tsx`
- Test: `components/sections/HowItWorks.test.tsx`

**Interfaces:**
- Consumes: `SiteContent`, `useScrollProgress`, `prefersReducedMotion`.
- Produces: `<HowItWorks content={SiteContent} />`, `<SystemCore progress={number} />`, and the pure helper `calloutVisible(progress: number, index: number): boolean`.

- [ ] **Step 1: Write the failing test**

Create `components/sections/HowItWorks.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HowItWorks, calloutVisible } from '@/components/sections/HowItWorks'
import { es } from '@/content/es'

describe('calloutVisible', () => {
  it('hides every callout at the start', () => {
    for (let i = 0; i < 4; i++) expect(calloutVisible(0, i)).toBe(false)
  })

  it('reveals callouts in order as progress grows', () => {
    expect(calloutVisible(0.15, 0)).toBe(true)
    expect(calloutVisible(0.15, 1)).toBe(false)
    expect(calloutVisible(0.35, 1)).toBe(true)
    expect(calloutVisible(0.35, 2)).toBe(false)
  })

  it('shows every callout by the end', () => {
    for (let i = 0; i < 4; i++) expect(calloutVisible(1, i)).toBe(true)
  })
})

describe('HowItWorks', () => {
  it('renders the section heading and kicker', () => {
    render(<HowItWorks content={es} />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(es.how.title)
    expect(screen.getByText(es.how.kicker)).toBeInTheDocument()
  })

  it('renders all four callouts with their bodies', () => {
    render(<HowItWorks content={es} />)
    for (const callout of es.how.callouts) {
      expect(screen.getByText(callout.title)).toBeInTheDocument()
      expect(screen.getByText(callout.body)).toBeInTheDocument()
    }
  })

  it('anchors at #how so the hero CTA can reach it', () => {
    const { container } = render(<HowItWorks content={es} />)
    expect(container.querySelector('#how')).not.toBeNull()
  })
})
```

Callout text is present in the DOM from the start and only its opacity animates. That keeps the content available to search engines and screen readers regardless of scroll position.

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/sections/HowItWorks`.

- [ ] **Step 3: Create `components/sections/SystemCore.tsx`**

The central object of the pinned scene: an inline SVG of a Kairos system, with signal flowing inward and outward. Uses the design system's status-mark language.

```tsx
export function SystemCore({ progress }: { progress: number }) {
  const scale = 0.9 + progress * 0.16

  return (
    <svg
      viewBox="0 0 320 320"
      width="320"
      height="320"
      role="img"
      aria-label="Kairos system core"
      style={{ transform: `scale(${scale})`, transition: 'transform .1s linear' }}
    >
      <circle cx="160" cy="160" r="126" fill="none" stroke="var(--hair)" strokeWidth="1" />
      <circle
        cx="160"
        cy="160"
        r="94"
        fill="none"
        stroke="var(--hair)"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      {/* four inbound spokes, one per callout */}
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1="160"
          y1="160"
          x2={160 + 126 * Math.cos((deg * Math.PI) / 180)}
          y2={160 + 126 * Math.sin((deg * Math.PI) / 180)}
          stroke="var(--hair)"
          strokeWidth="1"
        />
      ))}

      {/* node markers on the outer ring */}
      {[0, 90, 180, 270].map((deg, i) => (
        <circle
          key={deg}
          cx={160 + 126 * Math.cos((deg * Math.PI) / 180)}
          cy={160 + 126 * Math.sin((deg * Math.PI) / 180)}
          r="6"
          fill={progress > 0.12 + i * 0.18 ? 'var(--brand)' : 'transparent'}
          stroke="var(--ink-3)"
          strokeWidth="1.5"
        />
      ))}

      {/* the core */}
      <circle cx="160" cy="160" r="52" fill="var(--ink)" />
      <circle cx="160" cy="160" r="9" fill="var(--brand)" />
      <text
        x="160"
        y="205"
        textAnchor="middle"
        fontFamily="var(--font-mono)"
        fontSize="11"
        letterSpacing="1.6"
        fill="var(--ink-3)"
      >
        KAIROS
      </text>
    </svg>
  )
}
```

- [ ] **Step 4: Create `components/sections/HowItWorks.module.css`**

```css
.pin{height:260vh;position:relative;background:var(--bg-alt);}
.stage{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;
  align-items:center;justify-content:center;overflow:hidden;}
.head{text-align:center;margin-bottom:10px;}
.head h2{font-size:clamp(28px,4.4vw,48px);}
.cluster{position:relative;width:min(760px,92vw);height:460px;display:grid;place-items:center;}
.callout{position:absolute;width:210px;opacity:0;transform:translateY(14px);
  transition:opacity .6s var(--ease),transform .6s var(--ease);}
.calloutOn{opacity:1;transform:none;}
.dot{width:9px;height:9px;border-radius:50%;background:var(--brand);
  box-shadow:0 0 0 5px var(--accent-tint);margin-bottom:10px;}
.callout h3{font-size:19px;}
.callout p{font-size:14px;color:var(--ink-2);margin-top:5px;line-height:1.45;}
.c0{top:30px;left:0;text-align:right;} .c0 .dot{margin-left:auto;}
.c1{top:30px;right:0;}
.c2{bottom:30px;left:0;text-align:right;} .c2 .dot{margin-left:auto;}
.c3{bottom:30px;right:0;}

@media(max-width:900px){
  .pin{height:auto;}
  .stage{position:static;height:auto;padding:88px 0;}
  .cluster{height:auto;width:100%;grid-template-columns:repeat(2,1fr);
    gap:30px 24px;padding:40px 24px 0;}
  .core{grid-column:1/-1;order:-1;margin-bottom:10px;}
  .callout{position:static;width:auto;opacity:1;transform:none;text-align:left!important;}
  .callout .dot{margin:0 0 10px 0!important;}
}
@media(prefers-reduced-motion:reduce){
  .pin{height:auto;}
  .stage{position:static;height:auto;padding:88px 0;}
  .callout{opacity:1!important;transform:none!important;}
}
```

- [ ] **Step 5: Create `components/sections/HowItWorks.tsx`**

```tsx
'use client'

import { useRef } from 'react'
import type { SiteContent } from '@/content/types'
import { useScrollProgress } from '@/components/motion/useScrollProgress'
import { prefersReducedMotion } from '@/components/motion/scrollStore'
import { Reveal } from '@/components/motion/Reveal'
import { SystemCore } from './SystemCore'
import styles from './HowItWorks.module.css'

/** Callouts appear one at a time as the pinned section scrolls. */
export function calloutVisible(progress: number, index: number): boolean {
  return progress > 0.12 + index * 0.18
}

const POSITION = [styles.c0, styles.c1, styles.c2, styles.c3]

export function HowItWorks({ content }: { content: SiteContent }) {
  const ref = useRef<HTMLElement | null>(null)
  const progress = useScrollProgress(ref)
  const reduced = prefersReducedMotion()

  return (
    <section className={styles.pin} id="how" ref={ref}>
      <div className={styles.stage}>
        <Reveal className={styles.head}>
          <p className="kicker">{content.how.kicker}</p>
          <h2>{content.how.title}</h2>
        </Reveal>

        <div className={styles.cluster}>
          <div className={styles.core}>
            <SystemCore progress={reduced ? 1 : progress} />
          </div>

          {content.how.callouts.map((callout, i) => (
            <div
              key={callout.title}
              className={[
                styles.callout,
                POSITION[i],
                reduced || calloutVisible(progress, i) ? styles.calloutOn : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className={styles.dot} aria-hidden="true" />
              <h3>{callout.title}</h3>
              <p>{callout.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

`POSITION` is indexed by callout order and has exactly four entries. Task 3's content test asserts exactly four callouts, so a fifth added to content fails the suite rather than rendering unpositioned.

- [ ] **Step 6: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 6 HowItWorks tests.

- [ ] **Step 7: Add the section to the page**

```tsx
import { HowItWorks } from '@/components/sections/HowItWorks'
```

```tsx
        <Statement content={content} />
        <HowItWorks content={content} />
```

- [ ] **Step 8: Verify build and tests**

```bash
npm test && npm run build
```

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: add pinned how-it-works section with system core diagram"
```

---

### Task 10: Pillars section

**Files:**
- Create: `components/sections/Pillars.tsx`, `components/sections/Pillars.module.css`, `components/sections/TelemetryVisual.tsx`, `components/sections/PrivateVisual.tsx`
- Modify: `app/[locale]/page.tsx`
- Test: `components/sections/Pillars.test.tsx`

**Interfaces:**
- Consumes: `SiteContent`, `Reveal`.
- Produces: `<Pillars content={SiteContent} />`.

- [ ] **Step 1: Write the failing test**

Create `components/sections/Pillars.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Pillars } from '@/components/sections/Pillars'
import { es } from '@/content/es'

describe('Pillars', () => {
  it('renders every pillar from content', () => {
    render(<Pillars content={es} />)
    for (const pillar of es.pillars) {
      expect(screen.getByText(pillar.title)).toBeInTheDocument()
      expect(screen.getByText(pillar.body)).toBeInTheDocument()
      expect(screen.getByText(pillar.kicker)).toBeInTheDocument()
    }
  })

  it('renders one heading per pillar', () => {
    render(<Pillars content={es} />)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(es.pillars.length)
  })

  it('hides decorative visuals from assistive technology', () => {
    const { container } = render(<Pillars content={es} />)
    const visuals = container.querySelectorAll('[data-visual]')
    expect(visuals.length).toBe(es.pillars.length)
    for (const v of visuals) expect(v).toHaveAttribute('aria-hidden', 'true')
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/sections/Pillars`.

- [ ] **Step 3: Create `components/sections/TelemetryVisual.tsx`**

An ambient loop suggesting live telemetry, on the light card.

```tsx
import styles from './Pillars.module.css'

const BARS = [0.35, 0.62, 0.48, 0.8, 0.55, 0.72, 0.4, 0.66, 0.5, 0.78, 0.44, 0.6]

export function TelemetryVisual() {
  return (
    <div className={`${styles.visual} ${styles.soft}`} data-visual aria-hidden="true">
      <div className={styles.bars}>
        {BARS.map((height, i) => (
          <span
            key={i}
            className={styles.bar}
            style={{ height: `${height * 100}%`, animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </div>
      <div className={styles.liveTag}>
        <span className={styles.pulse} />
        live
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create `components/sections/PrivateVisual.tsx`**

The dark card showing the trust boundary: data stays inside.

```tsx
import styles from './Pillars.module.css'

export function PrivateVisual() {
  return (
    <div className={`${styles.visual} ${styles.dark}`} data-visual aria-hidden="true">
      <div className={styles.boundary}>
        <span className={styles.boundaryLabel}>tu infraestructura</span>
        <div className={styles.nodes}>
          <span className={styles.node} />
          <span className={styles.node} />
          <span className={styles.node} />
        </div>
      </div>
    </div>
  )
}
```

The visual's one string is a label inside a decorative, `aria-hidden` graphic rather than site copy, so it does not belong in the content dictionaries. If it ever needs translating, move it to `SiteContent`.

- [ ] **Step 5: Create `components/sections/Pillars.module.css`**

```css
.band{padding:112px 0;}
.pillar{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center;margin-bottom:100px;}
.pillar:last-child{margin-bottom:0;}
.flip .visual{order:2;}
.pillar h3{font-size:clamp(26px,3.4vw,40px);}
.lead{font-size:19px;color:var(--ink-2);margin-top:16px;line-height:1.55;max-width:46ch;}

.visual{height:380px;border-radius:24px;position:relative;overflow:hidden;
  border:1px solid var(--hair);
  box-shadow:0 1px 2px rgba(0,0,0,.04),0 10px 30px rgba(0,0,0,.06);
  display:flex;align-items:center;justify-content:center;}
.soft{background:linear-gradient(160deg,#fbfcfd,#eef1f4);}
.dark{background:linear-gradient(160deg,#121417,#20262e);border-color:transparent;}

.bars{display:flex;align-items:flex-end;gap:7px;height:190px;}
.bar{width:9px;border-radius:980px;background:var(--brand);opacity:.75;
  animation:pulseBar 2.4s var(--ease-io) infinite;}
@keyframes pulseBar{0%,100%{transform:scaleY(.55);opacity:.45;}50%{transform:scaleY(1);opacity:.95;}}

.liveTag{position:absolute;top:20px;right:20px;display:inline-flex;align-items:center;gap:7px;
  font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;
  color:var(--ink-3);}
.pulse{width:7px;height:7px;border-radius:50%;background:var(--brand);
  animation:breathe 1.8s var(--ease-io) infinite;}
@keyframes breathe{0%,100%{transform:scale(1);opacity:1;}50%{transform:scale(1.35);opacity:.6;}}

.boundary{width:76%;height:64%;border:1.5px dashed rgba(255,255,255,.28);border-radius:18px;
  position:relative;display:flex;align-items:center;justify-content:center;}
.boundaryLabel{position:absolute;top:-11px;left:20px;padding:0 9px;background:#171a1e;
  font-family:var(--font-mono);font-size:11px;letter-spacing:.1em;color:rgba(255,255,255,.55);}
.nodes{display:flex;gap:20px;}
.node{width:16px;height:16px;border-radius:50%;background:var(--brand);opacity:.85;
  animation:breathe 2.6s var(--ease-io) infinite;}
.node:nth-child(2){animation-delay:.5s;}
.node:nth-child(3){animation-delay:1s;}

@media(max-width:860px){
  .pillar{grid-template-columns:1fr;gap:32px;margin-bottom:72px;}
  .flip .visual{order:0;}
  .visual{height:300px;}
}
```

- [ ] **Step 6: Create `components/sections/Pillars.tsx`**

```tsx
import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import { TelemetryVisual } from './TelemetryVisual'
import { PrivateVisual } from './PrivateVisual'
import styles from './Pillars.module.css'

const VISUALS = [TelemetryVisual, PrivateVisual]

export function Pillars({ content }: { content: SiteContent }) {
  return (
    <section className={styles.band}>
      <div className="wrap">
        {content.pillars.map((pillar, i) => {
          const Visual = VISUALS[i]
          return (
            <div
              key={pillar.title}
              className={`${styles.pillar} ${i % 2 === 1 ? styles.flip : ''}`}
            >
              <Reveal>
                <Visual />
              </Reveal>
              <Reveal delay={100}>
                <p className="kicker">{pillar.kicker}</p>
                <h3>{pillar.title}</h3>
                <p className={styles.lead}>{pillar.body}</p>
              </Reveal>
            </div>
          )
        })}
      </div>
    </section>
  )
}
```

`VISUALS` has exactly two entries and Task 3's content test asserts exactly two pillars, so the two stay in step.

- [ ] **Step 7: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 3 Pillars tests.

- [ ] **Step 8: Add the section to the page**

```tsx
import { Pillars } from '@/components/sections/Pillars'
```

```tsx
        <HowItWorks content={content} />
        <Pillars content={content} />
```

- [ ] **Step 9: Verify build and tests**

```bash
npm test && npm run build
```

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: add pillars section with ambient telemetry and privacy visuals"
```

---

### Task 11: Contact form and API route

**Files:**
- Create: `lib/rateLimit.ts`, `lib/contactSchema.ts`, `app/api/contact/route.ts`, `components/sections/Contact.tsx`, `components/sections/Contact.module.css`
- Modify: `app/[locale]/page.tsx`
- Test: `lib/rateLimit.test.ts`, `app/api/contact/route.test.ts`, `components/sections/Contact.test.tsx`

**Interfaces:**
- Consumes: `SiteContent`.
- Produces:
  - `checkRateLimit(key: string, now?: number): boolean` and `resetRateLimit(): void` from `lib/rateLimit.ts`
  - `contactSchema`, `type ContactInput`, `type FieldError = 'required' | 'email'` from `lib/contactSchema.ts`
  - `POST(request: Request): Promise<Response>` from `app/api/contact/route.ts`
  - `<Contact content={SiteContent} />`

- [ ] **Step 1: Write the failing rate limit test**

Create `lib/rateLimit.test.ts`:

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { checkRateLimit, resetRateLimit, WINDOW_MS, MAX_PER_WINDOW } from '@/lib/rateLimit'

beforeEach(() => {
  resetRateLimit()
})

describe('checkRateLimit', () => {
  it('allows requests up to the limit', () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) {
      expect(checkRateLimit('1.2.3.4', 1000)).toBe(true)
    }
  })

  it('blocks the request after the limit', () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) checkRateLimit('1.2.3.4', 1000)
    expect(checkRateLimit('1.2.3.4', 1000)).toBe(false)
  })

  it('tracks each key independently', () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) checkRateLimit('1.2.3.4', 1000)
    expect(checkRateLimit('5.6.7.8', 1000)).toBe(true)
  })

  it('allows again once the window has passed', () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) checkRateLimit('1.2.3.4', 1000)
    expect(checkRateLimit('1.2.3.4', 1000)).toBe(false)
    expect(checkRateLimit('1.2.3.4', 1000 + WINDOW_MS + 1)).toBe(true)
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/lib/rateLimit`.

- [ ] **Step 3: Create `lib/rateLimit.ts`**

```ts
export const WINDOW_MS = 60_000
export const MAX_PER_WINDOW = 5

type Bucket = { count: number; startedAt: number }

const buckets = new Map<string, Bucket>()

/**
 * Fixed-window limiter.
 *
 * This is deliberately in-memory: it resets on every deploy and does not
 * coordinate across instances. It is a speed bump against casual scraping,
 * not a security control. If the site ever runs on more than one instance,
 * replace this with something shared rather than trusting it.
 */
export function checkRateLimit(key: string, now: number = Date.now()): boolean {
  const bucket = buckets.get(key)

  if (!bucket || now - bucket.startedAt > WINDOW_MS) {
    buckets.set(key, { count: 1, startedAt: now })
    return true
  }

  if (bucket.count >= MAX_PER_WINDOW) return false

  bucket.count += 1
  return true
}

/** Test hook. Not used in application code. */
export function resetRateLimit(): void {
  buckets.clear()
}
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 4 rate limit tests.

- [ ] **Step 5: Create `lib/contactSchema.ts`**

```ts
import { z } from 'zod'

export type FieldError = 'required' | 'email'

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'required').max(120),
  email: z.string().trim().min(1, 'required').email('email').max(200),
  company: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().min(1, 'required').max(4000),
  // Honeypot. Real users never see this field, so anything in it is a bot.
  website: z.string().max(200).optional().default(''),
})

export type ContactInput = z.infer<typeof contactSchema>
```

Zod messages are error *codes*, never prose. The client maps them through `content.contact.errors`, so a Spanish visitor never sees an English validation message.

- [ ] **Step 6: Write the failing route test**

Create `app/api/contact/route.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/contact/route'
import { resetRateLimit, MAX_PER_WINDOW } from '@/lib/rateLimit'

function request(body: unknown, ip = '1.2.3.4'): Request {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  company: 'Analytical Engines',
  message: 'We would like to talk about a pilot.',
}

beforeEach(() => {
  resetRateLimit()
  vi.spyOn(console, 'log').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('POST /api/contact', () => {
  it('accepts a valid submission', async () => {
    const res = await POST(request(valid))
    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ ok: true })
  })

  it('rejects a malformed email with a field error code', async () => {
    const res = await POST(request({ ...valid, email: 'not-an-email' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.ok).toBe(false)
    expect(body.errors.email).toBe('email')
  })

  it('rejects missing required fields', async () => {
    const res = await POST(request({ ...valid, name: '', message: '' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.errors.name).toBe('required')
    expect(body.errors.message).toBe('required')
  })

  it('treats company as optional', async () => {
    const { company: _company, ...withoutCompany } = valid
    const res = await POST(request(withoutCompany))
    expect(res.status).toBe(200)
  })

  it('silently accepts and discards a honeypot submission', async () => {
    const logSpy = vi.spyOn(console, 'log')
    const res = await POST(request({ ...valid, website: 'http://spam.example' }))

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ ok: true })
    expect(logSpy).not.toHaveBeenCalled()
  })

  it('rejects malformed JSON', async () => {
    const res = await POST(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: 'not json',
      }),
    )
    expect(res.status).toBe(400)
  })

  it('rate limits by client IP', async () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) {
      const ok = await POST(request(valid, '9.9.9.9'))
      expect(ok.status).toBe(200)
    }
    const blocked = await POST(request(valid, '9.9.9.9'))
    expect(blocked.status).toBe(429)
    await expect(blocked.json()).resolves.toEqual({ ok: false, error: 'rate_limited' })
  })

  it('does not rate limit a different IP', async () => {
    for (let i = 0; i < MAX_PER_WINDOW; i++) await POST(request(valid, '9.9.9.9'))
    const other = await POST(request(valid, '8.8.8.8'))
    expect(other.status).toBe(200)
  })
})
```

The honeypot test asserts a 200 *and* that nothing was logged. Returning 400 would tell a bot its trap was detected.

- [ ] **Step 7: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/app/api/contact/route`.

- [ ] **Step 8: Create `app/api/contact/route.ts`**

```ts
import { contactSchema, type FieldError } from '@/lib/contactSchema'
import { checkRateLimit } from '@/lib/rateLimit'

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') ?? 'unknown'
}

export async function POST(request: Request): Promise<Response> {
  if (!checkRateLimit(clientIp(request))) {
    return Response.json({ ok: false, error: 'rate_limited' }, { status: 429 })
  }

  let payload: unknown
  try {
    payload = await request.json()
  } catch {
    return Response.json({ ok: false, errors: {} }, { status: 400 })
  }

  const parsed = contactSchema.safeParse(payload)

  if (!parsed.success) {
    const errors: Record<string, FieldError> = {}
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? '')
      // The schema's messages are error codes, not prose. The client
      // localises them via content.contact.errors.
      if (field && !errors[field]) errors[field] = issue.message as FieldError
    }
    return Response.json({ ok: false, errors }, { status: 400 })
  }

  // Honeypot: a real user never sees this field. Return 200 so a bot cannot
  // tell it was caught, but drop the submission on the floor.
  if (parsed.data.website.trim() !== '') {
    return Response.json({ ok: true }, { status: 200 })
  }

  const { name, email, company, message } = parsed.data

  // TODO(resend): replace this log with delivery once the account, verified
  // sending domain, and destination address exist. The swap is:
  //
  //   const { Resend } = await import('resend')
  //   await new Resend(process.env.RESEND_API_KEY!).emails.send({
  //     from: 'Kairos <web@aikairos.co>',
  //     to: process.env.CONTACT_TO!,
  //     replyTo: email,
  //     subject: `Contacto web: ${name}`,
  //     text: `${name} <${email}>\n${company}\n\n${message}`,
  //   })
  //
  // Until then the handler still returns 200, so an unconfigured deploy shows
  // the visitor a success state instead of an error.
  console.log('[contact]', { name, email, company, message })

  return Response.json({ ok: true }, { status: 200 })
}
```

- [ ] **Step 9: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 8 route tests.

- [ ] **Step 10: Write the failing Contact component test**

Create `components/sections/Contact.test.tsx`:

```tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Contact } from '@/components/sections/Contact'
import { es } from '@/content/es'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Contact', () => {
  it('labels every field from content', () => {
    render(<Contact content={es} />)
    expect(screen.getByLabelText(new RegExp(es.contact.labels.name))).toBeInTheDocument()
    expect(screen.getByLabelText(new RegExp(es.contact.labels.email))).toBeInTheDocument()
    expect(screen.getByLabelText(new RegExp(es.contact.labels.message))).toBeInTheDocument()
  })

  it('shows the success message after a successful submit', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 })),
    )
    const user = userEvent.setup()
    render(<Contact content={es} />)

    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.name)), 'Ada')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.email)), 'ada@example.com')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.message)), 'Hola')
    await user.click(screen.getByRole('button', { name: es.contact.submit }))

    await waitFor(() => {
      expect(screen.getByText(es.contact.success)).toBeInTheDocument()
    })
  })

  it('localises a server field error code', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, errors: { email: 'email' } }), { status: 400 }),
      ),
    )
    const user = userEvent.setup()
    render(<Contact content={es} />)

    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.name)), 'Ada')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.email)), 'ada@example.com')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.message)), 'Hola')
    await user.click(screen.getByRole('button', { name: es.contact.submit }))

    await waitFor(() => {
      expect(screen.getByText(es.contact.errors.email)).toBeInTheDocument()
    })
  })

  it('shows the rate limit message on a 429', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: false, error: 'rate_limited' }), { status: 429 }),
      ),
    )
    const user = userEvent.setup()
    render(<Contact content={es} />)

    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.name)), 'Ada')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.email)), 'ada@example.com')
    await user.type(screen.getByLabelText(new RegExp(es.contact.labels.message)), 'Hola')
    await user.click(screen.getByRole('button', { name: es.contact.submit }))

    await waitFor(() => {
      expect(screen.getByText(es.contact.errors.rateLimited)).toBeInTheDocument()
    })
  })
})
```

This test needs `@testing-library/user-event`. Add it: `npm i -D @testing-library/user-event@^14.5.2`.

- [ ] **Step 11: Run the test to verify it fails**

```bash
npm i -D @testing-library/user-event@^14.5.2
npm test
```

Expected: FAIL, cannot resolve `@/components/sections/Contact`.

- [ ] **Step 12: Create `components/sections/Contact.module.css`**

```css
.section{padding:112px 0;background:var(--bg-alt);}
.head{text-align:center;max-width:640px;margin:0 auto 44px;}
.head h2{font-size:clamp(30px,5vw,52px);}
.head p{font-size:19px;color:var(--ink-2);margin-top:16px;}

.form{max-width:620px;margin:0 auto;display:grid;gap:18px;}
.row{display:grid;grid-template-columns:1fr 1fr;gap:18px;}
.field{display:flex;flex-direction:column;gap:7px;}
.label{font-size:14px;font-weight:500;color:var(--ink-2);}
.optional{color:var(--ink-3);font-weight:400;}
.input,.textarea{
  font-family:var(--font);font-size:16px;color:var(--ink);background:#fff;
  border:1px solid var(--hair);border-radius:12px;padding:13px 15px;
  transition:border-color .25s var(--ease),box-shadow .25s var(--ease);
}
.input:focus,.textarea:focus{outline:none;border-color:var(--accent);
  box-shadow:0 0 0 4px var(--accent-tint);}
.textarea{min-height:150px;resize:vertical;}
.error{font-size:13px;color:#b3261e;}
.actions{display:flex;justify-content:center;margin-top:6px;}
.success{text-align:center;font-size:20px;color:var(--ink);padding:40px 0;}

/* honeypot: off-screen, never focusable, never announced */
.honeypot{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;}

@media(max-width:640px){.row{grid-template-columns:1fr;}}
```

- [ ] **Step 13: Create `components/sections/Contact.tsx`**

```tsx
'use client'

import { useState } from 'react'
import type { SiteContent } from '@/content/types'
import { Reveal } from '@/components/motion/Reveal'
import styles from './Contact.module.css'

type Status = 'idle' | 'sending' | 'sent'
type FieldName = 'name' | 'email' | 'company' | 'message'

export function Contact({ content }: { content: SiteContent }) {
  const { contact } = content
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)

  function messageFor(code: string): string {
    if (code === 'required') return contact.errors.required
    if (code === 'email') return contact.errors.email
    return contact.errors.failed
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setErrors({})
    setFormError(null)

    const data = Object.fromEntries(new FormData(event.currentTarget))

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
      const body = await res.json()

      if (res.status === 429) {
        setFormError(contact.errors.rateLimited)
        setStatus('idle')
        return
      }

      if (!res.ok || !body.ok) {
        const received = (body.errors ?? {}) as Record<string, string>
        const mapped: Partial<Record<FieldName, string>> = {}
        for (const [field, code] of Object.entries(received)) {
          mapped[field as FieldName] = messageFor(code)
        }
        setErrors(mapped)
        if (Object.keys(mapped).length === 0) setFormError(contact.errors.failed)
        setStatus('idle')
        return
      }

      setStatus('sent')
    } catch {
      setFormError(contact.errors.failed)
      setStatus('idle')
    }
  }

  return (
    <section className={styles.section} id="contact">
      <div className="wrap">
        <Reveal className={styles.head}>
          <p className="kicker">{contact.kicker}</p>
          <h2>{contact.title}</h2>
          <p>{contact.sub}</p>
        </Reveal>

        {status === 'sent' ? (
          <p className={styles.success} role="status">
            {contact.success}
          </p>
        ) : (
          <form className={styles.form} onSubmit={onSubmit} noValidate>
            <div className={styles.row}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="name">
                  {contact.labels.name}
                </label>
                <input
                  className={styles.input}
                  id="name"
                  name="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                />
                {errors.name && (
                  <span className={styles.error} id="name-error">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="email">
                  {contact.labels.email}
                </label>
                <input
                  className={styles.input}
                  id="email"
                  name="email"
                  type="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && (
                  <span className={styles.error} id="email-error">
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="company">
                {contact.labels.company} <span className={styles.optional}>({contact.optional})</span>
              </label>
              <input className={styles.input} id="company" name="company" />
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="message">
                {contact.labels.message}
              </label>
              <textarea
                className={styles.textarea}
                id="message"
                name="message"
                required
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'message-error' : undefined}
              />
              {errors.message && (
                <span className={styles.error} id="message-error">
                  {errors.message}
                </span>
              )}
            </div>

            {/* Honeypot. Hidden from sight and from assistive technology, so
                only an automated client fills it in. */}
            <div className={styles.honeypot} aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" />
            </div>

            {formError && (
              <p className={styles.error} role="alert">
                {formError}
              </p>
            )}

            <div className={styles.actions}>
              <button className="cta" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? contact.sending : contact.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
```

- [ ] **Step 14: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 4 Contact tests.

- [ ] **Step 15: Add the section to the page**

```tsx
import { Contact } from '@/components/sections/Contact'
```

```tsx
        <Pillars content={content} />
        <Contact content={content} />
```

- [ ] **Step 16: Verify build and tests**

```bash
npm test && npm run build
```

- [ ] **Step 17: Commit**

```bash
git add -A
git commit -m "feat: add contact form with validated API route, honeypot and rate limit"
```

---

### Task 12: End-to-end smoke test

**Files:**
- Create: `playwright.config.ts`, `e2e/smoke.spec.ts`
- Modify: `package.json`, `.gitignore`

**Interfaces:**
- Consumes: the assembled page from Tasks 6 through 11.
- Produces: `npm run e2e`.

- [ ] **Step 1: Install Playwright**

```bash
npm i -D @playwright/test@^1.49.0
npx playwright install chromium
```

- [ ] **Step 2: Create `playwright.config.ts`**

```ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npm start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
```

- [ ] **Step 3: Write the smoke spec**

Create `e2e/smoke.spec.ts`:

```ts
import { expect, test } from '@playwright/test'
import { es } from '../content/es'
import { en } from '../content/en'

test('Spanish page renders the hero and every section', async ({ page }) => {
  await page.goto('/es')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(es.hero.titleAccent)
  await expect(page.locator('#how')).toBeVisible()
  await expect(page.locator('#contact')).toBeVisible()
})

test('English page renders English copy', async ({ page }) => {
  await page.goto('/en')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(en.hero.titleAccent)
})

test('locale toggle switches language', async ({ page }) => {
  await page.goto('/es')
  await page.getByRole('link', { name: 'English' }).first().click()
  await expect(page).toHaveURL(/\/en$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText(en.hero.titleAccent)
})

test('root negotiates to English for an English browser', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-US' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page).toHaveURL(/\/en$/)
  await context.close()
})

test('contact form submits and shows the success state', async ({ page }) => {
  await page.goto('/en')
  await page.locator('#name').fill('Ada Lovelace')
  await page.locator('#email').fill('ada@example.com')
  await page.locator('#message').fill('We would like to discuss a pilot project.')
  await page.getByRole('button', { name: en.contact.submit }).click()
  await expect(page.getByText(en.contact.success)).toBeVisible()
})

test('hero CTA scrolls to the contact section', async ({ page }) => {
  await page.goto('/en')
  await page.getByRole('link', { name: en.hero.ctaPrimary }).click()
  await expect(page).toHaveURL(/#contact$/)
})
```

- [ ] **Step 4: Add Playwright output to `.gitignore`**

Append:

```
# playwright
/test-results
/playwright-report
/playwright/.cache
```

- [ ] **Step 5: Run the smoke suite**

```bash
npm run e2e
```

Expected: 6 passed.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "test: add Playwright smoke suite for both locales and the form"
```

---

### Task 13: Render deploy configuration and README

**Files:**
- Create: `render.yaml`, `.env.example`
- Modify: `README.md`

**Interfaces:**
- Consumes: the working app.
- Produces: a Render blueprint deployable from the repo.

- [ ] **Step 1: Create `render.yaml`**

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
    healthCheckPath: /es
    autoDeploy: true
    envVars:
      - key: NODE_ENV
        value: production
      - key: RESEND_API_KEY
        sync: false
      - key: CONTACT_TO
        sync: false
```

`healthCheckPath` is `/es` rather than `/`, because `/` issues a redirect and a health check that follows a 307 on every probe is noise.

The `start` script set in Task 1 is `next start -p ${PORT:-3000}`. Render injects `PORT`, and a Next server that ignores it is the most common cause of a first deploy hanging at "port scan timeout".

- [ ] **Step 2: Create `.env.example`**

```bash
# Contact form delivery. Until these are set, the API route validates and
# logs instead of sending, and still returns 200 to the visitor.
RESEND_API_KEY=
CONTACT_TO=
```

- [ ] **Step 3: Verify a production build and boot on a non-default port**

This is the exact failure mode `render.yaml` exists to avoid, so test it rather than trust it.

```bash
npm run build
PORT=4321 npm start &
sleep 4
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:4321/es
kill %1
```

Expected: `200`. If this returns nothing, the `start` script is not honouring `PORT` and the Render deploy will hang.

- [ ] **Step 4: Rewrite `README.md`**

````markdown
# kairos-landing

KairosAI landing page. Bilingual (Spanish default, English), single page, deployed to Render.

## Develop

```bash
npm install
npm run dev
```

Open http://localhost:3000. The root path negotiates `Accept-Language` and
redirects to `/es` or `/en`.

## Test

```bash
npm test        # unit tests
npm run e2e     # Playwright smoke suite
npm run build   # type check and production build
```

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

## Deploy

`render.yaml` is a Render blueprint. Point a new Blueprint instance at this
repo and it provisions the service. Set `RESEND_API_KEY` and `CONTACT_TO` in
the Render dashboard when the contact form is wired for delivery; until then
the route logs submissions and still returns success to the visitor.

## Docs

- Design: `docs/superpowers/specs/2026-08-14-kairos-landing-design.md`
- Plan: `docs/superpowers/plans/2026-08-14-kairos-landing.md`
````

- [ ] **Step 5: Full verification**

```bash
npm test && npm run build && npm run e2e
```

Expected: all green.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: add Render blueprint and project README"
```

---

## Deviations from the spec

Found during plan self-review. Each is deliberate; none was silent.

| Deviation | Reason |
|---|---|
| `components/BrandMark.tsx` (inline SVG) instead of `public/kairos-isotipo-*.png` | The isotipo PNGs live in the `kairos-core` plugin cache, not in this repo, and copying binary brand assets across is a decision for the repo owner. Inline SVG inherits `currentColor`, stays crisp at any size, and costs no network request. Task 6 Step 6 documents the one-component swap if the real files are added. |
| `<html lang>` corrected by an inline script | Explained in Task 4 Step 7, including the cleaner alternative and why it was not taken. |
| `test/observer.ts` added, not in the spec's file layout | Test infrastructure the spec did not enumerate. See Task 1 Step 6 for why the mock cannot live in `vitest.setup.ts`. |

## Definition of done

- `npm test`, `npm run build`, and `npm run e2e` all pass.
- `/es` and `/en` render every section; `/` negotiates and redirects; `/fr` 404s.
- The contact form submits and shows its success state, and the route rejects bad email, honours the honeypot, and rate limits by IP.
- `PORT=4321 npm start` serves on 4321.
- No user-visible string exists outside `content/es.ts` and `content/en.ts`.

## Open items carried from the spec

These block **deploy**, not implementation. Do not resolve them by guessing.

1. **Partner name clearance.** `content/*.ts` ships with `Terasys` as the only entry, taken from the Kairos workspace docs, which is not clearance. Confirm before the site is public. Emptying `partners.names` removes the band with no code change.
2. **Copy review.** The dictionaries are a competent first draft, not approved marketing copy.
3. **Resend wiring.** Account, verified sending domain, destination address.
4. **Render plan.** `starter` is set. `free` spins down and makes cold visitors wait roughly thirty seconds.
5. **Domain.** Whether this serves the `aikairos.co` apex, a `www` subdomain, or sits behind existing DNS.
