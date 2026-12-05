import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from './support/fixtures.mjs';
import { guardProblems, implementedComponents, root } from './support/gallery.mjs';

const { components } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/components.json'), 'utf8'));
const { scenarios } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/scenarios.json'), 'utf8'));

test('the server of the probe pages serves only the fixtures, the built script and node_modules', async ({ probeServer }) => {
    const found = await fetch(`${probeServer.baseUrl}/fixtures/runner/probe.html`);
    assert.equal(found.status, 200);

    // An encoded slash survives the URL parser, so the path reaches the server as ../../../package.json.
    const outside = await fetch(`${probeServer.baseUrl}/fixtures/..%2f..%2f..%2fpackage.json`);
    assert.equal(outside.status, 404);

    const outsideDist = await fetch(`${probeServer.baseUrl}/dist/..%2fpackage.json`);
    assert.equal(outsideDist.status, 404);

    const other = await fetch(`${probeServer.baseUrl}/package.json`);
    assert.equal(other.status, 404);
});

test('the build makes the page, its script and a stylesheet that holds the token variables', async ({ galleryServer }) => {
    const page = await fetch(`${galleryServer.baseUrl}/index.html`);
    const html = await page.text();

    assert.equal(page.status, 200);
    assert.match(html, /<script type="module"[^>]+src="\/assets\/[^"]+\.js"/);
    assert.match(html, /<link rel="stylesheet"[^>]+href="\/studeo\.css"/);

    const stylesheet = await fetch(`${galleryServer.baseUrl}/studeo.css`);
    const css = await stylesheet.text();

    assert.equal(stylesheet.status, 200);
    assert.match(css, /@layer studeo/);
    assert.match(css, /--studeo-color-accent: #7c3aed;/);
});

test('the server answers 404 for everything but the page, its script and the stylesheet', async ({ galleryServer }) => {
    assert.equal((await fetch(`${galleryServer.baseUrl}/package.json`)).status, 404);
    assert.equal((await fetch(`${galleryServer.baseUrl}/assets/nothing.js`)).status, 404);
    assert.equal((await fetch(`${galleryServer.baseUrl}/assets/..%2f..%2f..%2fpackage.json`)).status, 404);
    assert.equal((await fetch(`${galleryServer.baseUrl}/gallery.css`)).status, 404);
});

test('a component is implemented when it has a file named after it', () => {
    const folder = path.join(root, 'build/components-probe');

    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });

    for (const name of ['StudeoButton.vue', 'StudeoCodeInput.vue', 'StudeoToastRegion.vue', 'Other.vue', 'StudeoNotes.txt']) {
        fs.writeFileSync(path.join(folder, name), '');
    }

    assert.deepEqual(implementedComponents(folder), ['button', 'code-input', 'toast-region']);
    assert.deepEqual(implementedComponents(path.join(root, 'build/no-such-folder')), []);
});

test('the guard reports what is wrong', () => {
    const made = [
        { name: 'a', fixtures: [{ name: 'one', slots: { default: { fixture: 'b.one' } } }, { name: 'two', slots: { default: [{ fixture: 'a.one' }, { fixture: 'z.one' }] } }, { name: 'held', slots: {}, in: { fixture: 'y.one', slot: 'default' } }] },
        { name: 'b', fixtures: [{ name: 'one', slots: {} }] },
        { name: 'c', fixtures: [{ name: 'one', slots: {} }] },
    ];
    const some = [
        { id: 'a-works', component: 'a', fixture: 'a.one' },
        { id: 'a-strays', component: 'a', fixture: 'a.nothing' },
        { id: 'b-works', component: 'b', fixture: 'b.one' },
    ];

    assert.deepEqual(guardProblems({ components: made, scenarios: some, implemented: ['a', 'b', 'c', 'q'] }), [
        'the fixture a.two refers to z.one, which does not exist or belongs to a component that is not implemented',
        'the fixture a.held refers to y.one, which does not exist or belongs to a component that is not implemented',
        'the scenario a-strays names the fixture a.nothing, which a does not have',
        'the component c has no scenario',
        'q has a file but is not in the specification',
    ]);
    assert.deepEqual(guardProblems({ components: made, scenarios: some, implemented: ['b'] }), []);
    assert.deepEqual(guardProblems({ components: made, scenarios: some, implemented: ['a'] }).slice(0, 1), ['the fixture a.one refers to b.one, which does not exist or belongs to a component that is not implemented']);
});

test('every implemented component passes the guard', () => {
    assert.deepEqual(guardProblems({ components, scenarios, implemented: implementedComponents() }), []);
});
