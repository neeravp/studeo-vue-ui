import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from '@playwright/test';
import { root } from './support/gallery.mjs';
import { classProblems, utilityRules } from './support/class-rules.mjs';

const out = path.join(root, 'build/classes');
const { tokens } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/tokens.json'), 'utf8'));
const tokenNames = new Set(tokens.map((token) => token.css));

const GOOD = [
    'flex', 'items-center', 'justify-between', 'shrink-0', 'w-full', 'truncate', 'sr-only', 'cursor-pointer',
    'border', 'outline-2', 'outline-offset-2', 'underline', 'hover:underline',
    'border-separate', 'border-spacing-0', '*:border-b', '*:border-(color:--studeo-color-border)', '*:even:bg-(color:--studeo-color-accent-subtle)', '*:*:text-(color:--studeo-color-text-muted)',
    'bg-(color:--studeo-color-accent)',
    'text-(color:--studeo-color-accent-foreground)',
    'border-(color:--studeo-color-border)',
    'outline-(color:--studeo-color-focus-ring)',
    'bg-(color:--studeo-color-accent)/50',
    'px-4', 'p-4', 'gap-2', 'h-9', 'size-4', 'max-w-md', 'w-1/2', 'w-[13px]', 'w-[12ch]', 'p-[3px]', 'leading-6',
    'rounded-(--studeo-radius-control)',
    'text-sm', 'font-medium', 'font-bold', 'leading-tight', 'shadow-md', 'shadow-lg',
    'font-(family-name:--studeo-font-family-sans)',
    'hover:bg-[color-mix(in_oklab,var(--studeo-color-accent)_88%,var(--studeo-color-accent-foreground))]',
    'focus-visible:outline-(color:--studeo-color-focus-ring)',
    'disabled:text-(color:--studeo-color-text-muted)',
    'aria-busy:cursor-not-allowed',
    'motion-safe:animate-spin',
    'data-studeo-loading:text-(color:--studeo-color-text-muted)',
    'data-[studeo-checked]:bg-(color:--studeo-color-accent)',
    'z-10', 'opacity-50', 'animate-pulse', 'border-spacing-4', 'p-0', 'min-w-0', 'h-screen', 'rounded-none',
    'bg-transparent', 'text-inherit', 'fill-current', 'space-x-2', 'tracking-[1ch]',
    'bg-size-[2ch_2px]', 'bg-left-bottom', 'bg-repeat-x',
    'bg-[linear-gradient(to_right,var(--studeo-color-border-strong)_0_1ch,transparent_1ch)]',
    'w-[calc(var(--studeo-code-length,6)*2ch)]', 'w-[calc(var(--studeo-code-length,6)*2ch+--spacing(6))]',
    'w-auto', 'w-fit', 'w-min', 'w-max', 'max-w-none', 'h-px', '-m-px', 'leading-none', 'fill-none',
    'appearance-none', 'bg-clip-padding', 'peer-checked:bg-(color:--studeo-color-accent)', 'peer-checked:translate-x-5',
    'peer-indeterminate:bg-(color:--studeo-color-accent)', 'backdrop:bg-(color:--studeo-color-overlay)', 'peer-focus-visible:outline-2', 'peer-focus-visible:outline-(color:--studeo-color-focus-ring)', 'peer-disabled:opacity-50',
    'md:flex', 'max-md:hidden', 'md:bg-(color:--studeo-color-accent)', 'focus:bg-(color:--studeo-color-accent)', 'motion-reduce:flex', 'odd:flex', 'last:border-b', 'peer-hover:flex', 'group-hover:flex', 'aria-current:font-semibold', 'has-[:popover-open]:blur-md', 'group-has-[:popover-open]/menu:blur-md', 'backdrop:backdrop-blur-md',
];

const BAD = [
    'bg-violet-600', 'rounded-md', 'bg-[#fff]', 'bg-white', 'rounded-full', 'font-mono', 'text-red-500', 'border-slate-300',
    'bg-(--studeo-color-accent)', 'font-(--studeo-font-family-sans)',
    'border-(--studeo-color-border)', 'outline-(--studeo-color-focus-ring)',
    'bg-(color:--studeo-color-nope)', 'text-(color:--studeo-font-size-sm)', 'bg-(color:--studeo-space-3)',
    'dark:bg-(color:--studeo-color-accent)', 'dark:flex', '[&_p]:flex', '[&>svg]:size-4', 'md:bg-white', 'focus:bg-white',
    'rounded-(--studeo-space-3)', 'font-(weight:--studeo-font-size-sm)', 'font-(family-name:--studeo-font-weight-medium)',
    'leading-(--studeo-font-size-sm)', 'p-(--studeo-space-3)', 'accent-(--studeo-color-accent)', 'text-(--studeo-color-text)',
    'bg-red-500/50',
    'peer-checked:bg-white', 'peer-checked:bg-(--studeo-color-accent)',
];

let probe;
let gallery;

