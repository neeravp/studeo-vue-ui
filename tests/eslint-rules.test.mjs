// @vitest-environment node
import { RuleTester } from 'eslint';
import { describe, expect, it, test } from 'vitest';
import { conditionExtraction } from '../eslint-rules/condition-extraction.mjs';
import { fileLengthHard, fileLengthTarget, lineCount } from '../eslint-rules/file-length.mjs';
import { methodComplexity } from '../eslint-rules/method-complexity.mjs';
import { methodNaming } from '../eslint-rules/method-naming.mjs';
import { nestingDepth } from '../eslint-rules/nesting-depth.mjs';
import { stepCount } from '../eslint-rules/step-count.mjs';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({ languageOptions: { ecmaVersion: 'latest', sourceType: 'module' } });
const lines = (count) => `${Array.from({ length: count }, (_, index) => `const a${index} = 1;`).join('\n')}\n`;
const statements = (count) => Array.from({ length: count }, (_, index) => `a(${index});`).join(' ');

tester.run('method-complexity', methodComplexity, {
    valid: [
        'function f(a) { if (a) { return 1; } if (a > 1) { return 2; } return 3; }',
        'function f(a) { return a ? 1 : 2; }',
        'if (a) { b(); } if (c) { d(); } if (e) { g(); }',
        'function f(a) { switch (a) { case 1: return 1; default: return 2; } }',
    ],
    invalid: [
        { code: 'function f(a) { if (a) { x(); } if (a > 1) { y(); } if (a > 2) { z(); } }', errors: [{ messageId: 'tooMany' }] },
        { code: 'function f(a) { if (a) { x(); } else if (a > 1) { y(); } else if (a > 2) { z(); } }', errors: [{ messageId: 'tooMany' }] },
        { code: 'function f(a) { if (a) { x(); } [1].map(() => { if (a > 1) { y(); } if (a > 2) { z(); } }); }', errors: [{ messageId: 'tooMany' }] },
        { code: 'class A { m(a) { if (a) { x(); } if (a > 1) { y(); } if (a > 2) { z(); } } }', errors: [{ messageId: 'tooMany' }] },
        { code: 'const f = (a) => { if (a) { x(); } if (a > 1) { y(); } if (a > 2) { z(); } };', errors: [{ messageId: 'tooMany' }] },
    ],
});

tester.run('method-complexity with a lower maximum', methodComplexity, {
    valid: [{ code: 'function f(a) { if (a) { x(); } }', options: [{ max: 1 }] }],
    invalid: [{ code: 'function f(a) { if (a) { x(); } if (a > 1) { y(); } }', options: [{ max: 1 }], errors: [{ messageId: 'tooMany' }] }],
});

tester.run('method-naming', methodNaming, {
    valid: ['function holdSeats() {}', 'const ensureSlugIsUnique = () => {};', 'class A { hasRole() {} }', 'const x = { build() {} };'],
    invalid: [
        { code: 'function process() {}', errors: [{ messageId: 'banned' }] },
        { code: 'class A { handleData() {} }', errors: [{ messageId: 'banned' }] },
        { code: 'const doStuff = () => {};', errors: [{ messageId: 'banned' }] },
        { code: 'const o = { doWork() {} };', errors: [{ messageId: 'banned' }] },
        { code: 'const o = { processData: function () {} };', errors: [{ messageId: 'banned' }] },
        { code: 'function holdSeats() {}', options: [{ banned: ['holdSeats'] }], errors: [{ messageId: 'banned' }] },
    ],
});

tester.run('step-count', stepCount, {
    valid: [
        `function f() { ${statements(8)} }`,
        `function f() { ${statements(8)};; }`,
        'const f = () => a(1) + a(2) + a(3) + a(4) + a(5) + a(6) + a(7) + a(8) + a(9);',
        `${statements(12)}`,
        `function f() { if (a) { ${statements(12)} } }`,
        `function f() { ${statements(8)} } function g() { ${statements(8)} }`,
        `function f() { ${statements(7)} const g = () => { ${statements(8)} }; }`,
    ],
    invalid: [
        { code: `function f() { ${statements(9)} }`, errors: [{ messageId: 'tooMany' }] },
        { code: `const f = () => { ${statements(9)} };`, errors: [{ messageId: 'tooMany' }] },
        { code: `function f() { run(function () { ${statements(9)} }); }`, errors: [{ messageId: 'tooMany' }] },
        { code: `class A { m() { ${statements(9)} } }`, errors: [{ messageId: 'tooMany' }] },
        { code: `function f() { ${statements(3)} } function g() { ${statements(9)} }`, options: [{ max: 3 }], errors: [{ messageId: 'tooMany' }] },
    ],
});

