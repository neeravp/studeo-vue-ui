// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import config from '../playwright.config.mjs';

const root = path.resolve(import.meta.dirname, '..');
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const browsers = ['chromium', 'firefox', 'webkit'];
const projects = Object.fromEntries(config.projects.map((project) => [project.name, project]));

test('there is one project for each browser, and one for the tests that need none', () => {
    expect(config.projects.map((project) => project.name)).toEqual(['contract', ...browsers]);
});

test('every browser project uses its own browser and leaves out the tests that need none', () => {
    expect(projects.contract.testMatch.length).toBeGreaterThan(0);

    for (const browser of browsers) {
        expect(projects[browser].use.defaultBrowserType, browser).toBe(browser);
        expect(projects[browser].testIgnore, browser).toEqual(projects.contract.testMatch);
    }
});

test('a failing test is never tried again, and a test that is left focused fails the run', () => {
    expect(config.retries).toBe(0);
    expect(config.forbidOnly).toBe(true);
});

test('the browsers of the Composer script are the browsers of the projects, and npm runs the Playwright runner', () => {
    const script = readJson('composer.json').scripts.browser;

    expect(script).toContain(`npx playwright install ${browsers.join(' ')}`);
    expect(readJson('package.json').scripts['test:browser']).toBe('playwright test');
});

test('the gallery is built once for the whole run, by the global setup', () => {
    expect(config.globalSetup).toBe('./tests/browser/support/global-setup.mjs');
    expect(fs.existsSync(path.join(root, config.globalSetup))).toBe(true);
});
