// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, expect, test } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');
const fresh = 'build/dist-check';

function filesOf(folder) {
    const base = path.join(root, folder);

    return fs.readdirSync(base, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => path.relative(base, path.join(entry.parentPath, entry.name)))
        .sort();
}

beforeAll(() => {
    fs.rmSync(path.join(root, fresh), { recursive: true, force: true });
    execFileSync('node', ['bin/build.mjs', fresh], { cwd: root, stdio: 'pipe' });
}, 120000);

test('the build writes the module and its declaration file', () => {
    const files = filesOf(fresh);

    expect(files).toContain('index.js');
    expect(files).toContain('index.d.ts');
});

test('the module imports vue and holds no copy of it', () => {
    const module = fs.readFileSync(path.join(root, fresh, 'index.js'), 'utf8');

    expect(module).toMatch(/from ["']vue["']/);
    expect(module).not.toContain('__v_isVNode');
});

test('every component has a declaration file', () => {
    const components = fs.readdirSync(path.join(root, 'components')).filter((name) => /^Studeo[A-Za-z0-9]+\.vue$/.test(name));

    expect(components.length).toBeGreaterThan(0);

    for (const component of components) {
        expect(filesOf(fresh), component).toContain(path.join('components', `${component}.d.ts`));
    }
});

test('the committed dist folder is what the build makes', () => {
    expect(filesOf('dist')).toEqual(filesOf(fresh));

    for (const file of filesOf(fresh)) {
        const committed = fs.readFileSync(path.join(root, 'dist', file), 'utf8');

        expect(committed, file).toBe(fs.readFileSync(path.join(root, fresh, file), 'utf8'));
    }
});
