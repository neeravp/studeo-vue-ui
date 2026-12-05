// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { generate } from '../bin/token-css.mjs';

const root = path.resolve(import.meta.dirname, '..');

const tokens = [
    { name: 'color-text', category: 'color', kind: 'input', css: '--studeo-color-text', light: '#111111', dark: '#eeeeee' },
    { name: 'radius-control', category: 'radius', css: '--studeo-radius-control', value: '0.375rem' },
    { name: 'color-accent', category: 'color', kind: 'input', css: '--studeo-color-accent', light: '#7c3aed', dark: '#a78bfa' },
    { name: 'color-overlay', category: 'color', kind: 'constant', css: '--studeo-color-overlay', light: '#00000080', dark: '#000000b3' },
    { name: 'color-border', category: 'color', kind: 'derived', css: '--studeo-color-border', derive: 'color-mix(in oklab, var(--studeo-color-text), white var(--studeo-derive-mix))' },
];
const knobs = [{ name: 'derive-mix', css: '--studeo-derive-mix', light: '10%', dark: '14%' }];

test('inputs, constants, knobs and other tokens are written on the root, the ones with a dark value again under the dark class, the derived colours as rules, in the studeo layer', () => {
    expect(generate(tokens, knobs, 'data-scope')).toBe([
        '/* The design tokens of the specification as CSS variables. Generated: do not edit. */',
        '@layer studeo {',
        '    :root {',
        '        --studeo-color-text: #111111;',
        '        --studeo-radius-control: 0.375rem;',
        '        --studeo-color-accent: #7c3aed;',
        '        --studeo-color-overlay: #00000080;',
        '        --studeo-derive-mix: 10%;',
        '    }',
        '',
        '    :root.dark {',
        '        --studeo-color-text: #eeeeee;',
        '        --studeo-color-accent: #a78bfa;',
        '        --studeo-color-overlay: #000000b3;',
        '        --studeo-derive-mix: 14%;',
        '    }',
        '',
        '    :root, [data-scope] {',
        '        --studeo-color-border: color-mix(in oklab, var(--studeo-color-text), white var(--studeo-derive-mix));',
        '    }',
        '}',
        '',
    ].join('\n'));
});

test('no tokens give a stylesheet with empty blocks', () => {
    expect(generate([], [], 'data-scope')).toContain('    :root {\n    }\n\n    :root.dark {\n    }\n\n    :root, [data-scope] {\n    }\n');
});

test('the recorded stylesheet is what the generator makes from the specification', () => {
    const fresh = 'build/studeo-check.css';

    fs.rmSync(path.join(root, fresh), { force: true });
    execFileSync('node', ['bin/build-css.mjs', fresh], { cwd: root, stdio: 'pipe' });

    expect(fs.readFileSync(path.join(root, 'resources/css/studeo.css'), 'utf8')).toBe(fs.readFileSync(path.join(root, fresh), 'utf8'));
});

test('every token of the specification is a variable of the recorded stylesheet', () => {
    const { tokens: specified } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/tokens.json'), 'utf8'));
    const css = fs.readFileSync(path.join(root, 'resources/css/studeo.css'), 'utf8');

    expect(specified.length).toBeGreaterThan(0);

    for (const token of specified) {
        expect(css, token.css).toContain(`${token.css}: `);
    }
});

/** The declarations of the block of a selector in the recorded stylesheet, as an object in the order written. */
function declarationsOf(css, selector) {
    const start = css.indexOf(`    ${selector} {\n`);
    const end = css.indexOf('\n    }', start);

    return Object.fromEntries(css.slice(start, end).split('\n').slice(1).map((line) => line.trim().replace(/;$/, '').split(/: (.*)/s).slice(0, 2)));
}

const specification = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/tokens.json'), 'utf8'));
const recorded = fs.readFileSync(path.join(root, 'resources/css/studeo.css'), 'utf8');
const derived = specification.tokens.filter((token) => token.kind === 'derived');

test('the root element has every token that is not derived with its light value or its one value, and every knob with its light value', () => {
    const expected = Object.fromEntries([
        ...specification.tokens.filter((token) => token.kind !== 'derived').map((token) => [token.css, token.light ?? token.value]),
        ...specification.knobs.map((knob) => [knob.css, knob.light]),
    ]);

    expect(declarationsOf(recorded, ':root')).toEqual(expected);
});

test('the dark class has the dark value of every input, every constant and every knob, and nothing else', () => {
    const expected = Object.fromEntries([
        ...specification.tokens.filter((token) => token.dark !== undefined).map((token) => [token.css, token.dark]),
        ...specification.knobs.map((knob) => [knob.css, knob.dark]),
    ]);

    expect(declarationsOf(recorded, ':root.dark')).toEqual(expected);
});

test('every derived colour has the rule of the specification, as it stands, on the root element and on the scope attribute', () => {
    const expected = Object.fromEntries(derived.map((token) => [token.css, token.derive]));

    expect(derived.length).toBeGreaterThan(0);
    expect(declarationsOf(recorded, `:root, [${specification.scope.attribute}]`)).toEqual(expected);
});

test('a rule reads variables only: it holds no colour of its own', () => {
    for (const token of derived) {
        expect(token.derive, token.css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    }
});
