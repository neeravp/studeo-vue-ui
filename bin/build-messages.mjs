import fs from 'node:fs';
import path from 'node:path';
import { generate } from './message-source.mjs';

// Records the English words of the components from the messages of the specification.
// The first argument is the folder to write into (default: the repository).
const root = path.resolve(import.meta.dirname, '..');
const target = path.resolve(root, process.argv[2] ?? '.');
const { messages } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/components.json'), 'utf8'));

fs.mkdirSync(path.join(target, 'components'), { recursive: true });
fs.writeFileSync(path.join(target, 'components/messageWords.ts'), generate(messages));
