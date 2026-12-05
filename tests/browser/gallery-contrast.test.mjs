import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from './support/fixtures.mjs';
import { root } from './support/gallery.mjs';

const { contrast } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/tokens.json'), 'utf8'));

/** Waits until the page has computed its table once more than it had. */
async function settled(page, action) {
    const before = Number(await page.evaluate(() => document.documentElement.dataset.galleryUpdates));

    await action();
    await page.waitForFunction((count) => Number(document.documentElement.dataset.galleryUpdates) > count, before);
}

/** The page of the contrast, in a mode, with the style of a host added after it has computed its table once. */
async function contrastPage(page, server, dark, hostStyle = '') {
    await page.goto(`${server.baseUrl}/contrast.html`);
    await page.waitForFunction(() => Number(document.documentElement.dataset.galleryUpdates) >= 1);

    if (dark) {
        await settled(page, () => page.evaluate(() => document.documentElement.classList.add('dark')));
    }

    if (hostStyle !== '') {
        await settled(page, () => page.addStyleTag({ content: hostStyle }));
    }
}

for (const dark of [false, true]) {
    test(`the page of the contrast shows a ratio and an outcome for every pair, and all reach their contrast in the ${dark ? 'dark' : 'light'} mode`, async ({ page, galleryServer }) => {
        await contrastPage(page, galleryServer, dark);

        assert.equal(await page.locator('[data-gallery-pair]').count(), contrast.length);
        assert.equal(await page.locator('[data-gallery-outcome="pass"]').count(), contrast.length);
        assert.equal(await page.locator('[data-gallery-summary]').textContent(), `All ${contrast.length} pairs reach their contrast.`);
        assert.match(await page.locator('[data-gallery-ratio]').first().textContent(), /^\d+\.\d\d$/);
        assert.equal(await page.locator('html').evaluate((element) => element.classList.contains('dark')), dark);
    });
}

test('the page of the contrast reads the colours of the host: a pale muted text falls short on the page, the surface and the field', async ({ page, galleryServer }) => {
    await contrastPage(page, galleryServer, false, ':root { --studeo-color-text-muted: #cccccc; }');

    assert.equal(await page.locator('[data-gallery-summary]').textContent(), `3 of ${contrast.length} pairs fall short of their contrast.`);
    assert.equal(await page.locator('[data-gallery-outcome="fail"]').count(), 3);
    assert.equal(await page.locator('[data-gallery-outcome="fail"] [data-gallery-result]').first().textContent(), 'falls short');
});