test.beforeAll(() => {
    fs.rmSync(out, { recursive: true, force: true });
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'probe.html'), `<div class="${[...GOOD, ...BAD].join(' ')}"></div>\n`);
    fs.writeFileSync(path.join(out, 'probe.css'), '@import "tailwindcss" source(none);\n@source "./probe.html";\n');

    for (const [input, output] of [['build/classes/probe.css', 'build/classes/probe.out.css'], ['gallery/gallery.css', 'build/classes/gallery.out.css']]) {
        execFileSync(path.join(root, 'node_modules/.bin/tailwindcss'), ['-i', input, '-o', output], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
    }

    probe = fs.readFileSync(path.join(out, 'probe.out.css'), 'utf8');
    gallery = fs.readFileSync(path.join(out, 'gallery.out.css'), 'utf8');
});

test('every allowed class is allowed and every other class is refused with a reason', () => {
    const refused = new Set(classProblems(probe, tokenNames).filter((problem) => !problem.startsWith('declaration')).map((problem) => problem.split(': ')[0]));

    for (const name of GOOD) {
        assert.ok(!refused.has(name), `${name} was refused`);
    }

    for (const name of BAD) {
        assert.ok(refused.has(name), `${name} was allowed`);
    }
});

test('Tailwind makes every allowed class of the probe, so the forms are the ones that Tailwind reads', () => {
    const { classes } = utilityRules(probe);

    for (const name of GOOD) {
        assert.ok(classes.includes(name), `Tailwind did not make ${name}`);
    }
});

test('the probe stylesheet is refused for exactly the classes that are not allowed', () => {
    const { classes } = utilityRules(probe);
    const problems = classProblems(probe, tokenNames);
    const refused = problems.filter((problem) => !problem.startsWith('declaration')).map((problem) => problem.split(': ')[0]).sort();

    assert.deepEqual(refused, classes.filter((name) => BAD.includes(name)).sort());

    for (const name of ['bg-violet-600', 'rounded-md', 'bg-(--studeo-color-accent)', 'bg-(color:--studeo-color-nope)', 'dark:bg-(color:--studeo-color-accent)', 'p-(--studeo-space-3)', 'bg-white']) {
        assert.ok(classes.includes(name), `Tailwind did not make ${name}, so the probe proves nothing about it`);
        assert.ok(refused.includes(name), `${name} was not refused`);
    }
});

test('a declaration that writes a literal colour is a problem, and var() and color-mix are not', () => {
    const rule = (declaration) => `@layer utilities { .shrink-0 { ${declaration} } }`;

    assert.deepEqual(classProblems(rule('box-shadow: 0 0 #fff;'), tokenNames), ['declaration "box-shadow: 0 0 #fff" writes a literal colour']);
    assert.deepEqual(classProblems(rule('box-shadow: 0 0 rgb(0 0 0 / 0.5);'), tokenNames), ['declaration "box-shadow: 0 0 rgb(0 0 0 / 0.5)" writes a literal colour']);
    assert.deepEqual(classProblems(rule('color: var(--studeo-color-text);'), tokenNames), []);
    assert.deepEqual(classProblems(rule('color: color-mix(in oklab, var(--studeo-color-text) 50%, transparent);'), tokenNames), []);
});

test('the black veil inside a Tailwind shadow is not a literal colour, and a shadow written by hand still is', () => {
    const rule = (declaration) => `@layer utilities { .shadow-md { ${declaration} } }`;

    assert.deepEqual(classProblems(rule('--tw-shadow: 0 4px 6px -1px var(--tw-shadow-color, rgb(0 0 0 / 0.1));'), tokenNames), []);
    assert.deepEqual(classProblems(rule('--tw-inset-shadow: inset 0 2px 4px var(--tw-inset-shadow-color, rgb(0 0 0 / 0.05));'), tokenNames), []);
    assert.deepEqual(classProblems(rule('box-shadow: 0 4px 6px rgb(0 0 0 / 0.1);'), tokenNames), ['declaration "box-shadow: 0 4px 6px rgb(0 0 0 / 0.1)" writes a literal colour']);
});

test('a declaration in a nested block, or in a rule inside an at-rule, is attributed to the class that it is made for', () => {
    const nested = '@layer utilities { .bg-red-500 { &:hover { @media (hover: hover) { background-color: var(--color-red-500); } } } }';
    const inMedia = '@layer utilities { @media (hover: hover) { .bg-red-500:hover { background-color: var(--color-red-500); } } }';

    assert.deepEqual(classProblems(nested, tokenNames), ['bg-red-500: background-color must read a colour token']);
    assert.deepEqual(classProblems(inMedia, tokenNames), ['bg-red-500: background-color must read a colour token']);
});

test('only the rules of the utilities layer are read', () => {
    const css = '@layer base { .bg-red-500 { background-color: var(--color-red-500); } } @layer utilities { .flex { display: flex; } }';

    assert.deepEqual(utilityRules(css).classes, ['flex']);
    assert.deepEqual(classProblems(css, tokenNames), []);
});

test('the prelude of an at-rule is not read as a selector', () => {
    const css = '@layer utilities { @media (min-width: 40.5rem) { .flex { display: flex; } } }';

    assert.deepEqual(utilityRules(css).classes, ['flex']);
});

test('the stylesheet of the gallery has no class that is not allowed', () => {
    assert.ok(utilityRules(gallery).classes.length > 0, 'the gallery stylesheet has no utility, so this test proves nothing');
    assert.deepEqual(classProblems(gallery, tokenNames), []);
});
