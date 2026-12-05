import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { failingPairs, ratio, variableColours } from './support/colour.mjs';
import { test } from './support/fixtures.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const spec = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/tokens.json'), 'utf8'));

/** A page with the stylesheet of the package, in a mode, with the style of a host if there is one. */
async function themePage(page, server, dark, hostStyle = '') {
    await page.goto(`${server.baseUrl}/fixtures/theme/theme.html`);
    await page.evaluate(({ on, css }) => {
        document.documentElement.classList.toggle('dark', on);
        const style = document.createElement('style');
        style.textContent = css;
        document.head.append(style);
    }, { on: dark, css: hostStyle });
}

/** The brands of some hosts: the accent, and in one case the page and the text, for each mode. */
const BRANDS = {
    indigo: { light: '--studeo-color-accent: #4f46e5;', dark: '--studeo-color-accent: #818cf8;' },
    teal: { light: '--studeo-color-accent: #0f766e;', dark: '--studeo-color-accent: #2dd4bf;' },
    rose: { light: '--studeo-color-accent: #e11d48;', dark: '--studeo-color-accent: #fb7185;' },
    orange: { light: '--studeo-color-accent: #c2410c;', dark: '--studeo-color-accent: #fb923c;' },
    'deep colours on a dark page and a pale accent on a light one': { light: '--studeo-color-accent: #a5b4fc; --studeo-color-success: #86efac;', dark: '--studeo-color-accent: #4f46e5; --studeo-color-danger: #b91c1c; --studeo-color-success: #15803d;' },
    'a warm page': { light: '--studeo-color-background: #fdf6e3; --studeo-color-text: #3b2f1e; --studeo-color-accent: #b45309;', dark: '--studeo-color-background: #1c1917; --studeo-color-text: #f5f5f4; --studeo-color-accent: #f59e0b;' },
    'a cool page': { light: '--studeo-color-background: #f1f5f9; --studeo-color-text: #0f172a; --studeo-color-accent: #2563eb;', dark: '--studeo-color-background: #0f172a; --studeo-color-text: #e2e8f0; --studeo-color-accent: #60a5fa;' },
};

for (const dark of [false, true]) {
    const mode = dark ? 'dark' : 'light';

    test(`every pair of colours of the specification reaches its contrast with the default colours in the ${mode} mode`, async ({ page, probeServer }) => {
        await themePage(page, probeServer, dark);

        assert.deepEqual(await failingPairs(page, spec), []);
    });

    for (const [name, brand] of Object.entries(BRANDS)) {
        test(`every pair reaches its contrast for the brand of ${name} in the ${mode} mode`, async ({ page, probeServer }) => {
            await themePage(page, probeServer, dark, `:root${dark ? '.dark' : ''} { ${brand[mode]} }`);

            assert.deepEqual(await failingPairs(page, spec), []);
        });
    }
}

test('a pair that fails is named with its ratio, and a foreground that fails says what the better of white and black would have reached', async ({ page, probeServer }) => {
    await themePage(page, probeServer, false, ':root { --studeo-color-accent-foreground: #777777; --studeo-color-text-muted: #cccccc; }');
    const failed = await failingPairs(page, spec);

    assert.ok(failed.some((line) => /^color-accent-foreground on color-accent: \d\.\d\d to one, below 4\.5; the better of white and black reaches [4-9]\.\d\d on this colour$/.test(line)), failed.join('\n'));
    assert.ok(failed.some((line) => /^color-text-muted on color-surface: \d\.\d\d to one, below 4\.5$/.test(line)), failed.join('\n'));
});

test('a region with the scope attribute computes the derived colours again from the colours that it sets; a region without it does not', async ({ page, probeServer }) => {
    await themePage(page, probeServer, false);

    await page.evaluate(() => {
        document.body.insertAdjacentHTML('beforeend', '<div id="with" data-studeo-scope style="--studeo-color-accent: #0f766e"></div><div id="without" style="--studeo-color-accent: #0f766e"></div>');
    });

    const names = ['--studeo-color-accent', '--studeo-color-accent-subtle', '--studeo-color-accent-text'];
    const outside = await variableColours(page, names);
    const withScope = await variableColours(page, names, '#with');
    const withoutScope = await variableColours(page, names, '#without');

    assert.notDeepEqual(withScope['--studeo-color-accent-text'], outside['--studeo-color-accent-text']);
    assert.notDeepEqual(withScope['--studeo-color-accent-subtle'], outside['--studeo-color-accent-subtle']);
    assert.deepEqual(withoutScope['--studeo-color-accent-text'], outside['--studeo-color-accent-text']);
    assert.deepEqual(withoutScope['--studeo-color-accent-subtle'], outside['--studeo-color-accent-subtle']);
    assert.notDeepEqual(withoutScope['--studeo-color-accent'], outside['--studeo-color-accent'], 'the region sets the accent itself, so it reads its own accent');
});

test('a host that sets a derived colour itself keeps it, and the colours that read it follow it', async ({ page, probeServer }) => {
    await themePage(page, probeServer, false, ':root { --studeo-color-surface: rgb(200, 220, 255); }');
    const names = ['--studeo-color-surface', '--studeo-color-field'];
    const colours = await variableColours(page, names);
    await themePage(page, probeServer, false);
    const standard = await variableColours(page, names);

    assert.deepEqual(colours['--studeo-color-surface'], [200, 220, 255]);
    assert.notDeepEqual(colours['--studeo-color-field'], standard['--studeo-color-field']);
    assert.ok(ratio(colours['--studeo-color-field'], [200, 220, 255]) < 1.2, 'the field is a step from the surface the host set');
});
