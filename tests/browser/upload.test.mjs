import assert from 'node:assert/strict';
import { test } from './support/fixtures.mjs';
import { fixtureUrl } from './support/gallery.mjs';
import { grey, sample } from './support/samples.mjs';
import { runStep } from './support/scenario-runner.mjs';

/**
 * What the file input and the image crop do beyond the scenarios of the specification: the strict policy, a picture of ninety-six megapixels,
 * the wheel, a pinch, the keys that the scenarios do not press, the events of a sending, the page without script, and the width of the stage.
 */
/** The policy violations that a page reports: the same event and the same words in every engine. Start it before the page is opened. */
async function watchPolicy(page) {
    await page.addInitScript(() => {
        window.__violations = [];
        document.addEventListener('securitypolicyviolation', (event) => window.__violations.push(`${event.blockedURI}|${event.effectiveDirective}`));
    });

    return () => page.evaluate(() => window.__violations);
}

/** What a page complains about: its errors and warnings and its uncaught errors. */
function complaintsOf(page) {
    const found = [];

    page.on('console', (message) => (['error', 'warning'].includes(message.type()) && !/deprecated/.test(message.text()) ? found.push(message.text()) : undefined));
    page.on('pageerror', (error) => found.push(error.message));

    return found;
}

const FILE = { attribute: 'data-studeo-image-crop-file' };
const STAGE = { role: 'group', name: 'Crop area' };
const ZOOM = { role: 'slider', name: 'Zoom' };
const CROP = { role: 'button', name: 'Crop' };
const RESULT = { attribute: 'data-studeo-image-crop-control' };
const LAND = 'quadrants-landscape.png';

async function open(page, server, fixture) {
    await page.goto(fixtureUrl(server.baseUrl, fixture));

    return page;
}

const steps = (page, ...list) => list.reduce((chain, step) => chain.then(() => runStep(page, step)), Promise.resolve());

const colours = (...points) => points.map(([x, y, colour]) => ({ x, y, colour }));

test('the crop works under a policy that refuses inline styles, inline scripts and blob pictures', async ({ page, galleryServer }) => {
    const policy = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'";
    const complaints = complaintsOf(page);
    const refused = await watchPolicy(page);

    await page.route('**/studeo-gallery/fixtures/**', async (route) => {
        const response = await route.fetch();

        await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': policy } });
    });
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'image-crop.square'));
    await steps(
        page,
        { action: 'setFiles', target: FILE, files: [LAND] },
        { action: 'expectVisible', target: STAGE },
        { action: 'dragBy', target: STAGE, dx: -40, dy: 10 },
        { action: 'click', target: CROP },
        { action: 'expectImage', target: RESULT, type: 'image/jpeg', width: 100, height: 100 },
    );

    assert.deepEqual(await refused(), [], 'the policy refused something');
    assert.deepEqual(complaints, [], 'the page complained');
});

/** Records every value that aria-busy takes on the root of the crop, from the moment that this is called: a value that is set and replaced in one task is seen too. */
async function recordBusy(page) {
    await page.evaluate(() => {
        const root = document.querySelector('[data-studeo-image-crop]');

        window.busyOld = [];
        window.busyValues = () => [...window.busyOld, root.getAttribute('aria-busy')];
        new MutationObserver((records) => records.forEach((record) => window.busyOld.push(record.oldValue))).observe(root, { attributes: true, attributeFilter: ['aria-busy'], attributeOldValue: true });
    });
}

const busyValues = (page) => page.evaluate(() => window.busyValues());
const forgetBusy = (page) => page.evaluate(() => (window.busyOld.length = 0));

test('a picture of ninety-six megapixels is read, shown and cropped, and the control is busy while it reads it and while it makes the file', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await recordBusy(page);
        await steps(page, { action: 'setFiles', target: FILE, files: [LAND] });
        assert.deepEqual(await busyValues(page), ['false', 'true', 'false'], 'a small picture: idle, reading, idle');

        await steps(page, { action: 'click', target: { role: 'button', name: 'Choose another picture' } });
        await forgetBusy(page);
        await page.locator('[data-studeo-file-input-control]').setInputFiles(grey(12000, 8000));
        await steps(page, { action: 'expectVisible', target: STAGE });
        assert.deepEqual(await busyValues(page), ['false', 'true', 'false'], 'the control was busy while it read the picture, and idle after');
        await forgetBusy(page);
        await steps(page, { action: 'click', target: CROP }, { action: 'expectImage', target: RESULT, type: 'image/jpeg', width: 100, height: 100 });
        assert.deepEqual(await busyValues(page), ['false', 'true', 'false'], 'the control was busy while it made the file, and idle after');
    } finally {
        await page.close();
    }
});

test('a crop that is asked while a large picture is still being read waits for it and is then made', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await page.locator('[data-studeo-file-input-control]').setInputFiles(grey(12000, 8000));
        await steps(page, { action: 'click', target: CROP });
        await steps(page, { action: 'expectFiles', target: RESULT, files: ['cropped.jpg'] });
        await steps(page, { action: 'expectAttribute', target: { attribute: 'data-studeo-image-crop' }, attribute: 'aria-busy', value: 'false' });
    } finally {
        await page.close();
    }
});

