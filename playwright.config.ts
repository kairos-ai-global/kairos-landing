import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    // The /api/contact route rate-limits by the LAST x-forwarded-for hop
    // (see clientIp() in app/api/contact/route.ts). A real browser hitting
    // localhost sends no x-forwarded-for and no x-real-ip at all, so every
    // local run falls back to the literal string 'unknown' and all requests
    // share ONE bucket for the life of the `npm start` process below. Five
    // form submissions inside that 60s window exhaust the bucket, so a
    // second `npm run e2e` in the same minute would see a 429 instead of
    // the success state. Tagging every request from this run with the
    // current process's pid (the last, and only, hop as far as the route is
    // concerned) gives each invocation of the suite its own rate-limit key,
    // so back-to-back runs cannot interfere with each other.
    extraHTTPHeaders: {
      'x-forwarded-for': `playwright-${process.pid}`,
    },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npm start',
    url: 'http://localhost:3000',
    // Deliberately unconditional, not `!process.env.CI`. If anything is
    // already listening on port 3000 locally (e.g. a leftover `npm run
    // dev`), `true` here would silently reuse it: the suite would then
    // exercise dev-mode output instead of the production build while still
    // reporting green, defeating the point of an end-to-end smoke suite.
    // It's also what let the rate-limit bucket above persist across runs
    // before this was pinned to false. The cost is a rebuild per local run;
    // correctness wins.
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
