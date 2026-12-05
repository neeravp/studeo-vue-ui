import assert from 'node:assert/strict';
import { ratio, srgb } from './support/colour.mjs';
import { test } from './support/fixtures.mjs';
import { fixtureUrl } from './support/gallery.mjs';

/** Moves the pointer to the bottom right corner of the page, where no control and no label is. */
async function parkPointer(page) {
    const { width, height } = page.viewportSize();

    await page.mouse.move(width - 1, height - 1);
}

async function withFixture(page, server, fixture, dark, callback) {
    const response = await page.goto(fixtureUrl(server.baseUrl, fixture));
    assert.equal(response.status(), 200, `the page of the fixture ${fixture} answered ${response.status()}`);
    await page.evaluate((on) => document.documentElement.classList.toggle('dark', on), dark);
    // A browser may keep the pointer where an earlier page left it, over the place of a control of this page: the pointer is parked in the bottom right corner of
    // the page (the top left corner is the place of a label, and hovering a label hovers its control too) before anything is read.
    await parkPointer(page);
    await callback(page);
}

/** The colour that a variable of the tokens has on the page, as the browser computes it. */
async function variableColour(page, name) {
    return page.evaluate((variable) => {
        const probe = document.createElement('div');
        probe.style.color = `var(${variable})`;
        document.body.append(probe);

        return getComputedStyle(probe).color;
    }, name);
}

/** The contrast ratio of two computed colours, as the engine draws them (a computed colour may be written in oklab or in another notation). */
async function contrast(page, first, second) {
    return ratio(await srgb(page, first), await srgb(page, second));
}

const style = (page, selector, property) => page.locator(selector).first().evaluate((element, name) => getComputedStyle(element)[name], property);

const CONTROLS = [
    ['input.default', '[data-studeo-input-control]'],
    ['select.default', '[data-studeo-select-control]'],
];

for (const dark of [false, true]) {
    const mode = dark ? 'dark' : 'light';

    for (const [fixture, control] of CONTROLS) {
        test(`the border of ${fixture} reaches three to one against the page, the surface and its own fill in the ${mode} mode`, async ({ page, galleryServer }) => {
            await withFixture(page, galleryServer, fixture, dark, async (page) => {
                const border = await style(page, control, 'borderTopColor');

                for (const name of ['--studeo-color-background', '--studeo-color-surface', '--studeo-color-field']) {
                    const ground = await variableColour(page, name);

                    const reached = await contrast(page, border, ground);

                    assert.ok(reached >= 3, `${border} on ${name} (${ground}) is ${reached.toFixed(2)} to one`);
                }

                assert.equal(await style(page, control, 'backgroundColor'), await variableColour(page, '--studeo-color-field'));
            });
        });
    }

    test(`the code input is filled with the field fill and its lines reach three to one on it in the ${mode} mode`, async ({ page, galleryServer }) => {
        await withFixture(page, galleryServer, 'code-input.default', dark, async (page) => {
            const field = await variableColour(page, '--studeo-color-field');
            const line = await variableColour(page, '--studeo-color-border-strong');

            assert.equal(await style(page, '[data-studeo-code-input-control]', 'backgroundColor'), field);
            assert.notEqual(field, await variableColour(page, '--studeo-color-surface'));
            const reached = await contrast(page, line, field);

            assert.ok(reached >= 3, `${line} on ${field} is ${reached.toFixed(2)} to one`);
        });
    });
}

for (const [fixture, control] of [['input.invalid', '[data-studeo-input-control]'], ['select.invalid', '[data-studeo-select-control]']]) {
    test(`${fixture} has a border of two pixels in the colour of an error`, async ({ page, galleryServer }) => {
        await withFixture(page, galleryServer, fixture, false, async (page) => {
            assert.equal(await style(page, control, 'borderTopWidth'), '2px');
            assert.equal(await style(page, control, 'borderTopColor'), await variableColour(page, '--studeo-color-danger-text'));
        });
    });
}

for (const [fixture, control] of CONTROLS) {
    test(`the focus ring of ${fixture} is an outline of two pixels and not a shadow`, async ({ page, galleryServer }) => {
        await withFixture(page, galleryServer, fixture, false, async (page) => {
            await page.keyboard.press('Tab');
            assert.equal(await page.evaluate(() => document.activeElement?.hasAttribute('data-studeo-input-control') || document.activeElement?.hasAttribute('data-studeo-select-control')), true, 'the Tab key did not reach the control');
            assert.equal(await style(page, control, 'outlineStyle'), 'solid');
            assert.equal(await style(page, control, 'outlineWidth'), '2px');
            assert.equal(await style(page, control, 'outlineColor'), await variableColour(page, '--studeo-color-focus-ring'));
            assert.equal(await style(page, control, 'boxShadow'), 'none');
        });
    });

    test(`the border of ${fixture} darkens when the pointer is over it`, async ({ page, galleryServer }) => {
        await withFixture(page, galleryServer, fixture, false, async (page) => {
            const before = await style(page, control, 'borderTopColor');

            await page.locator(control).first().hover();
            assert.notEqual(await style(page, control, 'borderTopColor'), before);
            assert.equal(await style(page, control, 'borderTopColor'), await variableColour(page, '--studeo-color-text-muted'));
        });
    });
}

test('the button that shows a password is at least 24 pixels square, the least that the guidelines for a target ask', async ({ page, galleryServer }) => {
    await withFixture(page, galleryServer, 'input.password', false, async (page) => {
        const box = await page.locator('[data-studeo-input-reveal]').boundingBox();

        assert.ok(box.width >= 24 && box.height >= 24, `the button is ${box.width} by ${box.height}`);
    });
});

test('parking the pointer in the corner of the page gives a control back its resting border', async ({ page, galleryServer }) => {
    await withFixture(page, galleryServer, 'input.default', false, async (page) => {
        const control = page.locator('[data-studeo-input-control]').first();

        await control.hover();
        assert.equal(await style(page, '[data-studeo-input-control]', 'borderTopColor'), await variableColour(page, '--studeo-color-text-muted'));
        await parkPointer(page);
        assert.equal(await style(page, '[data-studeo-input-control]', 'borderTopColor'), await variableColour(page, '--studeo-color-border-strong'));
    });
});
