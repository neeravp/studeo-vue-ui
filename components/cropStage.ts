import { coverScale, part, type Part, type Size, type View } from './cropGeometry';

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
export const PADDING = 24;

/** The stage is as wide as the page gives it; the frame is the largest of the shape that is asked for that fits it and a part of the window. */
export function stageLayout(width: number, output: Size, viewportHeight: number): Layout {
    const ratio = output.width / output.height;
    const available = Math.max(40, width - 2 * PADDING);
    const frameHeight = Math.min(available / ratio, Math.max(160, viewportHeight * 0.6));
    const frameWidth = frameHeight * ratio;

    return { left: (width - frameWidth) / 2, top: PADDING, frameWidth, frameHeight, stageWidth: width, stageHeight: Math.round(frameHeight + 2 * PADDING) };
}

function box(left: number, top: number, width: number, height: number): Record<string, string> {
    return { left: `${left}px`, top: `${top}px`, width: `${Math.max(0, width)}px`, height: `${Math.max(0, height)}px` };
}

/** The frame, and the four boxes that dim what lies around it. */
export function boxes(layout: Layout): Boxes {
    const { left, top, frameWidth, frameHeight, stageWidth, stageHeight } = layout;

    return {
        frame: box(left, top, frameWidth, frameHeight),
        top: box(0, 0, stageWidth, top),
        bottom: box(0, top + frameHeight, stageWidth, stageHeight - top - frameHeight),
        left: box(0, top, left, frameHeight),
        right: box(left + frameWidth, top, stageWidth - left - frameWidth, frameHeight),
    };
}

/** Where the whole picture is drawn in the stage. */
export function placement(source: Size, layout: Layout, view: View): { x: number; y: number; width: number; height: number } {
    const scale = coverScale(source, { width: layout.frameWidth, height: layout.frameHeight }) * view.zoom;

    return {
        x: layout.left + layout.frameWidth / 2 - view.cx * scale,
        y: layout.top + layout.frameHeight / 2 - view.cy * scale,
        width: source.width * scale,
        height: source.height * scale,
    };
}

/** The pixels of the screen for each pixel of the page. */
export function pixelRatio(): number {
    return window.devicePixelRatio || 1;
}

export function paintPicture(canvas: HTMLCanvasElement, bitmap: ImageBitmap, source: Size, layout: Layout, view: View): void {
    const context = canvas.getContext('2d');
    const ratio = pixelRatio();
    const spot = placement(source, layout, view);

    if (context === null) {
        return;
    }

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, layout.stageWidth, layout.stageHeight);
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, spot.x, spot.y, spot.width, spot.height);
}

function drawPart(context: CanvasRenderingContext2D, bitmap: ImageBitmap, crop: Part, onWhite: boolean): void {
    if (onWhite) {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, crop.width, crop.height);
    }

    context.drawImage(bitmap, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, crop.width, crop.height);
}

function fileOfAddress(address: string, type: string, name: string): File | null {
    if (!address.startsWith(`data:${type};base64,`)) {
        return null;
    }

    return new File([Uint8Array.from(atob(address.slice(address.indexOf(',') + 1)), (character) => character.charCodeAt(0))], name, { type });
}

/**
 * Makes the file from the part inside the frame, at once: a data address is written by the canvas in one step, where a blob arrives later than the
 * next step of a scenario. A jpeg is put on white first, because it has no transparency.
 */
export function makeCropFile(bitmap: ImageBitmap, source: Size, view: View, frame: Size, output: Size, kind: 'jpeg' | 'png', quality: number): File | null {
    const crop = part(view, source, frame, output);
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    canvas.width = crop.width;
    canvas.height = crop.height;

    if (context === null) {
        return null;
    }

    drawPart(context, bitmap, crop, kind === 'jpeg');

    return fileOfAddress(canvas.toDataURL(`image/${kind}`, quality / 100), `image/${kind}`, kind === 'png' ? 'cropped.png' : 'cropped.jpg');
}

/** The classes of the area that shows the picture. */
export const STAGE = [
    'relative w-full max-w-full touch-none select-none overflow-hidden rounded-(--studeo-radius-container) border-2 border-transparent bg-(color:--studeo-color-surface) cursor-grab active:cursor-grabbing',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)',
    'group-data-[studeo-invalid]/crop:border-(color:--studeo-color-danger-text)',
];

/** The four boxes that dim the part outside the frame. */
export const DIMS = ['top', 'bottom', 'left', 'right'] as const;
export const DIM = 'pointer-events-none absolute bg-(color:--studeo-color-overlay)';
