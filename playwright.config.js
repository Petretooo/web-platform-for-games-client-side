import { defineConfig, devices } from "@playwright/test";

// End-to-end coverage (QA-06) against the real full stack: the backend
// services (started with the backend repo's local-stack.sh) behind the
// gateway on :8080, and the Vite dev server on :3000, which proxies
// /api and the SockJS endpoints to the gateway. Tests run serially
// (workers: 1) because they share one stack; isolation comes from
// unique usernames and room names per test (see e2e/helpers.js).
export default defineConfig({
  testDir: "./e2e",
  timeout: 5 * 60 * 1000,
  expect: { timeout: 15 * 1000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:3000",
    headless: true,
    screenshot: "only-on-failure",
    // QA-06 acceptance: a trace must survive every failure, not only
    // retries, so CI can diagnose a first-attempt failure.
    trace: "retain-on-failure",
    video: "retain-on-failure",
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev -- --port 3000 --strictPort",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 60 * 1000,
  },
});
