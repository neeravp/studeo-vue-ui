import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from './support/fixtures.mjs';
import { fixtureUrl } from './support/gallery.mjs';

const components = JSON.parse(fs.readFileSync(new URL('../../vendor/studeo/ui-spec/components.json', import.meta.url), 'utf8')).components;
const measure = (component, prop, value) => components.find((item) => item.name === component).props.find((item) => item.name === prop).measures.find((item) => item.value === value).length;

/** The colour that a variable of the tokens has on a page, as the engine computes it. */
const variableColour = (page, name) => page.evaluate((variable) => {
    const probe = document.createElement('div');

    probe.style.color = `var(${variable})`;
    document.body.append(probe);

    return getComputedStyle(probe).color;
}, name);

/** A length in rem as the pixels that it is on the page. */
const pixels = (page, length) => page.evaluate((value) => {
    const probe = document.createElement('div');

    probe.style.width = value;
    document.body.append(probe);

    return probe.getBoundingClientRect().width;
}, length);

const boxOf = (page, selector) => page.locator(selector).evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();

    return { x, y, width, height };
});

const styleOf = (page, selector, property) => page.locator(selector).evaluate((element, name) => getComputedStyle(element)[name], property);

async function open(page, baseUrl, fixture) {
    await page.goto(fixtureUrl(baseUrl, fixture));
    await page.mouse.move(page.viewportSize().width - 1, page.viewportSize().height - 1);
}

test('a pagination without a form sends the page size at once, by its own form, and goes back to the first page', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'pagination.default');

    const select = page.getByRole('combobox', { name: 'Rows per page', exact: true });

    assert.deepEqual(await select.locator('option').allTextContents(), ['10', '25', '50', '100']);
    assert.equal(await select.inputValue(), '25');

    await Promise.all([page.waitForURL(/per_page=50/), select.selectOption('50')]);

    const query = new URL(page.url()).searchParams;

    assert.equal(query.get('per_page'), '50');
    assert.equal(query.has('page'), false);
});

test('a pagination without sizes shows no choice of the page size, and one that is given a form names it', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'pagination.without-sizes');
    assert.equal(await page.getByRole('combobox').count(), 0);
    assert.equal(await page.getByRole('link', { name: 'Next page', exact: true }).getAttribute('href'), '/users?page=2');

    await open(page, galleryServer.baseUrl, 'pagination.shared-form');
    assert.equal(await page.locator('[data-studeo-pagination-per-page]').getAttribute('form'), 'users-filter');
    assert.equal(await page.locator('form').count(), 0);
});

test('a pagination puts its summary first and its controls at the end, in the muted colour', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'pagination.default');

    const root = await boxOf(page, '[data-studeo-pagination]');
    const summary = await boxOf(page, '[data-studeo-pagination-summary]');
    const last = await boxOf(page, '[data-studeo-pagination-last]');

    assert.equal(await styleOf(page, '[data-studeo-pagination-summary]', 'color'), await variableColour(page, '--studeo-color-text-muted'));
    assert.equal(summary.x, root.x);
    assert.ok(Math.abs(root.x + root.width - (last.x + last.width)) < 0.01);
});

test('a textarea is a bordered field on the field colour, the whole width of its root, and taller than a line', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'textarea.default');

    const control = await boxOf(page, '[data-studeo-textarea-control]');
    const root = await boxOf(page, '[data-studeo-textarea]');
    const line = await page.locator('[data-studeo-textarea-control]').evaluate((element) => Number.parseFloat(getComputedStyle(element).lineHeight));

    assert.equal(control.width, root.width);
    assert.ok(control.height > 3 * line);
    assert.equal(await styleOf(page, '[data-studeo-textarea-control]', 'backgroundColor'), await variableColour(page, '--studeo-color-field'));
    assert.equal(await styleOf(page, '[data-studeo-textarea-control]', 'borderTopColor'), await variableColour(page, '--studeo-color-border-strong'));
});

