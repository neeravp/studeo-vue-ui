import assert from 'node:assert/strict';
import { expect } from '@playwright/test';
import { test } from './support/fixtures.mjs';
import { fixtureUrl } from './support/gallery.mjs';

const isOpenModal = (page) => page.locator('dialog').evaluate((element) => element.open && element.matches(':modal'));

test('an open dialog is a real modal of the browser, and says so', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'dialog.default'));

    assert.equal(await isOpenModal(page), true);
    await expect(page.locator('dialog')).toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('dialog')).toHaveAttribute('data-studeo-open', '');
});

test('the Escape key closes the dialog, and the state goes with it', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'dialog.default'));
    await page.keyboard.press('Escape');

    assert.equal(await page.locator('dialog').evaluate((element) => element.open), false);
    await expect(page.locator('dialog')).not.toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('dialog')).not.toHaveAttribute('data-studeo-open', '');
});

test('the close button closes the dialog, and the state goes with it', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'dialog.default'));
    await page.getByRole('button', { name: 'Close' }).click();

    assert.equal(await page.locator('dialog').evaluate((element) => element.open), false);
    await expect(page.locator('dialog')).not.toHaveAttribute('data-studeo-open', '');
});

test('the Tab key never takes the focus to the page behind the dialog', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'dialog.with-footer'));
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<button id="behind">Behind</button>'));

    for (let step = 0; step < 4; step += 1) {
        await page.keyboard.press('Tab');
        assert.notEqual(await page.evaluate(() => document.activeElement.id), 'behind', `after Tab ${step + 1}`);
    }
});

test('a dialog that is not open is not shown', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'dialog.closed'));

    await expect(page.getByRole('dialog', { name: 'Delete account' })).toBeHidden();
    assert.equal(await page.locator('dialog').evaluate((element) => element.open), false);
});