tester.run('nesting-depth', nestingDepth, {
    valid: [
        'function f(a) { if (a) { x(); } else { y(); } }',
        'function f(a) { if (a) { x(); } else if (a > 1) { y(); } else if (a > 2) { z(); } else { w(); } }',
        'function f(a) { for (const b of a) { x(b); } }',
        'function f(a) { try { x(); } catch (error) { y(error); } finally { z(); } }',
        'function f(a) { switch (a) { case 1: x(); break; default: y(); } }',
        'function f(a) { run(() => { for (const b of a) { x(b); } }); for (const c of a) { y(c); } }',
        'function f(a) { return a.map((b) => { if (b) { return 1; } return 2; }); }',
        'function f(a) { { x(); } }',
        'for (const b of a) { for (const c of b) { x(c); } }',
    ],
    invalid: [
        { code: 'function f(a) { if (a) { if (a > 1) { x(); } } }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { for (const b of a) { if (b) { x(); } } }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { if (a) { x(); } else if (a > 1) { for (const b of a) { if (b) { y(); } } } }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { while (a) { try { x(); } catch (error) { y(error); } } }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { try { x(); } finally { if (a) { y(); } } }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { switch (a) { case 1: if (a) { x(); } } }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { do { if (a) { x(); } } while (a); }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { for (const k in a) { for (let i = 0; i < 2; i++) { x(i); } } }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'const f = (a) => { if (a) { for (const b of a) { x(b); } } };', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { if (a) { for (const b of a) { x(b); } } }', options: [{ max: 1 }], errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { if (a) { { if (a > 1) { x(); } } } }', errors: [{ messageId: 'tooDeep' }] },
        { code: 'function f(a) { if (a) { x(); } }', options: [{ max: 0 }], errors: [{ messageId: 'tooDeep' }] },
    ],
});

tester.run('condition-extraction', conditionExtraction, {
    valid: [
        'function isReady(a, b) { return a && b; }',
        'class A { hasRole(a) { return a.x || a.y; } }',
        'function f(a) { if (a) { return 1; } return a ?? 2; }',
        'function isReady(a) { return a.some((b) => b.x && b.y); }',
        'const o = { isActive(a) { return a.on && a.valid; } };',
    ],
    invalid: [
        { code: 'function f(a, b) { if (a && b) { x(); } }', errors: [{ messageId: 'extract' }] },
        { code: 'function f(a, b) { const c = a || b; return c; }', errors: [{ messageId: 'extract' }] },
        { code: 'const isReady = (a, b) => a && b;', errors: [{ messageId: 'extract' }] },
        { code: 'const isReady = (a, b) => { return a && b; };', errors: [{ messageId: 'extract' }] },
        { code: 'const isReady = function (a, b) { return a && b; };', errors: [{ messageId: 'extract' }] },
        { code: 'const c = a && b;', errors: [{ messageId: 'extract' }] },
        { code: 'function f(a, b) { x(); return a && b; }', errors: [{ messageId: 'extract' }] },
        { code: 'function f(a, b) { x(a && b); }', errors: [{ messageId: 'extract' }] },
        { code: 'function f(a, b) { return a && b; x(); }', errors: [{ messageId: 'extract' }] },
        { code: 'function f(a, b, c) { if (a && b || c) { x(); } }', errors: [{ messageId: 'extract' }, { messageId: 'extract' }] },
    ],
});

tester.run('file-length-target', fileLengthTarget, {
    valid: [{ code: lines(230) }, { code: lines(301) }, { code: '' }, { code: lines(5), options: [{ target: 5 }] }],
    invalid: [
        { code: lines(231), errors: [{ messageId: 'overTarget' }] },
        { code: lines(300), errors: [{ messageId: 'overTarget' }] },
        { code: lines(6), options: [{ target: 5, hard: 10 }], errors: [{ messageId: 'overTarget' }] },
    ],
});

tester.run('file-length-hard', fileLengthHard, {
    valid: [{ code: lines(300) }, { code: lines(231) }, { code: '' }],
    invalid: [
        { code: lines(301), errors: [{ messageId: 'overHard' }] },
        { code: lines(11), options: [{ target: 5, hard: 10 }], errors: [{ messageId: 'overHard' }] },
    ],
});

test('a file is as long as its newlines, plus one when it does not end with one', () => {
    expect(lineCount('')).toBe(0);
    expect(lineCount('a')).toBe(1);
    expect(lineCount('a\n')).toBe(1);
    expect(lineCount('a\nb')).toBe(2);
    expect(lineCount('a\nb\n')).toBe(2);
});
