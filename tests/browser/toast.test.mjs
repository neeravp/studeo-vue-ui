import assert from 'node:assert/strict';
import { expect } from '@playwright/test';
import { test } from './support/fixtures.mjs';
import { fixtureUrl } from './support/gallery.mjs';

/** What a host does to raise a toast: it dispatches the event on the window. */
const raise = (page, detail) => page.evaluate((value) => window.dispatchEvent(new CustomEvent('studeo:toast', { detail: value })), detail);

const toast = (page) => page.locator('[data-studeo-toast]');

test('the event studeo:toast raises a toast that the user can read, and at most three show at once', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'toast-region.empty'));

    for (const message of ['one', 'two', 'three', 'four']) {
        await raise(page, { variant: 'danger', title: 'Not saved', message });
    }

    await expect(toast(page)).toHaveCount(3);
    await expect(page.getByRole('region', { name: 'Notifications' }).getByText('one')).toBeVisible();

    await page.getByRole('button', { name: 'Dismiss' }).first().click();

    await expect(toast(page)).toHaveCount(3);
    await expect(page.getByText('four')).toBeVisible();
});

test('the pointer over a toast stops its time, and the toast hides itself when the pointer leaves', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'toast-region.empty'));
    await raise(page, { variant: 'success', message: 'Saved.', duration: 1 });
    await toast(page).hover();
    await page.waitForTimeout(1600);

    await expect(toast(page)).toHaveCount(1);

    await page.mouse.move(0, 0);

    await expect(toast(page)).toHaveCount(0, { timeout: 3000 });
});

test('the focus in a toast stops its time, and the toast hides itself when the focus leaves', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'toast-region.empty'));
    await raise(page, { variant: 'info', message: 'News.', duration: 1 });
    await page.locator('[data-studeo-toast-dismiss]').focus();
    await page.waitForTimeout(1600);

    await expect(toast(page)).toHaveCount(1);

    await page.locator('[data-studeo-toast-dismiss]').blur();

    await expect(toast(page)).toHaveCount(0, { timeout: 3000 });
});

test('a toast that hides itself leaves nothing in the page', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'toast-region.empty'));
    await raise(page, { variant: 'success', message: 'Saved.', duration: 1 });

    await expect(toast(page)).toHaveCount(0, { timeout: 4000 });
    assert.equal(await page.locator('[data-studeo-toast-region] > *').count(), 0);
});
