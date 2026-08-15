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
  // Nav and Footer each render a LocaleToggle, so a bare
  // getByRole('link', { name: 'English' }) matches twice and Playwright's
  // strict mode throws. The Nav's <header> is the only <header> that is a
  // direct child of <body> (Hero also renders a <header>, but it is nested
  // inside <main>), so this scopes to the nav's toggle specifically rather
  // than picking whichever instance happens to be first in the DOM.
  await page.locator('body > header').getByRole('link', { name: 'English' }).click()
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
  // nav.cta and hero.ctaPrimary are the same string ("Let's talk" / "Hablemos")
  // in both locales, so a bare getByRole('link', { name: en.hero.ctaPrimary })
  // matches both the Nav link and the Hero link and strict mode throws.
  // Nav renders outside <main>, Hero renders inside it, so scoping to <main>
  // targets the Hero CTA specifically, proving that link (not whichever
  // matched first) scrolls to #contact.
  await page.locator('main').getByRole('link', { name: en.hero.ctaPrimary }).click()
  await expect(page).toHaveURL(/#contact$/)
})
