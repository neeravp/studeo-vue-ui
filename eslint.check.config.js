import tseslint from 'typescript-eslint';
import vueParser from 'vue-eslint-parser';
import studeo from './eslint-rules/index.mjs';

// The structural rules, for the code of the package. The tests are outside the scope of every rule but the names.
const code = ['components/**/*.{ts,vue}', 'gallery/**/*.{ts,vue}', 'bin/**/*.mjs', 'index.ts'];

export default [
    { ignores: ['dist/**', 'build/**', 'node_modules/**', 'vendor/**', 'dev/**'] },
    { linterOptions: { noInlineConfig: true } },
    { files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } },
    { files: ['**/*.vue'], languageOptions: { parser: vueParser, parserOptions: { parser: tseslint.parser, sourceType: 'module' } } },
    { files: ['**/*.{ts,vue,mjs,js}'], plugins: { studeo }, rules: { 'studeo/method-naming': 'error' } },
    {
        files: code,
        plugins: { studeo },
        rules: {
            'studeo/method-complexity': ['error', { max: 2 }],
            'studeo/file-length-target': ['warn', { target: 230, hard: 300 }],
            'studeo/file-length-hard': ['error', { target: 230, hard: 300 }],
            'studeo/step-count': ['error', { max: 8 }],
            'studeo/nesting-depth': ['error', { max: 1 }],
            'studeo/condition-extraction': 'error',
        },
    },
];