test('a refused value has a border in the colour of an error, and a disabled textarea is muted and not allowed', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'textarea.invalid');
    assert.equal(await styleOf(page, '[data-studeo-textarea-control]', 'borderTopColor'), await variableColour(page, '--studeo-color-danger-text'));

    await open(page, galleryServer.baseUrl, 'textarea.disabled');
    assert.equal(await styleOf(page, '[data-studeo-textarea-control]', 'color'), await variableColour(page, '--studeo-color-text-muted'));
    assert.equal(await styleOf(page, '[data-studeo-textarea-control]', 'cursor'), 'not-allowed');
});

test('a growing textarea grows with its text up to its number of rows and then scrolls, and one that does not grow keeps its height', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'textarea.grow');

    const control = page.getByRole('textbox', { name: 'Notes', exact: true });
    const height = async () => (await boxOf(page, '[data-studeo-textarea-control]')).height;
    const line = await page.locator('[data-studeo-textarea-control]').evaluate((element) => Number.parseFloat(getComputedStyle(element).lineHeight));
    const before = await height();

    await control.fill(Array.from({ length: 5 }, (_, index) => `Line ${index}`).join('\n'));

    const five = await height();

    assert.ok(five > before, 'five lines are higher than one');

    await control.fill(Array.from({ length: 30 }, (_, index) => `Line ${index}`).join('\n'));

    const many = await height();

    assert.ok(many <= 8 * line + 2 * (await pixels(page, '0.5rem')) + 2 + 0.5, `${many} is at most eight rows`);
    assert.ok(many > five);

    await open(page, galleryServer.baseUrl, 'textarea.default');

    const fixed = (await boxOf(page, '[data-studeo-textarea-control]')).height;

    await page.getByRole('textbox', { name: 'About you', exact: true }).fill(Array.from({ length: 12 }, (_, index) => `Line ${index}`).join('\n'));
    assert.equal((await boxOf(page, '[data-studeo-textarea-control]')).height, fixed);
});

test('the counter of a textarea follows the text, says the limit when there is no text, and the control refuses more than the limit', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'textarea.counter');

    const control = page.getByRole('textbox', { name: 'About you', exact: true });
    const counter = page.locator('[data-studeo-textarea-counter]');

    assert.equal(await counter.textContent(), '20 of 200');

    await control.fill('Hello');
    assert.equal(await counter.textContent(), '5 of 200');

    await control.fill('');
    assert.equal(await counter.textContent(), 'At most 200 characters');

    await control.fill('x'.repeat(300));
    assert.equal(await counter.textContent(), '200 of 200');
});

test('an avatar is as wide and as high as the measure of its size, a circle or a square with the corners of a control', async ({ page, galleryServer }) => {
    for (const [fixture, size] of [['avatar.small', 'xs'], ['avatar.initials', 'md'], ['avatar.large', 'xl']]) {
        await open(page, galleryServer.baseUrl, fixture);

        const box = await boxOf(page, '[data-studeo-avatar]');
        const side = await pixels(page, measure('avatar', 'size', size));

        assert.equal(box.width, side, `${fixture} width`);
        assert.equal(box.height, side, `${fixture} height`);
    }

    await open(page, galleryServer.baseUrl, 'avatar.square');

    const corner = await page.evaluate(() => {
        const probe = document.createElement('div');

        probe.style.borderTopLeftRadius = 'var(--studeo-radius-control)';
        document.body.append(probe);

        return getComputedStyle(probe).borderTopLeftRadius;
    });

    assert.equal(await styleOf(page, '[data-studeo-avatar]', 'borderTopLeftRadius'), corner);
});

test('the initials of an avatar stand in the middle of it in the colours of the brand, and the picture covers it', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'avatar.initials');

    const avatar = await boxOf(page, '[data-studeo-avatar]');
    const initials = await boxOf(page, '[data-studeo-avatar-initials]');

    assert.equal(await styleOf(page, '[data-studeo-avatar]', 'backgroundColor'), await variableColour(page, '--studeo-color-accent'));
    assert.equal(await styleOf(page, '[data-studeo-avatar]', 'color'), await variableColour(page, '--studeo-color-accent-foreground'));
    assert.ok(Math.abs(initials.x + initials.width / 2 - (avatar.x + avatar.width / 2)) < 0.01);
    assert.ok(Math.abs(initials.y + initials.height / 2 - (avatar.y + avatar.height / 2)) < 0.01);

    await open(page, galleryServer.baseUrl, 'avatar.default');
    assert.deepEqual(await boxOf(page, '[data-studeo-avatar-image]'), await boxOf(page, '[data-studeo-avatar]'));
    assert.equal(await page.locator('[data-studeo-avatar-image]').evaluate((element) => element.complete && element.naturalWidth === 0), true);
    assert.equal(await page.locator('[data-studeo-avatar-initials]').textContent(), 'AL');
});