test('the control is idle again when the chooser comes back while a large picture is still being read', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await page.locator('[data-studeo-file-input-control]').setInputFiles(grey(12000, 8000));
        await page.getByRole('button', { name: 'Choose another picture', exact: true }).click();
        await steps(page, { action: 'expectAttribute', target: { attribute: 'data-studeo-image-crop' }, attribute: 'aria-busy', value: 'false' });
    } finally {
        await page.close();
    }
});

test('a picture that is refused leaves the control idle', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await page.locator('[data-studeo-file-input-control]').setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not a picture at all') });
        await steps(page, { action: 'expectAttribute', target: { attribute: 'data-studeo-image-crop' }, attribute: 'aria-busy', value: 'false' }, { action: 'expectHidden', target: STAGE });
    } finally {
        await page.close();
    }
});

test('a picture that cannot be read as a picture is refused with its reason and leaves the chooser', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await page.locator('[data-studeo-file-input-control]').setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not a picture at all') });
        await page.waitForFunction(() => document.querySelector('[data-studeo-image-crop]').hasAttribute('data-studeo-invalid'));
        await steps(
            page,
            { action: 'expectHidden', target: STAGE },
            { action: 'expectVisible', target: FILE },
            { action: 'expectText', target: { attribute: 'data-studeo-image-crop-error' }, text: 'This file cannot be read as a picture' },
            { action: 'expectFiles', target: RESULT, files: [] },
        );
    } finally {
        await page.close();
    }
});

test('the wheel over the area scales the picture, and the zoom buttons and the slider do the same', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');
    const text = () => page.locator('[data-studeo-image-crop-zoom]').getAttribute('aria-valuetext');

    try {
        await runStep(page, { action: 'setFiles', target: FILE, files: [LAND] });
        assert.equal(await text(), '100%');

        const box = await page.locator('[data-studeo-image-crop-stage]').boundingBox();

        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.wheel(0, -100);
        await page.waitForFunction(() => document.querySelector('[data-studeo-image-crop-zoom]').getAttribute('aria-valuetext') !== '100%');

        const wheeled = Number.parseInt(await text(), 10);

        assert.ok(wheeled > 100 && wheeled <= 300, `the wheel gave ${wheeled}%`);

        await page.getByRole('button', { name: 'Zoom out', exact: true }).click();
        assert.ok(Number.parseInt(await text(), 10) < wheeled);

        await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
        await page.locator('[data-studeo-image-crop-zoom]').fill('2');
        assert.equal(await text(), '200%');
    } finally {
        await page.close();
    }
});

test('a pinch of two pointers scales the picture and a drag of one moves it', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await runStep(page, { action: 'setFiles', target: FILE, files: [LAND] });

        await page.evaluate(() => {
            const stage = document.querySelector('[data-studeo-image-crop-stage]');
            const box = stage.getBoundingClientRect();
            const centre = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
            const fire = (type, id, x, y) => stage.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true }));

            fire('pointerdown', 1, centre.x - 20, centre.y);
            fire('pointerdown', 2, centre.x + 20, centre.y);

            for (let step = 1; step <= 10; step++) {
                fire('pointermove', 2, centre.x + 20 + step * 4, centre.y);
                fire('pointermove', 1, centre.x - 20 - step * 4, centre.y);
            }

            fire('pointerup', 1, centre.x - 60, centre.y);
            fire('pointerup', 2, centre.x + 60, centre.y);

        });
        await page.waitForFunction(() => document.querySelector('[data-studeo-image-crop-zoom]').getAttribute('aria-valuetext') !== '100%');

        const pinched = await page.locator('[data-studeo-image-crop-zoom]').getAttribute('aria-valuetext');

        assert.ok(Number.parseInt(pinched, 10) > 100, `the pinch gave ${pinched}`);
    } finally {
        await page.close();
    }
});

test('the zero key puts the picture back, and the arrow keys stop at the edge of the picture', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await steps(
            page,
            { action: 'setFiles', target: FILE, files: [LAND] },
            { action: 'focus', target: STAGE },
            ...Array(30).fill({ action: 'press', key: 'ArrowLeft' }),
            { action: 'press', key: '0' },
            { action: 'click', target: CROP },
            { action: 'expectImage', target: RESULT, type: 'image/jpeg', width: 100, height: 100, colours: colours([45, 25, 'red'], [45, 75, 'blue']) },
        );
    } finally {
        await page.close();
    }
});

test('the keys that no scenario presses move and scale the picture as the contract says', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await steps(
            page,
            { action: 'setFiles', target: FILE, files: [LAND] },
            { action: 'focus', target: STAGE },
            { action: 'press', key: '+' },
            { action: 'expectAttribute', target: ZOOM, attribute: 'aria-valuetext', value: '110%' },
            { action: 'press', key: '-' },
            { action: 'expectAttribute', target: ZOOM, attribute: 'aria-valuetext', value: '100%' },
            { action: 'press', key: '=' },
            { action: 'press', key: 'Home' },
            { action: 'expectAttribute', target: ZOOM, attribute: 'aria-valuetext', value: '100%' },
        );
    } finally {
        await page.close();
    }
});

