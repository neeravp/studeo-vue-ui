import type { Size } from './cropGeometry';
import { type Crop } from './cropper';
import type { MessageKey } from './messages';
/** What the component lets the flow read at the time of the call: the props, which may change. */
export interface Settings {
    output: Size;
    maxZoom: number;
    kind: 'jpeg' | 'png';
    quality: number;
    disabled: boolean;
}
/** The elements of the component that the flow works on. */
export interface Parts {
    stage(): HTMLElement | null;
    result(): HTMLInputElement;
    chooser(): {
        clear(): void;
    } | null;
    zone(): HTMLElement | null;
}
export interface Flow {
    crop: Crop;
    settings(): Settings;
    parts: Parts;
    message(key: MessageKey): string;
    emitFile(file: File | null): void;
}
/** Goes back to choosing a picture: the stage goes, and the file that was made is taken away. */
export declare function showChooser(flow: Flow): void;
/** Sizes the stage to the width that the page gives it. */
export declare function layoutStage(flow: Flow): void;
/** Shows the stage at once, so that the user sees the choice taken, and decodes the picture while it is empty. */
export declare function loadPicture(flow: Flow, file: File): void;
/** Keeps the part inside the frame: waits for the picture, if it is still being read, and puts the file in the input. */
export declare function cropPicture(flow: Flow): void;
/** The button that chooses another picture: the chooser comes back empty and takes the focus. */
export declare function chooseAnother(flow: Flow): void;
/** The chooser held a file, or none: the stage shows the picture, or the chooser comes back. Changes of other controls are not its business. */
export declare function chosenPicture(flow: Flow, event: Event): void;
