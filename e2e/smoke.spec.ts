import { expect, test } from '@playwright/test'
import { es } from '../content/es'
import { en } from '../content/en'

test('Spanish page renders the hero and every section', async ({ page }) => {
  await page.goto('/es')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(es.hero.titleAccent)
  await expect(page.locator('#how')).toBeVisible()
  await expect(page.locator('#contact')).toBeVisible()

  // Partners and Pillars wrap their content in <Reveal>, which starts every
  // element at opacity:0 and only flips to opacity:1 once an
  // IntersectionObserver fires on scroll (see components/motion/Reveal.tsx
  // and the .reveal rule in app/globals.css). This test isn't exercising
  // scroll behaviour, so it deliberately does not scroll to bring those
  // sections into view. The content is still fully attached to the DOM at
  // opacity 0, so toContainText() (a textContent check, not a rendered-
  // visibility check) proves each section actually rendered its real copy
  // without coupling the assertion to scroll position or animation timing.
  await expect(page.locator('main')).toContainText(es.partners.kicker)
  await expect(page.locator('main')).toContainText(es.statement.accent)
  for (const pillar of es.pillars) {
    await expect(page.locator('main')).toContainText(pillar.title)
  }
})

test('English page renders English copy', async ({ page }) => {
  await page.goto('/en')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(en.hero.titleAccent)
})

test('locale toggle switches language', async ({ page }) => {
  await page.goto('/es')
  // Nav and Footer each render a LocaleToggle, so a bare
  // getByRole('link', { name: 'English' }) matches twice and Playwright's
  // strict mode throws. A top-level <header> maps to the ARIA "banner"
  // landmark; Hero also renders a <header>, but it is nested inside <main>
  // and so does NOT get the banner role. getByRole('banner') therefore
  // selects the Nav specifically, semantically rather than by DOM-nesting
  // accident, and keeps working even if Nav is later wrapped in another
  // element.
  await page.getByRole('banner').getByRole('link', { name: 'English' }).click()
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

// The English-only case above would still pass even if negotiation were
// broken to always redirect to /en, since Spanish is also the default
// fallback and every case that expects /en is silent about that. These two
// companions prove the Accept-Language header is actually being read: a
// genuinely Spanish browser must land on /es via the matched branch, and an
// unrelated locale must land on /es via the fallback branch, not by
// accident.
test('root negotiates to Spanish for a Spanish browser', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'es-ES' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page).toHaveURL(/\/es$/)
  await context.close()
})

test('root falls back to Spanish for an unrelated browser locale', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'fr-FR' })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page).toHaveURL(/\/es$/)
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
  // nav.cta and hero.ctaPrimary are the same string ("Let's talk" / "Hablemos")
  // in both locales, so a bare getByRole('link', { name: en.hero.ctaPrimary })
  // matches both the Nav link and the Hero link and strict mode throws.
  // Nav renders outside <main>, Hero renders inside it, so scoping to <main>
  // targets the Hero CTA specifically, proving that link (not whichever
  // matched first) scrolls to #contact.
  await page.locator('main').getByRole('link', { name: en.hero.ctaPrimary }).click()
  await expect(page).toHaveURL(/#contact$/)
})
