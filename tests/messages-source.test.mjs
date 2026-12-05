// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { generate } from '../bin/message-source.mjs';

const root = path.resolve(import.meta.dirname, '..');
const HEADER = '// Generated from the messages of the specification by bin/build-messages.mjs: do not edit.\n';
const message = (key, text, extra = {}) => ({ key, text, description: 'A test.', ...extra });

test('the source of the words has the header, one entry for each message in the order of the specification, and ends the object', () => {
    const source = generate([message('b.second', 'Second'), message('a.zeta', 'Zeta'), message('a.alpha', 'Alpha')]);

    expect(source.startsWith(HEADER)).toBe(true);
    expect(source).toContain("export const messageWords = {\n    'b.second': 'Second',\n    'a.zeta': 'Zeta',\n    'a.alpha': 'Alpha',\n} as const;\n");
    expect(source.endsWith('} as const;\n')).toBe(true);
});

test('a text that depends on a count is two entries: the form for one under the key with -one, before the key', () => {
    const source = generate([message('t.summary', ':total results', { plural: { by: 'total', one: ':total result' } })]);

    expect(source).toContain("    't.summary-one': ':total result',\n    't.summary': ':total results',\n");
});

test('a quote and a backslash in a text are written so that the source gives the text back', () => {
    const source = generate([message('t.quote', "It's a \\ test")]);

    expect(source).toContain("    't.quote': 'It\\'s a \\\\ test',\n");
});

test('the recorded words are what the script makes from the specification', () => {
    const fresh = 'build/messages-check';

    fs.rmSync(path.join(root, fresh), { recursive: true, force: true });
    execFileSync('node', ['bin/build-messages.mjs', fresh], { cwd: root, stdio: 'pipe' });

    expect(fs.readFileSync(path.join(root, 'components/messageWords.ts'), 'utf8')).toBe(fs.readFileSync(path.join(root, fresh, 'components/messageWords.ts'), 'utf8'));
});

test('every message of the specification is a word of the package, and the package has no other word', () => {
    const { messages } = JSON.parse(fs.readFileSync(path.join(root, 'vendor/studeo/ui-spec/components.json'), 'utf8'));
    const keys = messages.flatMap((entry) => (entry.plural === undefined ? [entry.key] : [`${entry.key}-one`, entry.key]));
    const recorded = [...fs.readFileSync(path.join(root, 'components/messageWords.ts'), 'utf8').matchAll(/^ {4}'([a-z0-9.-]+)':/gm)].map((match) => match[1]);

    expect(recorded.sort()).toEqual(keys.sort());
});
