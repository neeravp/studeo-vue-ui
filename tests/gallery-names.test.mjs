// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { specificationName } from '../gallery/fixture.ts';
import { implementedComponents } from './browser/support/gallery.mjs';

const root = path.resolve(import.meta.dirname, '..');

test('the page of the gallery and its guard name every component file the same way', () => {
    const files = fs.readdirSync(path.join(root, 'components')).filter((name) => /^Studeo[A-Za-z0-9]+\.vue$/.test(name));

    expect(files.length).toBeGreaterThan(0);
    expect(files.map((file) => specificationName(`components/${file}`)).sort()).toEqual(implementedComponents());
});
