// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));

const manifest = readJson('package.json');
const composer = readJson('composer.json');

test('every tool is pinned to an exact version', () => {
    const groups = [manifest.dependencies ?? {}, manifest.devDependencies ?? {}];

    for (const [name, version] of groups.flatMap((group) => Object.entries(group))) {
        expect(version, name).toMatch(/^\d+\.\d+\.\d+$/);
    }
});

test('TypeScript stays on the version that vue-tsc supports', () => {
    expect(manifest.devDependencies.typescript).toBe('6.0.3');
});

test('the npm package is private and has the local name', () => {
    expect(manifest.private).toBe(true);
    expect(manifest.name).toBe('studeo-vue-ui');
    expect(manifest.type).toBe('module');
});

test('the check and the lint fail on a warning', () => {
    expect(manifest.scripts.check).toContain('--max-warnings 0');
    expect(manifest.scripts.lint).toContain('--max-warnings 0');
});

test('the Composer package requires the specification as a development dependency', () => {
    expect(composer.name).toBe('studeo/vue-ui');
    expect(composer['require-dev']['studeo/ui-spec']).toBe('^0.1');
    expect(composer.repositories).toBeUndefined();
});

test('every npm script that a Composer script calls exists', () => {
    const called = Object.values(composer.scripts)
        .flat()
        .map((command) => /^npm (?:run )?([\w:-]+)$/.exec(command)?.[1])
        .filter((name) => name !== undefined);

    expect(called.length).toBeGreaterThan(0);

    for (const name of called) {
        expect(Object.keys(manifest.scripts), name).toContain(name);
    }
});