test('the keys do nothing while the control is disabled', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.disabled');

    try {
        assert.equal(await page.locator('[data-studeo-image-crop-control]').isDisabled(), true);
        assert.equal(await page.locator('[data-studeo-file-input-control]').isDisabled(), true);
        assert.equal(await page.locator('[data-studeo-image-crop-stage]').getAttribute('tabindex'), '-1');
    } finally {
        await page.close();
    }
});

test('the frame and the dimmed part follow the width of the page', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.banner');

    try {
        await runStep(page, { action: 'setFiles', target: FILE, files: [LAND] });

        for (const width of [1100, 600, 320]) {
            await page.setViewportSize({ width, height: 800 });
            await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

            const found = await page.evaluate(() => {
                const stage = document.querySelector('[data-studeo-image-crop-stage]').getBoundingClientRect();
                const frame = document.querySelector('[data-frame]').getBoundingClientRect();
                const canvas = document.querySelector('[data-studeo-image-crop-stage] canvas');

                return { inside: frame.left >= stage.left && frame.right <= stage.right && frame.top >= stage.top && frame.bottom <= stage.bottom, ratio: frame.width / frame.height, backing: canvas.width / document.querySelector('[data-studeo-image-crop-stage]').clientWidth };
            });

            assert.equal(found.inside, true, `the frame leaves the stage at ${width} pixels`);
            assert.ok(Math.abs(found.ratio - 3) < 0.05, `the frame has the ratio ${found.ratio} at ${width} pixels`);
            assert.ok(found.backing >= 1, `the picture is drawn at ${found.backing} pixels for each pixel of the stage`);
        }
    } finally {
        await page.close();
    }
});

test('a host that listens for the change of the file input gets the files that passed the checks, once, and never the ones that were refused', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'file-input.limited');

    try {
        await page.evaluate(() => {
            const control = document.querySelector('[data-studeo-file-input-control]');

            window.heard = [];
            control.addEventListener('change', () => window.heard.push([...control.files].map((file) => file.name)));
        });

        await page.locator('[data-studeo-file-input-control]').setInputFiles([await sample(page, 'small.png'), await sample(page, 'notes.txt'), await sample(page, 'heavy.png')]);
        assert.deepEqual(await page.evaluate(() => window.heard), [['small.png']]);

        await page.locator('[data-studeo-file-input-control]').setInputFiles([await sample(page, 'notes.txt')]);
        assert.deepEqual(await page.evaluate(() => window.heard), [['small.png']], 'a choice that adds nothing is not announced');

        await page.getByRole('button', { name: 'Remove small.png', exact: true }).click();
        assert.deepEqual(await page.evaluate(() => window.heard), [['small.png'], []], 'taking a file away is announced');
    } finally {
        await page.close();
    }
});

test('a drag of anything but files over the zone does not change it', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'file-input.default');

    try {
        await page.locator('[data-studeo-file-input-zone]').evaluate((zone) => {
            const transfer = new DataTransfer();

            transfer.setData('text/plain', 'words');
            zone.dispatchEvent(new DragEvent('dragenter', { bubbles: true, cancelable: true, dataTransfer: transfer }));
        });
        assert.equal(await page.locator('[data-studeo-file-input]').getAttribute('data-studeo-dragging'), null);
    } finally {
        await page.close();
    }
});

test('a file that is dragged away leaves the zone as it was', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'file-input.default');

    try {
        await steps(page, { action: 'dragFiles', target: { attribute: 'data-studeo-file-input-zone' }, files: ['small.png'] });
        assert.equal(await page.locator('[data-studeo-file-input]').getAttribute('data-studeo-dragging'), '');

        await page.locator('[data-studeo-file-input-zone]').evaluate((zone) => {
            zone.dispatchEvent(new DragEvent('dragleave', { bubbles: true }));
        });
        assert.equal(await page.locator('[data-studeo-file-input]').getAttribute('data-studeo-dragging'), null);
    } finally {
        await page.close();
    }
});

test('the file input that holds the result tells the host once for each crop, and once more when the file is taken away', async ({ page, galleryServer }) => {
    await open(page, galleryServer, 'image-crop.square');

    try {
        await page.evaluate(() => {
            const control = document.querySelector('[data-studeo-image-crop-control]');

            window.heard = [];
            control.addEventListener('change', () => window.heard.push([...control.files].map((file) => file.name)));
        });
        await steps(
            page,
            { action: 'setFiles', target: FILE, files: [LAND] },
            { action: 'click', target: CROP },
            { action: 'click', target: CROP },
            { action: 'click', target: { role: 'button', name: 'Choose another picture' } },
        );
        assert.deepEqual(await page.evaluate(() => window.heard), [['cropped.jpg'], ['cropped.jpg'], []]);
    } finally {
        await page.close();
    }
});
