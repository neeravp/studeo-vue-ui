import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// This file and its test hold the forbidden terms, so they are the two files that are not read. The terms are written
// in pieces so that this file does not name what it forbids.
export const EXEMPT = ['tests/support/hygiene.mjs', 'tests/hygiene.test.mjs'];

// Folders that a build or an install makes: the only folders a scan skips.
const GENERATED = ['node_modules', 'vendor', 'build', '.git', '.vitest'];

const PATHS = ['/' + 'Users/', '/' + 'home/', '/private/' + 'tmp', '.' + 'ai/', 'dev/' + 'agent', '.gate' + 'rc'];
const PRIVATE_FILES = ['AGENTS' + '.md', 'CHARTER' + '.md', 'decisions' + '.md', 'KNOWN-ISSUES' + '.md', 'raw' + 'run', 'log' + 'show', 'report' + 'check'];
const PRIVATE_PACKAGES = ['blade' + '-ui', 'studeo/' + 'check', 'studeo/' + 'gate', 'studeo/' + 'docs', 'studeo/' + 'ship', 'studeo/' + 'identity', 'studeo/' + 'modular'];
const TOOL_WORDS = ['Ch' + 'eck', 'Ga' + 'te', 'Do' + 'cs', 'Sh' + 'ip', 'Mod' + 'ular'];
const AGENT_WORDS = ['agents?', 'claude', 'gemini', 'copilot', 'chatgpt', 'openai', 'anthropic', 'antigravity'];

/** The forbidden terms found in the content of a file: paths, private files, private packages and tool names. */
export function violationsIn(content) {
    const found = [...PATHS, ...PRIVATE_FILES, ...PRIVATE_PACKAGES].filter((term) => content.includes(term));
    const words = TOOL_WORDS.filter((word) => new RegExp(`\\b${word}\\b`).test(content));

    return [...found, ...words];
}

/** The forbidden terms found in a commit message: the above, and any word that names an agent, a co-author or a generator. */
export function messageViolationsIn(message) {
    const agents = AGENT_WORDS.filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(message));
    const markers = [/co-authored-by/i, /generated (with|by)/i, /\bAI\b/].filter((pattern) => pattern.test(message));

    return [...violationsIn(message), ...agents, ...markers.map(String)];
}

function scan(folder, base = folder) {
    return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const file = path.join(folder, entry.name);

        if (entry.isDirectory()) {
            return GENERATED.includes(entry.name) ? [] : scan(file, base);
        }

        return [path.relative(base, file)];
    });
}

function trackedFiles(root) {
    if (!fs.existsSync(path.join(root, '.git'))) {
        return scan(root);
    }

    return execFileSync('git', ['ls-files', '-z'], { cwd: root }).toString().split('\0').filter((name) => name !== '');
}

/** The files to read: the tracked files, or a scan of the folder where there is no git. An empty list is an error, never a pass. */
export function filesOf(root) {
    const files = trackedFiles(root);

    if (files.length === 0) {
        throw new Error(`No files found in ${root}.`);
    }

    return files;
}

/** The messages of every commit, or null where there is no git. */
export function commitMessages(root) {
    if (!fs.existsSync(path.join(root, '.git'))) {
        return null;
    }

    return execFileSync('git', ['log', '--format=%B%x00'], { cwd: root }).toString().split('\0').map((text) => text.trim()).filter((text) => text !== '');
}