test('a badge is as high as the measure of its size, a pill, and reads the colours of its variant', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'badge.default');
    assert.equal((await boxOf(page, '[data-studeo-badge]')).height, await pixels(page, measure('badge', 'size', 'md')));

    await open(page, galleryServer.baseUrl, 'badge.small');
    assert.equal((await boxOf(page, '[data-studeo-badge]')).height, await pixels(page, measure('badge', 'size', 'sm')));

    for (const [fixture, fill, text] of [
        ['badge.default', 'field', 'text-muted'],
        ['badge.accent', 'accent-subtle', 'accent-text'],
        ['badge.info', 'info-subtle', 'info-text'],
        ['badge.success', 'success-subtle', 'success-text'],
        ['badge.warning', 'warning-subtle', 'warning-text'],
        ['badge.danger', 'danger-subtle', 'danger-text'],
    ]) {
        await open(page, galleryServer.baseUrl, fixture);
        assert.equal(await styleOf(page, '[data-studeo-badge]', 'backgroundColor'), await variableColour(page, `--studeo-color-${fill}`), `${fixture} fill`);
        assert.equal(await styleOf(page, '[data-studeo-badge]', 'color'), await variableColour(page, `--studeo-color-${text}`), `${fixture} text`);
    }
});

test('the dot of a badge is a small circle in the colour of the words, before them', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'badge.dot');

    const dot = await boxOf(page, '[data-studeo-badge-dot]');

    assert.equal(dot.width, await pixels(page, '0.375rem'));
    assert.equal(dot.height, dot.width);
    assert.equal(await styleOf(page, '[data-studeo-badge-dot]', 'backgroundColor'), await variableColour(page, '--studeo-color-success-text'));
    assert.equal(await page.locator('[data-studeo-badge]').evaluate((element) => element.firstElementChild?.hasAttribute('data-studeo-badge-dot')), true);
});

test('a dialog blurs the page behind it by the value of its blur, and does not blur it by default', async ({ page, galleryServer }) => {
    const blurOf = () => page.locator('[data-studeo-dialog]').evaluate((dialog) => getComputedStyle(dialog, '::backdrop').backdropFilter);

    await open(page, galleryServer.baseUrl, 'dialog.default');
    assert.equal(await blurOf(), 'none');

    await open(page, galleryServer.baseUrl, 'dialog.blur-sm');
    assert.equal(await blurOf(), `blur(${await pixels(page, measure('dialog', 'blur', 'sm'))}px)`);

    await open(page, galleryServer.baseUrl, 'dialog.blur-md');
    assert.equal(await blurOf(), `blur(${await pixels(page, measure('dialog', 'blur', 'md'))}px)`);
});

/** Opens the menu of the page by its button and returns the boxes of the button and of the list. */
async function openedMenu(page, index = 0) {
    await page.locator('[data-studeo-menu-trigger]').nth(index).click();
    await page.locator('[data-studeo-menu-panel]').nth(index).waitFor({ state: 'visible' });

    return {
        trigger: await page.locator('[data-studeo-menu-trigger]').nth(index).boundingBox(),
        panel: await page.locator('[data-studeo-menu-panel]').nth(index).boundingBox(),
    };
}

const placeMenu = (page, css) => page.locator('[data-studeo-menu]').evaluate((menu, style) => { menu.style.cssText = style; }, css);

