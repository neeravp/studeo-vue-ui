import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { srgb, variableColours } from './support/colour.mjs';
import { test } from './support/fixtures.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { tokens, knobs, scope } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/tokens.json'), 'utf8'));
const written = tokens.filter((token) => token.kind !== 'derived');
const derived = tokens.filter((token) => token.kind === 'derived');

/** The page with the stylesheet of the package only, in a mode. */
async function themePage(page, server, dark) {
    await page.goto(`${server.baseUrl}/fixtures/theme/theme.html`);
    await page.evaluate((on) => document.documentElement.classList.toggle('dark', on), dark);
}

/** Reads every variable that is written as a value (the inputs, the constants, the knobs and the other tokens) from the root element, as text. */
async function variables(page, server, dark) {
    await themePage(page, server, dark);

    return page.evaluate((list) => {
        const style = getComputedStyle(document.documentElement);

        return Object.fromEntries(list.map((name) => [name, style.getPropertyValue(name).trim()]));
    }, [...written, ...knobs].map((item) => item.css));
}

test('without the dark class every input, constant, knob and other token has its light value, or its one value', async ({ page, probeServer }) => {
    const expected = Object.fromEntries([...written.map((t) => [t.css, t.light ?? t.value]), ...knobs.map((k) => [k.css, k.light])]);

    assert.deepEqual(await variables(page, probeServer, false), expected);
});

test('with the dark class every input, constant and knob has its dark value and every other variable keeps its value', async ({ page, probeServer }) => {
    const expected = Object.fromEntries([...written.map((t) => [t.css, t.dark ?? t.value]), ...knobs.map((k) => [k.css, k.dark])]);

    assert.deepEqual(await variables(page, probeServer, true), expected);
});

for (const dark of [false, true]) {
    test(`every derived colour is the colour that its rule gives, and is valid, in the ${dark ? 'dark' : 'light'} mode`, async ({ page, probeServer }) => {
        await themePage(page, probeServer, dark);

        const colours = await variableColours(page, derived.map((token) => token.css));

        for (const token of derived) {
            assert.notEqual(colours[token.css], null, `${token.css} is not valid`);
            assert.deepEqual(colours[token.css], await srgb(page, await page.evaluate((rule) => {
                const probe = document.createElement('i');
                probe.style.color = rule;
                document.body.append(probe);

                return getComputedStyle(probe).color;
            }, token.derive)), `${token.css} is not what its rule gives`);
        }
    });
}

test('the stylesheet is in the studeo layer: a rule of a host outside every layer wins even when it comes first', async ({ page, probeServer }) => {
    await themePage(page, probeServer, false);

    const value = await page.evaluate(() => {
        const style = document.createElement('style');
        style.textContent = ':root { --studeo-color-accent: #123456; }';
        document.head.prepend(style);

        return getComputedStyle(document.documentElement).getPropertyValue('--studeo-color-accent').trim();
    });

    assert.equal(value, '#123456');
});

test('the scope attribute is the one that the specification names', async () => {
    assert.equal(scope.attribute, 'data-studeo-scope');
    assert.match(fs.readFileSync(path.join(root, 'resources/css/studeo.css'), 'utf8'), /:root, \[data-studeo-scope\] \{/);
});
