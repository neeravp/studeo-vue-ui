import fs from 'node:fs';
import path from 'node:path';
import { generate } from './token-css.mjs';

// Writes the stylesheet from the tokens of the specification. The output folder is the first argument
// (default: the recorded file `resources/css/studeo.css`).
const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'vendor/studeo/ui-spec/tokens.json');

if (!fs.existsSync(source)) {
    console.error('The specification is not installed: run `composer install` first.');
    process.exit(1);
}

const target = path.resolve(root, process.argv[2] ?? 'resources/css/studeo.css');
const { tokens, knobs, scope } = JSON.parse(fs.readFileSync(source, 'utf8'));

fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, generate(tokens, knobs, scope.attribute));