test('a menu hangs under its button and ends where the button ends, and goes above it when there is no room below', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'menu.default');
    await page.setViewportSize({ width: 1280, height: 800 });
    await placeMenu(page, 'position: absolute; right: 100px; top: 20px');

    const { trigger, panel } = await openedMenu(page);

    assert.ok(Math.abs(panel.x + panel.width - (trigger.x + trigger.width)) <= 1, 'the right edge of the list is the right edge of the button');
    assert.ok(panel.y >= trigger.y + trigger.height - 1, 'under the button');
    assert.equal(Math.round(panel.width), 256, 'the list is 16rem wide');

    await open(page, galleryServer.baseUrl, 'menu.default');
    await page.setViewportSize({ width: 1280, height: 400 });
    await placeMenu(page, 'position: absolute; right: 100px; bottom: 10px');

    const flipped = await openedMenu(page);

    assert.ok(flipped.panel.y + flipped.panel.height <= flipped.trigger.y + 1, 'above the button, because there is no room below it');
});

test('two menus on one page share the name of their anchor, and each list hangs from its own button', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'menu.default');
    await page.setViewportSize({ width: 1280, height: 800 });
    // The copy is plain markup, with no script of the framework: the platform opens its list, which is what the placement is about.
    await page.locator('[data-studeo-menu]').evaluate((menu) => {
        menu.style.cssText = 'position: absolute; right: 60px; top: 20px';

        const copy = menu.cloneNode(true);
        const panel = copy.querySelector('[data-studeo-menu-panel]');
        const trigger = copy.querySelector('[data-studeo-menu-trigger]');

        panel.id = 'second-panel';
        trigger.id = 'second-trigger';
        trigger.setAttribute('popovertarget', 'second-panel');
        panel.setAttribute('aria-labelledby', 'second-trigger');
        copy.style.cssText = 'position: absolute; right: 400px; top: 300px';
        menu.after(copy);
    });

    const first = await openedMenu(page, 0);

    assert.ok(Math.abs(first.panel.x + first.panel.width - (first.trigger.x + first.trigger.width)) <= 1);
    await page.keyboard.press('Escape');

    const second = await openedMenu(page, 1);

    assert.ok(Math.abs(second.panel.x + second.panel.width - (second.trigger.x + second.trigger.width)) <= 1, 'the second list ends where the second button ends');
    assert.ok(second.panel.y >= second.trigger.y + second.trigger.height - 1 && second.panel.y < second.trigger.y + 100, 'and it is under the second button');
});

test('a menu with the sheet prop is a sheet as wide as the window below the medium width, and a dropdown from it', async ({ page, galleryServer }) => {
    await open(page, galleryServer.baseUrl, 'menu.sheet-phone');
    await page.setViewportSize({ width: 375, height: 700 });

    const { trigger, panel } = await openedMenu(page);

    assert.ok(panel.width >= 374, 'as wide as the window');
    assert.ok(panel.y + panel.height >= 699, 'down to the bottom of the window');
    assert.ok(panel.y >= trigger.y + trigger.height - 1, 'under the button');

    await open(page, galleryServer.baseUrl, 'menu.sheet-phone');
    await page.setViewportSize({ width: 1280, height: 800 });
    await placeMenu(page, 'position: absolute; right: 100px; top: 20px');

    const wide = await openedMenu(page);

    assert.equal(Math.round(wide.panel.width), 256, 'a small list');
    assert.ok(Math.abs(wide.panel.x + wide.panel.width - (wide.trigger.x + wide.trigger.width)) <= 1);
});

test('a menu does not move the focus to a disabled item, wraps at the ends and closes with Tab', async ({ page, galleryServer }) => {
    const focused = () => page.evaluate(() => document.activeElement.textContent.trim());

    await open(page, galleryServer.baseUrl, 'menu.default');
    await page.evaluate(() => document.querySelectorAll('[data-studeo-menu-item]')[1].setAttribute('aria-disabled', 'true'));
    await page.locator('[data-studeo-menu-trigger]').click();
    await page.keyboard.press('ArrowDown');
    assert.equal(await focused(), 'Security', 'the disabled item is skipped');
    await page.keyboard.press('ArrowDown');
    assert.equal(await focused(), 'Profile', 'from the last item to the first');
    await page.keyboard.press('ArrowUp');
    assert.equal(await focused(), 'Security', 'from the first item to the last');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('[data-studeo-menu-panel]').isVisible(), false, 'Tab closes the list');
    assert.equal(await page.locator('[data-studeo-menu-trigger]').getAttribute('aria-expanded'), 'false');
});
