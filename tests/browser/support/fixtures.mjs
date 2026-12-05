import { test as base } from '@playwright/test';
import { startGalleryServer } from './gallery.mjs';
import { startServer } from './server.mjs';

/** The tests of the browser projects: the page of Playwright, and the two servers, one of each kind for every worker. */
export const test = base.extend({
    galleryServer: [
        async ({}, use) => {
            const server = await startGalleryServer();

            await use(server);
            await server.close();
        },
        { scope: 'worker' },
    ],
    probeServer: [
        async ({}, use) => {
            const server = await startServer();

            await use(server);
            await server.close();
        },
        { scope: 'worker' },
    ],
    probePage: async ({ page, probeServer }, use) => {
        await page.goto(`${probeServer.baseUrl}/fixtures/runner/probe.html`);
        await use(page);
    },
});
