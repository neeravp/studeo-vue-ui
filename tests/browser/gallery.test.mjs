import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from './support/fixtures.mjs';
import { fixtureUrl, implementedComponents, root } from './support/gallery.mjs';
import { runScenario } from './support/scenario-runner.mjs';

const { scenarios } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/scenarios.json'), 'utf8'));

test('a fixture that is not there shows an error instead of a component', async ({ page, galleryServer }) => {
    await page.goto(fixtureUrl(galleryServer.baseUrl, 'nothing.here'));

    const alert = page.getByRole('alert');

    assert.equal(await alert.count(), 1);
    assert.match(await alert.textContent(), /no fixture "nothing\.here"/);
});

const implemented = implementedComponents();

for (const scenario of scenarios.filter((candidate) => implemented.includes(candidate.component))) {
    test(`scenario ${scenario.id}`, async ({ page, galleryServer }) => {
        await runScenario(page, (fixture) => fixtureUrl(galleryServer.baseUrl, fixture), scenario);
    });
}
