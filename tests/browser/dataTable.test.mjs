import assert from 'node:assert/strict';
import { test } from './support/fixtures.mjs';
import { fixtureUrl } from './support/gallery.mjs';

/** The size that a real browser shows in the closed control of the page size of a fixture. */
async function shownBy(page, baseUrl, fixture) {
    await page.goto(fixtureUrl(baseUrl, fixture));

    return page.getByRole('combobox', { name: 'Rows per page' }).evaluate((element) => element.selectedOptions[0]?.text.trim() ?? null);
}

test('the page size shows the size of the list, also when it is not one of the four that are offered by default', async ({ page, galleryServer }) => {
    assert.equal(await shownBy(page, galleryServer.baseUrl, 'data-table.default'), '25');
    assert.equal(await shownBy(page, galleryServer.baseUrl, 'data-table.sizes'), '20');
});

test('the page size belongs to the search form, and choosing a size sends that form', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'data-table.default'));

    const select = page.getByRole('combobox', { name: 'Rows per page' });

    assert.equal(await select.evaluate((element) => element.form?.getAttribute('role')), 'search');

    await page.evaluate(() => {
        document.querySelector('form[role="search"]').requestSubmit = () => document.body.setAttribute('data-submitted', 'yes');
    });
    await select.selectOption('50');

    assert.equal(await page.evaluate(() => document.body.getAttribute('data-submitted')), 'yes');
});

test('the paging controls that have an address are links and the others are not', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'data-table.default'));

    assert.equal(await page.getByRole('link', { name: 'Next page' }).count(), 1);
    assert.equal(await page.getByRole('link', { name: 'Last page' }).count(), 1);
    assert.equal(await page.getByRole('link', { name: 'Previous page' }).count(), 0);
    assert.equal(await page.getByRole('link', { name: 'First page' }).count(), 0);
});
