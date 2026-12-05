import { type Refusal, type Rules, type Words } from './fileChoice';
/** The files that a file input holds, the files that it refused, and whether files are being dragged over it. */
export interface Holding {
    held: File[];
    refused: Refusal[];
    dragging: boolean;
    depth: number;
}
export declare function holdingState(): Holding;
export declare function isOwnChange(control: HTMLInputElement): boolean;
/** The native change of the input, and not one that the component sends itself. */
export declare function isNativeChange(event: Event, control: HTMLInputElement | null): control is HTMLInputElement;
export declare function setInputFiles(control: HTMLInputElement, files: File[]): void;
/** Tells the host that listens on the input what it holds now. */
export declare function announceChange(control: HTMLInputElement): void;
/** Takes what the user chose: the input holds the files that pass, the others are listed with their reason. Says whether the held files changed. */
export declare function takeFiles(holding: Holding, control: HTMLInputElement, incoming: File[], rules: Rules, words: Words): boolean;
/** Takes a file that was held out of the list and the input, and tells the host. */
export declare function removeHeld(holding: Holding, control: HTMLInputElement, index: number): void;
export declare function removeRefused(holding: Holding, index: number): void;
/** Empties the input and the lists, with no event: the one who asks knows. */
export declare function clearHolding(holding: Holding, control: HTMLInputElement | null): void;
export declare function dragIn(holding: Holding): void;
export declare function dragOut(holding: Holding): void;
export declare function dropEnd(holding: Holding): void;
/** Whether a sending has begun and not yet ended. */
export declare function isLoading(progress: number | undefined): boolean;
/** A file input is unwelcome to the eye while its host or one of its refusals says so. */
export declare function isUnwelcome(refusedByHost: boolean, holding: Holding): boolean;
export interface Row {
    key: string;
    file: File;
    index: number;
    held: boolean;
    text: string;
}
/** The files held, then the files refused with their reasons, as the rows of the list. */
export declare function listRows(holding: Holding): Row[];
/** The files that a model holds, whether it is none, one file or a list. */
export declare function modelFiles(value: File | File[] | null | undefined): File[];
/** The model that a host gets: the list for a control of several files, else the file or null. */
export declare function modelOf(files: File[], multiple: boolean): File | File[] | null;
export declare function isHeld(holding: Holding, files: File[]): boolean;
/** Whether a drag over a control is one that it takes: files, and the control is not disabled. */
export declare function isWelcome(event: DragEvent, disabled: boolean): boolean;
/** The files of a drop, none when the control is disabled. */
export declare function droppedFiles(event: DragEvent, disabled: boolean): File[];
export declare function copyEffect(event: DragEvent): void;
