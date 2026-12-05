// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { commitMessages, EXEMPT, filesOf, messageViolationsIn, violationsIn } from './support/hygiene.mjs';

const root = path.resolve(import.meta.dirname, '..');
const probe = path.join(root, 'build/hygiene-probe');
const path_ = '/' + 'Users/someone/work';
const tool = 'Ch' + 'eck';

test('no committed file names a local path, a private file, a private package or a tool', () => {
    const files = filesOf(root).filter((file) => !EXEMPT.includes(file) && fs.existsSync(path.join(root, file)));
    const found = files.flatMap((file) => violationsIn(fs.readFileSync(path.join(root, file), 'utf8')).map((term) => `${file}: ${term}`));

    expect(files).toContain('package.json');
    expect(found).toEqual([]);
});

test('no commit message names a tool, a private file, an agent, a co-author or a generator', () => {
    const messages = commitMessages(root);

    if (messages === null) {
        return;
    }

    expect(messages.length).toBeGreaterThan(0);
    expect(messages.flatMap(messageViolationsIn)).toEqual([]);
});

test('a forbidden term is found in each of its forms, and ordinary code is not flagged', () => {
    expect(violationsIn(`see ${path_}`)).toEqual(['/' + 'Users/']);
    expect(violationsIn('read AGENTS' + '.md first')).toEqual(['AGENTS' + '.md']);
    expect(violationsIn('run raw' + 'run')).toEqual(['raw' + 'run']);
    expect(violationsIn('the package blade' + '-ui')).toEqual(['blade' + '-ui']);
    expect(violationsIn(`the rules of ${tool}`)).toEqual([tool]);
    expect(violationsIn('const checkbox = check(Checkbox); // gate, docs, ship')).toEqual([]);
    expect(violationsIn('"studeo/ui-spec": "@dev"')).toEqual([]);
});

test('a commit message is refused for an agent, a co-author, a generator and everything a file is refused for', () => {
    expect(messageViolationsIn('Add the button')).toEqual([]);
    expect(messageViolationsIn('Written by the agent')).toEqual(['agents?']);
    expect(messageViolationsIn('Co-authored-by: someone')).toHaveLength(1);
    expect(messageViolationsIn('Generated with a tool')).toHaveLength(1);
    expect(messageViolationsIn('An AI change')).toHaveLength(1);
    expect(messageViolationsIn(`Fix ${tool}`)).toEqual([tool]);
});

test('the files come from git, or from a scan that skips only the folders that a build or an install makes', () => {
    fs.rmSync(probe, { recursive: true, force: true });
    fs.mkdirSync(path.join(probe, 'node_modules'), { recursive: true });
    fs.mkdirSync(path.join(probe, 'docs'), { recursive: true });
    fs.writeFileSync(path.join(probe, 'node_modules/a.txt'), '');
    fs.writeFileSync(path.join(probe, 'docs/b.txt'), '');
    fs.writeFileSync(path.join(probe, 'c.txt'), '');

    expect(filesOf(probe).sort()).toEqual(['c.txt', path.join('docs', 'b.txt')]);
    expect(filesOf(root)).toContain('package.json');
});

test('a folder without files is an error and never a pass', () => {
    fs.rmSync(probe, { recursive: true, force: true });
    fs.mkdirSync(path.join(probe, 'node_modules'), { recursive: true });

    expect(() => filesOf(probe)).toThrow(/No files found/);
});
