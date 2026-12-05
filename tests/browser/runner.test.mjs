import assert from 'node:assert/strict';
import { test } from './support/fixtures.mjs';
import { runScenario, runStep, settle } from './support/scenario-runner.mjs';

const button = (name) => ({ role: 'button', name });
const checkbox = { role: 'checkbox', name: 'Remember me' };
const email = { role: 'textbox', name: 'Email' };

test('click acts on the element found by role and exact name', async ({ probePage: page }) => {
    await runStep(page, { action: 'expectAttribute', target: button('Show password'), attribute: 'aria-pressed', value: 'false' });
    await runStep(page, { action: 'click', target: button('Show password') });
    await runStep(page, { action: 'expectAttribute', target: button('Show password'), attribute: 'aria-pressed', value: 'true' });
});

test('a name is matched exactly, so Save does not find Save draft', async ({ probePage: page }) => {
    await runStep(page, { action: 'click', target: button('Save') });
    await assert.rejects(runStep(page, { action: 'click', target: button('Sav') }), /matches 0 elements/);
});

test('focus and expectFocus agree, and expectFocus refuses an element without the focus', async ({ probePage: page }) => {
    await assert.rejects(runStep(page, { action: 'expectFocus', target: email }), /does not have the focus/);
    await runStep(page, { action: 'focus', target: email });
    await runStep(page, { action: 'expectFocus', target: email });
});

test('press sends the key to the focused element', async ({ probePage: page }) => {
    await runStep(page, { action: 'focus', target: checkbox });
    await runStep(page, { action: 'press', key: 'Space' });
    await runStep(page, { action: 'expectAttribute', target: { attribute: 'data-studeo-checkbox' }, attribute: 'data-studeo-checked' });
});

test('press without a focus on the checkbox leaves it off', async ({ probePage: page }) => {
    await runStep(page, { action: 'press', key: 'Space' });
    await assert.rejects(
        runStep(page, { action: 'expectAttribute', target: { attribute: 'data-studeo-checkbox' }, attribute: 'data-studeo-checked' }),
        /has no attribute data-studeo-checked/,
    );
});

test('fill types the value into the field', async ({ probePage: page }) => {
    await runStep(page, { action: 'fill', target: email, value: 'ada@example.com' });
    assert.equal(await page.inputValue('#email'), 'ada@example.com');
});

test('expectVisible passes for a visible element and refuses a hidden one', async ({ probePage: page }) => {
    await runStep(page, { action: 'expectVisible', target: button('Save') });
    await assert.rejects(runStep(page, { action: 'expectVisible', target: { attribute: 'data-studeo-note' } }), /is not visible/);
});

test('expectHidden passes for a hidden element and for no element, and refuses a visible one', async ({ probePage: page }) => {
    await runStep(page, { action: 'expectHidden', target: { attribute: 'data-studeo-note' } });
    await runStep(page, { action: 'expectHidden', target: { role: 'link', name: 'Name' } });
    await assert.rejects(runStep(page, { action: 'expectHidden', target: button('Save') }), /is visible/);
});

test('expectText compares the text with white space collapsed and accepts a part of it', async ({ probePage: page }) => {
    await runStep(page, { action: 'expectText', target: { attribute: 'data-studeo-text' }, text: 'Choose how you sign in.' });
    await runStep(page, { action: 'expectText', target: { attribute: 'data-studeo-list' }, text: 'Ada Lovelace' });
    await assert.rejects(
        runStep(page, { action: 'expectText', target: { attribute: 'data-studeo-text' }, text: 'Choose how they sign in.' }),
        /expected it to contain/,
    );
});

test('expectAttribute checks a value, the presence of an attribute, and refuses the rest', async ({ probePage: page }) => {
    await runStep(page, { action: 'expectAttribute', target: button('Show password'), attribute: 'aria-pressed', value: 'false' });
    await runStep(page, { action: 'expectAttribute', target: { attribute: 'data-studeo-off' }, attribute: 'disabled' });
    await runStep(page, { action: 'expectAttribute', target: { attribute: 'data-studeo-flag' }, attribute: 'data-studeo-flag' });
    await assert.rejects(
        runStep(page, { action: 'expectAttribute', target: button('Show password'), attribute: 'aria-pressed', value: 'true' }),
        /expected "true"/,
    );
    await assert.rejects(
        runStep(page, { action: 'expectAttribute', target: button('Show password'), attribute: 'aria-expanded' }),
        /has no attribute aria-expanded/,
    );
});

