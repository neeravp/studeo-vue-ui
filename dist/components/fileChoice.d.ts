import type { MessageKey } from './messages';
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
/**
 * Checks the files that the user chose or dropped, each before anything is sent: those that pass are held, with the files held before when the
 * control takes several, and the others are refused with their reason.
 */
export declare function chooseFiles(incoming: File[], before: File[], rules: Rules, words: Words): Choice;
/** The words of a refusal, from the function that gives the text of a message. */
export declare function fileWords(message: (key: MessageKey) => string): Words;
/** The words that the file input says after an action, written into the page as attributes of its root, with the names of the values left in them for the page to fill. */
export declare function refusalWords(message: (key: MessageKey) => string): Record<string, string>;
