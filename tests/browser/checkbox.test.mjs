import assert from 'node:assert/strict';
import { test } from './support/fixtures.mjs';
import { fixtureUrl } from './support/gallery.mjs';

/** The visibility of the two marks of a checkbox, the check first and the minus second, as a real browser draws them. */
const marksOf = (page) => page.locator('[data-studeo-checkbox] svg').evaluateAll((icons) => icons.map((icon) => getComputedStyle(icon).visibility));

test('a checkbox that is off shows no mark', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'checkbox.default'));

    assert.deepEqual(await marksOf(page), ['hidden', 'hidden']);
});

test('a checkbox that is on shows the check and not the minus', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'checkbox.checked'));

    assert.deepEqual(await marksOf(page), ['visible', 'hidden']);
});

test('a checkbox that is mixed shows the minus and not the check', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'checkbox.indeterminate'));

    assert.deepEqual(await marksOf(page), ['hidden', 'visible']);
});

// The engines do not agree whether `:checked` matches a control that is mixed (Chromium: no; Firefox and WebKit: yes),
// so the check has to hide itself while the control is mixed.
test('a checkbox that is on and mixed shows the minus and not the check', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'checkbox.indeterminate'));
    await page.locator('[data-studeo-checkbox-control]').evaluate((control) => {
        control.checked = true;
    });

    assert.deepEqual(await marksOf(page), ['hidden', 'visible']);
});
