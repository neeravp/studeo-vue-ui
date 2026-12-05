// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { generate, NAMES, pathsOf } from '../bin/icon-source.mjs';

const root = path.resolve(import.meta.dirname, '..');
const probe = path.join(root, 'build/icons-probe');
const rounded = (data) => `<path stroke-linecap="round" stroke-linejoin="round" d="${data}"/>`;
const svg = (...paths) => `<svg xmlns="http://www.w3.org/2000/svg">\n  ${paths.join('\n  ')}\n</svg>`;

function madeUpPackage() {
    fs.rmSync(probe, { recursive: true, force: true });
    fs.mkdirSync(path.join(probe, '24/outline'), { recursive: true });
    fs.writeFileSync(path.join(probe, 'LICENSE'), 'The licence.\n');

    for (const [name, file] of Object.entries(NAMES)) {
        const paths = name === 'eye' ? [rounded('M3 0'), rounded('M3 1')] : [rounded(`M${name.length} 0`)];

        fs.writeFileSync(path.join(probe, `24/outline/${file}.svg`), svg(...paths));
    }

    return probe;
}

test('the paths of an icon are read, one or several, and a path that is not a rounded one is refused', () => {
    expect(pathsOf(svg(rounded('M1 1')), 'one')).toEqual(['M1 1']);
    expect(pathsOf(svg(rounded('M1 1'), rounded('M2 2')), 'two')).toEqual(['M1 1', 'M2 2']);
    expect(() => pathsOf(svg('<path d="M1 1"/>'), 'plain')).toThrow(/not a rounded path/);
    expect(() => pathsOf(svg(rounded('M1 1'), '<path d="M2 2"/>'), 'mixed')).toThrow(/not a rounded path/);
    expect(() => pathsOf(svg(), 'empty')).toThrow(/not a rounded path/);
});

test('the source of the icons names every icon of the specification, in a file of the set, with the licence of the set', () => {
    const { icons, license } = generate(madeUpPackage());

    expect(license).toBe('The licence.\n');
    expect(icons.startsWith('// Generated from the icons of the specification by bin/build-icons.mjs: do not edit.\n')).toBe(true);
    expect(icons).toContain("export const icons: Record<string, string[]> = {\n    'check': ['M5 0'],\n");
    expect(icons).toContain("    'close': ['M5 0'],\n");
    expect(icons).toContain("    'eye': ['M3 0', 'M3 1'],\n");
    expect(icons.endsWith('};\n')).toBe(true);

    for (const name of Object.keys(NAMES)) {
        expect(icons, name).toContain(`    '${name}': [`);
    }
});

test('a file of the set that is missing is an error', () => {
    const folder = madeUpPackage();

    fs.rmSync(path.join(folder, '24/outline/x-mark.svg'));

    expect(() => generate(folder)).toThrow(/cannot be read/);
});

test('the icons of the package are the icons of the specification, one entry for each', () => {
    const { icons } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/components.json'), 'utf8'));

    expect(Object.keys(NAMES).sort()).toEqual(icons.map((icon) => icon.name).sort());
});

test('the recorded icons and licence are what the script makes from the Heroicons package', () => {
    const fresh = 'build/icons-check';

    fs.rmSync(path.join(root, fresh), { recursive: true, force: true });
    execFileSync('node', ['bin/build-icons.mjs', fresh], { cwd: root, stdio: 'pipe' });

    for (const file of ['components/icons.ts', 'resources/icons/LICENSE']) {
        expect(fs.readFileSync(path.join(root, file), 'utf8'), file).toBe(fs.readFileSync(path.join(root, fresh, file), 'utf8'));
    }
});
