import { defineConfig, devices } from '@playwright/test';

// One project for each browser. The tests that need no browser run once, in the project `contract`.
const withoutBrowser = ['**/scenarios.test.mjs', '**/pipeline.test.mjs', '**/classes.test.mjs'];

export default defineConfig({
    testDir: 'tests/browser',
    testMatch: '**/*.test.mjs',
    globalSetup: './tests/browser/support/global-setup.mjs',
    outputDir: 'build/test-results',
    forbidOnly: true,
    retries: 0,
    reporter: 'list',
    use: { headless: true, trace: 'retain-on-failure' },
    projects: [
        { name: 'contract', testMatch: withoutBrowser },
        { name: 'chromium', testIgnore: withoutBrowser, use: { ...devices['Desktop Chrome'] } },
        { name: 'firefox', testIgnore: withoutBrowser, use: { ...devices['Desktop Firefox'] } },
        { name: 'webkit', testIgnore: withoutBrowser, use: { ...devices['Desktop Safari'] } },
    ],
});
