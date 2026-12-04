import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';
import { stack } from './tests/e2e/stack';

// The only browser installed on this machine is Chromium. WebKit is not run here: the `iphone` project
// uses the iPhone 14 viewport, user agent and touch on Chromium unless E2E_WEBKIT=1 is set (on a machine
// that has WebKit installed). Real Safari and real phones are not covered by these runs.
const CHROMIUM = '/opt/pw-browsers/chromium';
const launchOptions = existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {};
const webkit = process.env.E2E_WEBKIT === '1';

const { url, anonKey } = stack();
const PORT = 5173;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off', launchOptions },
  projects: [
    { name: 'pixel', use: { ...devices['Pixel 7'], launchOptions } },
    { name: 'iphone', use: { ...devices['iPhone 14'], ...(webkit ? {} : { defaultBrowserType: 'chromium' as const }), launchOptions: webkit ? {} : launchOptions } },
    // 360 px is the narrowest phone width the app supports (the Pixel 7 is 412, the iPhone 14 390).
    { name: 'small', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 }, launchOptions } },
    { name: 'tablet', use: { ...devices['Galaxy Tab S9'], launchOptions } },
    { name: 'pixel-landscape', use: { ...devices['Pixel 7 landscape'], launchOptions } },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    // Read from the running local stack at run time; never written to a file.
    env: { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anonKey },
  },
});
