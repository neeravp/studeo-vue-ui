import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// The general lint: the recommended rules for JavaScript, TypeScript and Vue. The structural rules are in eslint.check.config.js.
export default [
    { ignores: ['dist/**', 'build/**', 'node_modules/**', 'vendor/**', 'dev/**'] },
    { linterOptions: { noInlineConfig: true } },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    ...pluginVue.configs['flat/recommended'],
    { files: ['**/*.vue'], languageOptions: { parserOptions: { parser: tseslint.parser } }, rules: { 'vue/html-indent': ['error', 4] } },
    { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
    // Playwright reads the first parameter of a fixture as a pattern that names what the fixture needs, so a fixture that needs nothing writes an empty one.
    { files: ['tests/browser/support/fixtures.mjs'], rules: { 'no-empty-pattern': ['error', { allowObjectPatternsAsParameters: true }] } },
    // The tests define several small stand-in components in one file, which is what these two rules forbid in a real one.
    { files: ['tests/**'], rules: { 'vue/one-component-per-file': 'off', 'vue/require-default-prop': 'off' } },
];