test('expectNoAttribute passes for an attribute that is missing and refuses one that is there, even an empty one', async ({ probePage: page }) => {
    await runStep(page, { action: 'expectNoAttribute', target: button('Show password'), attribute: 'aria-expanded' });
    await assert.rejects(
        runStep(page, { action: 'expectNoAttribute', target: button('Show password'), attribute: 'aria-pressed' }),
        /has the attribute aria-pressed/,
    );
    await assert.rejects(
        runStep(page, { action: 'expectNoAttribute', target: { attribute: 'data-studeo-flag' }, attribute: 'data-studeo-flag' }),
        /has the attribute data-studeo-flag/,
    );
});

test('a target that matches more than one element is refused', async ({ probePage: page }) => {
    await assert.rejects(runStep(page, { action: 'expectVisible', target: { attribute: 'data-studeo-twin' } }), /matches 2 elements, expected 1/);
});

test('an action the runner does not know is refused', async ({ probePage: page }) => {
    await assert.rejects(runStep(page, { action: 'hover', target: button('Save') }), /unknown action "hover"/);
    await assert.rejects(runStep(page, { action: 'constructor' }), /unknown action "constructor"/);
});

test('an attribute target that is not a data-studeo name is refused before it reaches a selector', async ({ probePage: page }) => {
    await assert.rejects(
        runStep(page, { action: 'expectVisible', target: { attribute: 'data-studeo-x], body [x' } }),
        /is not a data-studeo-\* name/,
    );
});

test('a failing scenario names the scenario and the step', async ({ probePage: page, probeServer }) => {
    const scenario = {
        id: 'probe-fails',
        component: 'probe',
        fixture: 'probe',
        summary: 'A scenario whose second step fails.',
        steps: [
            { action: 'expectVisible', target: button('Save') },
            { action: 'expectText', target: { attribute: 'data-studeo-text' }, text: 'nothing like it' },
        ],
    };

    await assert.rejects(
        runScenario(page, () => `${probeServer.baseUrl}/fixtures/runner/probe.html`, scenario),
        /probe-fails, step 2 .*expectText/,
    );
});

const busy = (page, attributes) => page.evaluate((given) => {
    const element = document.createElement('div');

    element.id = 'working';
    element.setAttribute('aria-busy', 'true');

    for (const name of given) {
        element.setAttribute(name, '');
    }

    document.body.append(element);
}, attributes);

test('a step ends when the page is quiet: it waits while an element is busy and goes on when the element is idle', async ({ probePage: page }) => {
    await busy(page, []);
    await page.evaluate(() => setTimeout(() => document.getElementById('working').setAttribute('aria-busy', 'false'), 400));

    const started = Date.now();

    await runStep(page, { action: 'expectVisible', target: button('Save') });
    assert.ok(Date.now() - started >= 350, 'the step did not wait for the busy element');
});

test('a page that stays busy fails the step after the limit', async ({ probePage: page }) => {
    await busy(page, []);
    await assert.rejects(settle(page, 300), /still busy after 300 ms/);
});

test('an element that the host marks as loading is not waited for', async ({ probePage: page }) => {
    await busy(page, ['data-studeo-loading']);
    await runStep(page, { action: 'expectVisible', target: button('Save') });
});

test('an element inside a component that the host marks as loading is not waited for either', async ({ probePage: page }) => {
    await page.evaluate(() => {
        const root = document.createElement('div');

        root.setAttribute('data-studeo-loading', '');
        root.innerHTML = '<input aria-busy="true" aria-label="Checking">';
        document.body.append(root);
    });
    await runStep(page, { action: 'expectVisible', target: button('Save') });
});
