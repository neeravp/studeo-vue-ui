import { nextTick } from 'vue';
import type { Size } from './cropGeometry';
import { adoptBitmap, applyLayout, frameOf, releaseBitmap, type Crop } from './cropper';
import { makeCropFile } from './cropStage';
import { announceChange, setInputFiles } from './fileHolding';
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
    chooser(): { clear(): void } | null;
    zone(): HTMLElement | null;
}

export interface Flow {
    crop: Crop;
    settings(): Settings;
    parts: Parts;
    message(key: MessageKey): string;
    emitFile(file: File | null): void;
}

function hasResult(flow: Flow): boolean {
    return (flow.parts.result().files?.length ?? 0) > 0;
}

function clearResult(flow: Flow): void {
    if (hasResult(flow)) {
        setInputFiles(flow.parts.result(), []);
        announceChange(flow.parts.result());
        flow.emitFile(null);
    }
}

/** Goes back to choosing a picture: the stage goes, and the file that was made is taken away. */
export function showChooser(flow: Flow): void {
    flow.crop.turn++;
    releaseBitmap(flow.crop);
    flow.crop.busy = false;
    flow.crop.shown = false;
    flow.crop.status = '';
    clearResult(flow);
}

function isMeasurable(element: HTMLElement | null): element is HTMLElement {
    return element !== null && element.clientWidth > 0;
}

/** Sizes the stage to the width that the page gives it. */
export function layoutStage(flow: Flow): void {
    const element = flow.parts.stage();

    if (isMeasurable(element)) {
        applyLayout(flow.crop, element.clientWidth, flow.settings().output, window.innerHeight, flow.settings().maxZoom);
    }
}

function failed(flow: Flow, turn: number): void {
    if (turn === flow.crop.turn) {
        showChooser(flow);
        flow.parts.chooser()?.clear();
        flow.crop.error = flow.message('image-crop.unreadable');
    }
}

function decode(flow: Flow, file: File, turn: number): Promise<void> {
    const { output, maxZoom } = flow.settings();

    return createImageBitmap(file).then((bitmap) => adoptBitmap(flow.crop, bitmap, turn, output, maxZoom), () => failed(flow, turn));
}

function measure(flow: Flow): void {
    layoutStage(flow);
    flow.parts.stage()?.focus({ preventScroll: true });
}

/** Shows the stage at once, so that the user sees the choice taken, and decodes the picture while it is empty. */
export function loadPicture(flow: Flow, file: File): void {
    const turn = ++flow.crop.turn;

    flow.crop.error = null;
    flow.crop.status = '';
    releaseBitmap(flow.crop);
    flow.crop.busy = true;
    flow.crop.shown = true;
    flow.crop.ready = nextTick().then(() => measure(flow)).then(() => decode(flow, file, turn));
}

function deliver(flow: Flow, file: File): void {
    flow.crop.error = null;
    setInputFiles(flow.parts.result(), [file]);
    announceChange(flow.parts.result());
    flow.emitFile(file);
    flow.crop.status = flow.message('image-crop.done');
}

function makeFile(flow: Flow, bitmap: ImageBitmap): void {
    const { crop } = flow;
    const { output, kind, quality } = flow.settings();
    const file = makeCropFile(bitmap, crop.source, crop.view, frameOf(crop), output, kind, quality);

    if (file === null) {
        crop.error = flow.message('image-crop.unreadable');
    } else {
        deliver(flow, file);
    }
}

/**
 * Makes the file while the control says that it is busy. The file is made in one step, and Vue writes the page at the next tick, so the control waits for that tick
 * once the word is set: otherwise "busy" would be set and cleared inside one task and never reach the page.
 */
async function makeResult(flow: Flow): Promise<void> {
    const { crop } = flow;
    const { bitmap } = crop;

    if (bitmap === null) {
        return;
    }

    crop.busy = true;
    await nextTick();

    try {
        makeFile(flow, bitmap);
    } finally {
        crop.busy = false;
    }
}

function canCrop(flow: Flow): boolean {
    return flow.crop.shown && !flow.settings().disabled;
}

/** Keeps the part inside the frame: waits for the picture, if it is still being read, and puts the file in the input. */
export function cropPicture(flow: Flow): void {
    if (canCrop(flow)) {
        void flow.crop.ready.then(() => makeResult(flow));
    }
}

/** The button that chooses another picture: the chooser comes back empty and takes the focus. */
export function chooseAnother(flow: Flow): void {
    showChooser(flow);
    flow.parts.chooser()?.clear();
    flow.parts.zone()?.focus();
}

function isChooser(target: EventTarget | null): target is HTMLInputElement {
    return target instanceof HTMLInputElement && target.matches('[data-studeo-file-input-control]');
}

/** The chooser held a file, or none: the stage shows the picture, or the chooser comes back. Changes of other controls are not its business. */
export function chosenPicture(flow: Flow, event: Event): void {
    if (!isChooser(event.target)) {
        return;
    }

    const file = event.target.files?.[0];

    if (file === undefined) {
        showChooser(flow);
    } else {
        loadPicture(flow, file);
    }
}
