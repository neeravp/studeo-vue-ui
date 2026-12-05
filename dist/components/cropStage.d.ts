import { type Size, type View } from './cropGeometry';
/** Where the frame lies in the stage, and how large the stage is, in pixels of the screen. */
export interface Layout {
    left: number;
    top: number;
    frameWidth: number;
    frameHeight: number;
    stageWidth: number;
    stageHeight: number;
}
export type Boxes = Record<'frame' | 'top' | 'bottom' | 'left' | 'right', Record<string, string>>;
/** The room around the frame, where the part of the picture outside it is shown dimmed. */
export declare const PADDING = 24;
/** The stage is as wide as the page gives it; the frame is the largest of the shape that is asked for that fits it and a part of the window. */
export declare function stageLayout(width: number, output: Size, viewportHeight: number): Layout;
/** The frame, and the four boxes that dim what lies around it. */
export declare function boxes(layout: Layout): Boxes;
/** Where the whole picture is drawn in the stage. */
export declare function placement(source: Size, layout: Layout, view: View): {
    x: number;
    y: number;
    width: number;
    height: number;
};
/** The pixels of the screen for each pixel of the page. */
export declare function pixelRatio(): number;
export declare function paintPicture(canvas: HTMLCanvasElement, bitmap: ImageBitmap, source: Size, layout: Layout, view: View): void;
/**
 * Makes the file from the part inside the frame, at once: a data address is written by the canvas in one step, where a blob arrives later than the
 * next step of a scenario. A jpeg is put on white first, because it has no transparency.
 */
export declare function makeCropFile(bitmap: ImageBitmap, source: Size, view: View, frame: Size, output: Size, kind: 'jpeg' | 'png', quality: number): File | null;
/** The classes of the area that shows the picture. */
export declare const STAGE: string[];
/** The four boxes that dim the part outside the frame. */
export declare const DIMS: readonly ["top", "bottom", "left", "right"];
export declare const DIM = "pointer-events-none absolute bg-(color:--studeo-color-overlay)";
