import fs from 'node:fs';
import path from 'node:path';
import { generate } from './icon-source.mjs';

// Records the icons of the specification from the Heroicons package: the data of the component and the licence of the set.
// The first argument is the folder to write into (default: the repository).
const root = path.resolve(import.meta.dirname, '..');
const target = path.resolve(root, process.argv[2] ?? '.');
const { icons, license } = generate(path.join(root, 'node_modules/heroicons'));

fs.mkdirSync(path.join(target, 'components'), { recursive: true });
fs.mkdirSync(path.join(target, 'resources/icons'), { recursive: true });
fs.writeFileSync(path.join(target, 'components/icons.ts'), icons);
fs.writeFileSync(path.join(target, 'resources/icons/LICENSE'), license);
