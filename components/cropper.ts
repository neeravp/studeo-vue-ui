import { reactive } from 'vue';
import { clamp, home, pan, zoomAt, zoomLimit, type Size, type View } from './cropGeometry';
import { stageLayout, type Layout } from './cropStage';

/** What an image crop knows about its picture: whether the stage is shown, the picture, where it lies and how far it may be scaled. */
export interface Crop {
    shown: boolean;
    bitmap: ImageBitmap | null;
    source: Size;
    view: View;
    layout: Layout;
    limit: number;
    error: string | null;
    status: string;
    /** Whether the control is working on a picture of its own: reading it, or making the file. */
    busy: boolean;
    turn: number;
    ready: Promise<void>;
}

export function cropState(): Crop {
    return reactive({
        shown: false,
        bitmap: null,
        source: { width: 1, height: 1 },
        view: home({ width: 1, height: 1 }),
        layout: { left: 0, top: 0, frameWidth: 1, frameHeight: 1, stageWidth: 0, stageHeight: 0 },
        limit: 1,
        error: null,
        status: '',
        busy: false,
        turn: 0,
        ready: Promise.resolve(),
    });
}

/** The frame, in pixels of the screen. */
export function frameOf(crop: Crop): Size {
    return { width: crop.layout.frameWidth, height: crop.layout.frameHeight };
}

function refit(crop: Crop, output: Size, maxZoom: number): void {
    crop.limit = zoomLimit(crop.source, frameOf(crop), output, maxZoom);
    crop.view = clamp(crop.view, crop.source, frameOf(crop), crop.limit);
}

/** Sizes the stage to the width the page gives it, and keeps the picture covering the frame. */
export function applyLayout(crop: Crop, width: number, output: Size, viewportHeight: number, maxZoom: number): void {
    crop.layout = stageLayout(width, output, viewportHeight);

    if (crop.bitmap !== null) {
        refit(crop, output, maxZoom);
    }
}

export function moveView(crop: Crop, dx: number, dy: number): void {
    crop.view = pan(crop.view, crop.source, frameOf(crop), crop.limit, dx, dy);
}

/** Sets the zoom, keeping the point of the picture under the anchor (measured from the middle of the frame) where it is. */
export function zoomView(crop: Crop, zoom: number, ax: number, ay: number): void {
    crop.view = zoomAt(crop.view, crop.source, frameOf(crop), crop.limit, zoom, ax, ay);
}

export function homeView(crop: Crop): void {
    crop.view = clamp(home(crop.source), crop.source, frameOf(crop), crop.limit);
}

export function releaseBitmap(crop: Crop): void {
    crop.bitmap?.close();
    crop.bitmap = null;
}

/** The picture that was decoded: it is kept when no other picture was chosen since, and the view starts at its middle. */
export function adoptBitmap(crop: Crop, bitmap: ImageBitmap, turn: number, output: Size, maxZoom: number): void {
    if (turn !== crop.turn) {
        bitmap.close();

        return;
    }

    crop.bitmap = bitmap;
    crop.busy = false;
    crop.source = { width: bitmap.width, height: bitmap.height };
    crop.view = home(crop.source);
    refit(crop, output, maxZoom);
}
