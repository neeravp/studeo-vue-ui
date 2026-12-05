import type { MessageKey } from './messages';
import { isAccepted, sizeText } from './fileRules';

/** What a file input allows: whether it takes several files, the kinds, the most bytes of a file and the most files (0 is no limit). */
export interface Rules {
    multiple: boolean;
    accept: string;
    maxSize: number;
    maxFiles: number;
}

/** The words of a refusal, made from the name of a file and the limit that it broke. */
export interface Words {
    wrongType(name: string): string;
    tooLarge(name: string, size: string): string;
    tooMany(max: number): string;
}

export interface Refusal {
    file: File;
    text: string;
}

export interface Choice {
    held: File[];
    refused: Refusal[];
    changed: boolean;
}

function isSameFile(first: File, second: File): boolean {
    return first.name === second.name && first.size === second.size && first.lastModified === second.lastModified;
}

function isTooLarge(file: File, rules: Rules): boolean {
    return rules.maxSize > 0 && file.size > rules.maxSize;
}

function isFull(taken: File[], rules: Rules): boolean {
    return rules.multiple && rules.maxFiles > 0 && taken.length >= rules.maxFiles;
}

/** The reason why a file is refused, or null when it passes. */
function reasonFor(file: File, taken: File[], rules: Rules, words: Words): string | null {
    if (!isAccepted(file, rules.accept)) {
        return words.wrongType(file.name);
    }

    if (isTooLarge(file, rules)) {
        return words.tooLarge(file.name, sizeText(rules.maxSize));
    }

    return isFull(taken, rules) ? words.tooMany(rules.maxFiles) : null;
}

function sortOut(file: File, taken: File[], refused: Refusal[], rules: Rules, words: Words): void {
    if (taken.some((held) => isSameFile(held, file))) {
        return;
    }

    const reason = reasonFor(file, taken, rules, words);

    if (reason === null) {
        taken.push(file);
    } else {
        refused.push({ file, text: reason });
    }
}

/** A control for one file keeps the old file when the new one is refused. */
function keptFiles(taken: File[], before: File[], rules: Rules): File[] {
    return rules.multiple || taken.length > 0 ? taken : before;
}

function differs(held: File[], before: File[]): boolean {
    return held.length !== before.length || held.some((file, index) => file !== before[index]);
}

/**
 * Checks the files that the user chose or dropped, each before anything is sent: those that pass are held, with the files held before when the
 * control takes several, and the others are refused with their reason.
 */
export function chooseFiles(incoming: File[], before: File[], rules: Rules, words: Words): Choice {
    const taken = rules.multiple ? [...before] : [];
    const refused: Refusal[] = [];

    for (const file of rules.multiple ? incoming : incoming.slice(0, 1)) {
        sortOut(file, taken, refused, rules, words);
    }

    const held = keptFiles(taken, before, rules);

    return { held, refused, changed: differs(held, before) };
}

/** The words of a refusal, from the function that gives the text of a message. */
export function fileWords(message: (key: MessageKey) => string): Words {
    return {
        wrongType: (name) => message('file-input.wrong-type').replace(':name', name),
        tooLarge: (name, size) => message('file-input.too-large').replace(':name', name).replace(':size', size),
        tooMany: (max) => message(max === 1 ? 'file-input.too-many-one' : 'file-input.too-many').replace(':max', String(max)),
    };
}

/** The words that the file input says after an action, written into the page as attributes of its root, with the names of the values left in them for the page to fill. */
export function refusalWords(message: (key: MessageKey) => string): Record<string, string> {
    return {
        'data-text-too-large': message('file-input.too-large'),
        'data-text-wrong-type': message('file-input.wrong-type'),
        'data-text-too-many': message('file-input.too-many'),
        'data-text-too-many-one': message('file-input.too-many-one'),
        'data-text-remove': message('file-input.remove'),
    };
}
