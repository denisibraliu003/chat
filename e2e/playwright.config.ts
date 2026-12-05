import { defineConfig, devices } from "@playwright/test";

import { testConfig } from "../server/src/testing/test-config";

// The origins come from the test app config so CORS and auth cookies match.
const clientUrl = new URL(testConfig.clientUrl);
const serverUrl = new URL(testConfig.authBaseUrl);

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["html", { open: "never" }]],
  use: {
    baseURL: clientUrl.origin,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      // Hono on an in-memory PGlite database, run under Bun.
      command: "bun src/testing/e2e-server.ts",
      cwd: "../server",
      url: `${serverUrl.origin}/api/auth/ok`,
      reuseExistingServer: !process.env.CI,
      env: { PORT: serverUrl.port },
    },
    {
      // The built client; VITE_SERVER_URL is baked in at build time.
      command: `bunx vite preview --host ${clientUrl.hostname} --port ${clientUrl.port} --strictPort`,
      cwd: "../client",
      url: clientUrl.origin,
      reuseExistingServer: !process.env.CI,
      env: { VITE_SERVER_URL: serverUrl.origin },
    },
  ],
});
