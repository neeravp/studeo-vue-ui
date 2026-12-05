// @vitest-environment node
import path from 'node:path';
import { ESLint } from 'eslint';
import { expect, test } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');
const checker = () => new ESLint({ cwd: root, overrideConfigFile: path.join(root, 'eslint.check.config.js') });
const linter = () => new ESLint({ cwd: root, overrideConfigFile: path.join(root, 'eslint.config.js') });
const rulesFor = async (eslint, file) => (await eslint.calculateConfigForFile(path.join(root, file))).rules;

async function findings(eslint) {
    const results = await eslint.lintFiles(['.']);

    expect(results.length).toBeGreaterThan(0);

    return results.flatMap((result) => result.messages.map((message) => `${path.relative(root, result.filePath)}:${message.line} [${message.ruleId}] ${message.message}`));
}

test('the code of the package has no structural finding, not even a warning', async () => {
    expect(await findings(checker())).toEqual([]);
}, 120000);

test('the code of the package has no lint finding, not even a warning', async () => {
    expect(await findings(linter())).toEqual([]);
}, 120000);

test('every structural rule is on for the code of the package, at its configured limit', async () => {
    for (const file of ['bin/build.mjs', 'gallery/fixture.ts', 'components/StudeoProbe.vue', 'index.ts']) {
        const rules = await rulesFor(checker(), file);

        expect(rules['studeo/method-complexity'], file).toEqual([2, { max: 2 }]);
        expect(rules['studeo/file-length-target'], file).toEqual([1, { target: 230, hard: 300 }]);
        expect(rules['studeo/file-length-hard'], file).toEqual([2, { target: 230, hard: 300 }]);
        expect(rules['studeo/step-count'], file).toEqual([2, { max: 8 }]);
        expect(rules['studeo/nesting-depth'], file).toEqual([2, { max: 1 }]);
        expect(rules['studeo/condition-extraction'], file).toEqual([2]);
        expect(rules['studeo/method-naming'], file).toEqual([2]);
    }
});

test('the tests only have to keep their functions well named', async () => {
    const rules = await rulesFor(checker(), 'tests/gallery.test.ts');

    expect(rules['studeo/method-naming']).toEqual([2]);
    expect(rules['studeo/step-count']).toBeUndefined();
    expect(rules['studeo/nesting-depth']).toBeUndefined();
});

test('the lint applies the recommended rules of JavaScript, TypeScript and Vue', async () => {
    const rules = await rulesFor(linter(), 'components/StudeoProbe.vue');

    expect(rules['no-undef']).toBeDefined();
    expect(rules['@typescript-eslint/no-unused-vars']).toBeDefined();
    expect(rules['vue/no-unused-vars']).toBeDefined();
});

test('an inline comment cannot switch a rule off', async () => {
    for (const eslint of [checker(), linter()]) {
        const [result] = await eslint.lintText('// eslint-disable-next-line no-undef\nundefinedName();\n', { filePath: path.join(root, 'bin/probe.mjs') });
        const messages = result.messages.map((message) => message.ruleId ?? message.message);

        expect(messages.length, JSON.stringify(messages)).toBeGreaterThan(0);
        expect(result.messages.some((message) => /noInlineConfig/.test(message.message))).toBe(true);
    }
});
