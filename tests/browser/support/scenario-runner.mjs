import assert from 'node:assert/strict';
import { sample } from './samples.mjs';

const STEP_TIMEOUT = 10000;
/** How long a step waits for the page to be quiet, in milliseconds: a ceiling for a machine that is slow, which a page that works never reaches. */
export const QUIET_LIMIT = 30000;
const ATTRIBUTE_TARGET = /^data-studeo-[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Finds the elements of a target: by role and exact accessible name, or by a
 * data-studeo-* attribute. Never by a class, an id or a position.
 */
function locate(page, target) {
    if (target.role !== undefined) {
        return page.getByRole(target.role, { name: target.name, exact: true });
    }

    assert.match(target.attribute ?? '', ATTRIBUTE_TARGET, `target attribute "${target.attribute}" is not a data-studeo-* name`);

    return page.locator(`[${target.attribute}]`);
}

function describe(target) {
    return target.role !== undefined ? `${target.role} "${target.name}"` : `[${target.attribute}]`;
}

/** The target must match exactly one element. */
async function one(page, target) {
    const locator = locate(page, target);
    const count = await locator.count();
    assert.equal(count, 1, `target ${describe(target)} matches ${count} elements, expected 1`);

    return locator;
}

function normalise(text) {
    return (text ?? '').replace(/\s+/g, ' ').trim();
}

/** The file input of a target: the target itself, or the one file input that it holds. */
async function fileInput(page, target) {
    const locator = await one(page, target);

    if (await locator.evaluate((element) => element.matches('input[type="file"]'))) {
        return locator;
    }

    const inner = locator.locator('input[type="file"]');
    const count = await inner.count();

    assert.equal(count, 1, `target ${describe(target)} holds ${count} file inputs, expected 1`);

    return inner;
}

async function payloads(page, names) {
    return Promise.all(names.map((name) => sample(page, name)));
}

/** Sends the events of a drag of files to the target, in the given order, with a transfer that holds the files. */
async function dispatchDrag(page, step, events) {
    const files = (await payloads(page, step.files)).map((file) => ({ ...file, buffer: file.buffer.toString('base64') }));

    await (await one(page, step.target)).evaluate(
        (element, { files: given, events: kinds }) => {
            const transfer = new DataTransfer();

            for (const file of given) {
                const bytes = Uint8Array.from(atob(file.buffer), (character) => character.charCodeAt(0));

                transfer.items.add(new File([bytes], file.name, { type: file.mimeType }));
            }

            for (const kind of kinds) {
                element.dispatchEvent(new DragEvent(kind, { bubbles: true, cancelable: true, dataTransfer: transfer }));
            }
        },
        { files, events },
    );
}

const COLOURS = { red: [255, 0, 0], green: [0, 255, 0], blue: [0, 0, 255], yellow: [255, 255, 0], white: [255, 255, 255] };

/** A colour is the named one when each channel is within 48 of its own; transparent is an alpha below 16. */
function isColour(pixel, name) {
    if (name === 'transparent') {
        return pixel[3] < 16;
    }

    return COLOURS[name].every((channel, index) => Math.abs(pixel[index] - channel) <= 48);
}

const handlers = {
    async click(page, step) {
        await (await one(page, step.target)).click({ timeout: STEP_TIMEOUT });
    },

    async focus(page, step) {
        await (await one(page, step.target)).focus({ timeout: STEP_TIMEOUT });
    },

    async fill(page, step) {
        await (await one(page, step.target)).fill(step.value, { timeout: STEP_TIMEOUT });
    },

    async press(page, step) {
        await page.keyboard.press(step.key);
    },

    async expectVisible(page, step) {
        const locator = await one(page, step.target);
        assert.equal(await locator.isVisible(), true, `${describe(step.target)} is not visible`);
    },

    // Hidden means: no element matches, or every match is not visible.
    async expectHidden(page, step) {
        const locator = locate(page, step.target);
        const count = await locator.count();

        for (let index = 0; index < count; index++) {
            assert.equal(await locator.nth(index).isVisible(), false, `${describe(step.target)} is visible`);
        }
    },

    async expectFocus(page, step) {
        const locator = await one(page, step.target);
        const focused = await locator.evaluate((element) => element === element.ownerDocument.activeElement);
        assert.equal(focused, true, `${describe(step.target)} does not have the focus`);
    },

    // The text of the element, with white space collapsed, contains the text.
    async expectText(page, step) {
        const locator = await one(page, step.target);
        const text = normalise(await locator.textContent());
        assert.ok(text.includes(normalise(step.text)), `${describe(step.target)} has the text "${text}", expected it to contain "${step.text}"`);
    },

    // Without a value, the attribute must be present; with a value, equal to it.
    async expectAttribute(page, step) {
        const locator = await one(page, step.target);
        const value = await locator.getAttribute(step.attribute);

        if (step.value === undefined) {
            assert.notEqual(value, null, `${describe(step.target)} has no attribute ${step.attribute}`);

            return;
        }

        assert.equal(value, step.value, `${describe(step.target)} has ${step.attribute}=${JSON.stringify(value)}, expected ${JSON.stringify(step.value)}`);
    },

    // The attribute must be absent, whatever its value would be; an empty value is a value.
    async expectNoAttribute(page, step) {
        const locator = await one(page, step.target);
        const value = await locator.getAttribute(step.attribute);

        assert.equal(value, null, `${describe(step.target)} has the attribute ${step.attribute}=${JSON.stringify(value)}, expected none`);
    },

    // The files are given to the file input the way the dialog gives them: the input holds exactly these files and the events of a choice follow.
    async setFiles(page, step) {
        const input = await fileInput(page, step.target);

        await input.setInputFiles(await payloads(page, step.files), { timeout: STEP_TIMEOUT });
    },

    // Files are dragged over the target and stay there: the events of entering and of moving over it.
    async dragFiles(page, step) {
        await dispatchDrag(page, step, ['dragenter', 'dragover']);
    },

    // The files are dropped on the target, after being dragged over it.
    async dropFiles(page, step) {
        await dispatchDrag(page, step, ['dragenter', 'dragover', 'drop']);
    },

    // A pointer is pressed in the middle of the target, moved by dx and dy through the points in between, and released.
    async dragBy(page, step) {
        const box = await (await one(page, step.target)).boundingBox();

        assert.ok(box !== null, `${describe(step.target)} has no box to drag in`);

        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;

        await page.mouse.move(x, y);
        await page.mouse.down();

        for (let part = 1; part <= 10; part++) {
            await page.mouse.move(x + (step.dx * part) / 10, y + (step.dy * part) / 10);
        }

        await page.mouse.up();
    },

    // The file input holds exactly the files with these names, in this order.
    async expectFiles(page, step) {
        const input = await fileInput(page, step.target);
        const names = await input.evaluate((element) => [...element.files].map((file) => file.name));

        assert.deepEqual(names, step.files, `${describe(step.target)} holds ${JSON.stringify(names)}, expected ${JSON.stringify(step.files)}`);
    },

    // The first file is an image of the type and the size, with the named colour at each point.
    async expectImage(page, step) {
        const input = await fileInput(page, step.target);
        const found = await input.evaluate(async (element, points) => {
            const file = element.files[0];

            if (file === undefined) {
                return null;
            }

            const bitmap = await createImageBitmap(file);
            const canvas = document.createElement('canvas');

            canvas.width = bitmap.width;
            canvas.height = bitmap.height;

            const context = canvas.getContext('2d');

            context.drawImage(bitmap, 0, 0);

            return {
                type: file.type,
                width: bitmap.width,
                height: bitmap.height,
                pixels: points.map((point) => Array.from(context.getImageData(Math.floor((bitmap.width * point.x) / 100), Math.floor((bitmap.height * point.y) / 100), 1, 1).data)),
            };
        }, step.colours ?? []);

        assert.ok(found !== null, `${describe(step.target)} holds no file`);
        assert.equal(found.type, step.type, `the file is ${found.type}, expected ${step.type}`);
        assert.deepEqual([found.width, found.height], [step.width, step.height], `the image is ${found.width} by ${found.height}, expected ${step.width} by ${step.height}`);

        for (const [index, point] of (step.colours ?? []).entries()) {
            assert.ok(isColour(found.pixels[index], point.colour), `the pixel at ${point.x}%, ${point.y}% is ${JSON.stringify(found.pixels[index])}, expected ${point.colour}`);
        }
    },
};

/** The actions the runner can perform, in the order of the specification. */
export const ACTIONS = Object.keys(handlers);

/** Returns the set of actions the scenarios use; throws on an action the runner lacks. */
export function actionsUsedBy(scenarios) {
    const used = new Set();

    for (const scenario of scenarios) {
        for (const step of scenario.steps) {
            assert.ok(ACTIONS.includes(step.action), `scenario ${scenario.id} uses the unknown action "${step.action}"`);
            used.add(step.action);
        }
    }

    return used;
}

/**
 * A step ends when the page is quiet: no element carries aria-busy="true" unless it is in the state data-studeo-loading or inside an element that is, which the host ends and
 * a step does not wait for. A page that is still busy when the limit is over fails the step.
 */
export async function settle(page, limit = QUIET_LIMIT) {
    try {
        await page.waitForFunction(() => document.querySelector('[aria-busy="true"]:not([data-studeo-loading], [data-studeo-loading] *)') === null, null, { timeout: limit, polling: 'raf' });
    } catch (error) {
        throw new Error(`the page was still busy after ${limit} ms`, { cause: error });
    }
}

export async function runStep(page, step) {
    assert.ok(Object.hasOwn(handlers, step.action), `unknown action "${step.action}"`);
    await handlers[step.action](page, step);
    await settle(page);
}

/**
 * Opens the fixture of the scenario and runs its steps in order. A failure
 * names the scenario and the step.
 *
 * @param {import('playwright').Page} page
 * @param {(fixture: string) => string} fixtureUrl
 */
export async function runScenario(page, fixtureUrl, scenario) {
    await page.goto(fixtureUrl(scenario.fixture));

    for (const [index, step] of scenario.steps.entries()) {
        try {
            await runStep(page, step);
        } catch (error) {
            throw new Error(`${scenario.id}, step ${index + 1} ${JSON.stringify(step)}: ${error.message}`, { cause: error });
        }
    }
}
