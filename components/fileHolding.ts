import { reactive } from 'vue';
import { chooseFiles, type Refusal, type Rules, type Words } from './fileChoice';

/** The files that a file input holds, the files that it refused, and whether files are being dragged over it. */
export interface Holding {
    held: File[];
    refused: Refusal[];
    dragging: boolean;
    depth: number;
}

/** The controls that are sending their own `change` event: the capture listener of the input lets that one through. */
const sending = new WeakSet<HTMLInputElement>();

export function holdingState(): Holding {
    return reactive({ held: [], refused: [], dragging: false, depth: 0 });
}

export function isOwnChange(control: HTMLInputElement): boolean {
    return sending.has(control);
}

/** The native change of the input, and not one that the component sends itself. */
export function isNativeChange(event: Event, control: HTMLInputElement | null): control is HTMLInputElement {
    return control !== null && event.target === control && !sending.has(control);
}

export function setInputFiles(control: HTMLInputElement, files: File[]): void {
    const transfer = new DataTransfer();

    for (const file of files) {
        transfer.items.add(file);
    }

    control.files = transfer.files;
}

/** Tells the host that listens on the input what it holds now. */
export function announceChange(control: HTMLInputElement): void {
    sending.add(control);

    try {
        control.dispatchEvent(new Event('change', { bubbles: true }));
    } finally {
        sending.delete(control);
    }
}

/** Takes what the user chose: the input holds the files that pass, the others are listed with their reason. Says whether the held files changed. */
export function takeFiles(holding: Holding, control: HTMLInputElement, incoming: File[], rules: Rules, words: Words): boolean {
    const choice = chooseFiles(incoming, holding.held, rules, words);

    holding.held = choice.held;
    holding.refused = choice.refused;
    setInputFiles(control, choice.held);

    if (choice.changed) {
        announceChange(control);
    }

    return choice.changed;
}

/** Takes a file that was held out of the list and the input, and tells the host. */
export function removeHeld(holding: Holding, control: HTMLInputElement, index: number): void {
    holding.held = holding.held.filter((_file, at) => at !== index);
    setInputFiles(control, holding.held);
    announceChange(control);
}

export function removeRefused(holding: Holding, index: number): void {
    holding.refused = holding.refused.filter((_refusal, at) => at !== index);
}

/** Empties the input and the lists, with no event: the one who asks knows. */
export function clearHolding(holding: Holding, control: HTMLInputElement | null): void {
    holding.held = [];
    holding.refused = [];

    if (control !== null) {
        setInputFiles(control, []);
    }
}

function carriesFiles(event: DragEvent): boolean {
    return [...(event.dataTransfer?.types ?? [])].includes('Files');
}

export function dragIn(holding: Holding): void {
    holding.depth++;
    holding.dragging = true;
}

export function dragOut(holding: Holding): void {
    holding.depth = Math.max(0, holding.depth - 1);
    holding.dragging = holding.depth > 0;
}

export function dropEnd(holding: Holding): void {
    holding.depth = 0;
    holding.dragging = false;
}

/** Whether a sending has begun and not yet ended. */
export function isLoading(progress: number | undefined): boolean {
    return progress !== undefined && progress < 100;
}

/** A file input is unwelcome to the eye while its host or one of its refusals says so. */
export function isUnwelcome(refusedByHost: boolean, holding: Holding): boolean {
    return refusedByHost || holding.refused.length > 0;
}

export interface Row {
    key: string;
    file: File;
    index: number;
    held: boolean;
    text: string;
}

/** The files held, then the files refused with their reasons, as the rows of the list. */
export function listRows(holding: Holding): Row[] {
    const held = holding.held.map((file, index) => ({ key: `held-${index}`, file, index, held: true, text: '' }));
    const refused = holding.refused.map((refusal, index) => ({ key: `refused-${index}`, file: refusal.file, index, held: false, text: refusal.text }));

    return [...held, ...refused];
}

/** The files that a model holds, whether it is none, one file or a list. */
export function modelFiles(value: File | File[] | null | undefined): File[] {
    return value === null || value === undefined ? [] : [value].flat();
}

/** The model that a host gets: the list for a control of several files, else the file or null. */
export function modelOf(files: File[], multiple: boolean): File | File[] | null {
    return multiple ? files : (files[0] ?? null);
}

export function isHeld(holding: Holding, files: File[]): boolean {
    return files.length === holding.held.length && files.every((file, index) => file === holding.held[index]);
}

/** Whether a drag over a control is one that it takes: files, and the control is not disabled. */
export function isWelcome(event: DragEvent, disabled: boolean): boolean {
    return !disabled && carriesFiles(event);
}

/** The files of a drop, none when the control is disabled. */
export function droppedFiles(event: DragEvent, disabled: boolean): File[] {
    return disabled ? [] : [...(event.dataTransfer?.files ?? [])];
}

export function copyEffect(event: DragEvent): void {
    if (event.dataTransfer !== null) {
        event.dataTransfer.dropEffect = 'copy';
    }
}
