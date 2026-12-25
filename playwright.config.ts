import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4321',
    trace: 'retain-on-failure',
    headless: true,
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4321',
    url: 'http://127.0.0.1:4321/',
    reuseExistingServer: false,
    timeout: 60000,
    env: {
      AI_ENABLED: 'false',
      DEVATLAS_TEST_FIXTURE: 'true',
      SARVAM_API_KEY: '',
      ASTRO_TELEMETRY_DISABLED: '1',
      XDG_CONFIG_HOME: '/tmp/xdg-config',
    },
  },
});
