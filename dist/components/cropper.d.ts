import { type Size, type View } from './cropGeometry';
import { type Layout } from './cropStage';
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
export declare function cropState(): Crop;
/** The frame, in pixels of the screen. */
export declare function frameOf(crop: Crop): Size;
/** Sizes the stage to the width the page gives it, and keeps the picture covering the frame. */
export declare function applyLayout(crop: Crop, width: number, output: Size, viewportHeight: number, maxZoom: number): void;
export declare function moveView(crop: Crop, dx: number, dy: number): void;
/** Sets the zoom, keeping the point of the picture under the anchor (measured from the middle of the frame) where it is. */
export declare function zoomView(crop: Crop, zoom: number, ax: number, ay: number): void;
export declare function homeView(crop: Crop): void;
export declare function releaseBitmap(crop: Crop): void;
/** The picture that was decoded: it is kept when no other picture was chosen since, and the view starts at its middle. */
export declare function adoptBitmap(crop: Crop, bitmap: ImageBitmap, turn: number, output: Size, maxZoom: number): void;
