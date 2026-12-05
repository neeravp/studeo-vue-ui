import assert from 'node:assert/strict';
import { test } from './support/fixtures.mjs';
import { fixtureUrl } from './support/gallery.mjs';

/** The text of the option that a real browser shows in the closed control of a fixture. */
async function shownBy(page, baseUrl, fixture) {
    await page.goto(fixtureUrl(baseUrl, fixture));

    return page.locator('[data-studeo-select-control]').evaluate((element) => element.selectedOptions[0]?.text.trim() ?? null);
}

test('the closed control shows the option of the value, the placeholder, or else the first option', async ({ page, galleryServer }) => {
    const shown = (fixture) => shownBy(page, galleryServer.baseUrl, fixture);

    assert.equal(await shown('select.chosen'), 'Editor');
    assert.equal(await shown('select.plain'), '25');
    assert.equal(await shown('select.placeholder'), 'Choose a role');
    assert.equal(await shown('select.default'), 'Administrator');
});

test('the user can choose an option, and the control keeps the choice', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'select.default'));

    const control = page.getByRole('combobox', { name: 'Role' });

    await control.selectOption('viewer');

    assert.equal(await control.inputValue(), 'viewer');
});

test('the placeholder cannot be chosen again once another option is chosen', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'select.placeholder'));

    const control = page.getByRole('combobox', { name: 'Role' });

    await control.selectOption('Editor');

    assert.equal(await control.inputValue(), 'Editor');
    assert.equal(await control.evaluate((element) => element.options[0].disabled), true);
});
