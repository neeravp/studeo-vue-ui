import { frameOf, homeView, moveView, zoomView, type Crop } from './cropper';
import { keyAction, type KeyAction } from './cropKeys';
import { gestureOf, type Gesture, type Point } from './cropPointer';

/** The pointers that are down on the stage, by their number: one drags the picture, two pinch it. */
export type Pointers = Map<number, Point>;

function pointOf(event: PointerEvent | WheelEvent): Point {
    return { x: event.clientX, y: event.clientY };
}

/** The middle of the frame, in the coordinates of the page. */
function centreOf(crop: Crop, event: Event): Point {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();

    return { x: box.left + crop.layout.left + crop.layout.frameWidth / 2, y: box.top + crop.layout.top + crop.layout.frameHeight / 2 };
}

/** Scales the picture by a factor around an anchor, measured from the middle of the frame. */
export function scaleBy(crop: Crop, factor: number, anchor: Point = { x: 0, y: 0 }): void {
    zoomView(crop, crop.view.zoom * factor, anchor.x, anchor.y);
}

function follow(crop: Crop, gesture: Gesture): void {
    scaleBy(crop, gesture.factor, gesture.anchor);
    moveView(crop, gesture.dx, gesture.dy);
}

function otherPointer(pointers: Pointers, id: number): Point | null {
    return [...pointers.entries()].find(([other]) => other !== id)?.[1] ?? null;
}

export function pressPointer(pointers: Pointers, event: PointerEvent): void {
    try {
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
        // a pointer that the engine does not know (a script made it) cannot be captured, and still moves the picture
    }

    pointers.set(event.pointerId, pointOf(event));
}

export function releasePointer(pointers: Pointers, event: PointerEvent): void {
    pointers.delete(event.pointerId);
}

/** A pointer that is down moved: the picture follows it, alone or with the other pointer. */
export function dragPicture(crop: Crop, pointers: Pointers, event: PointerEvent): void {
    const before = pointers.get(event.pointerId);

    if (before === undefined) {
        return;
    }

    pointers.set(event.pointerId, pointOf(event));
    follow(crop, gestureOf(before, pointOf(event), otherPointer(pointers, event.pointerId), centreOf(crop, event)));
}

function lineDelta(event: WheelEvent): number {
    return event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
}

/** The wheel over the stage scales the picture around the pointer. */
export function wheelPicture(crop: Crop, event: WheelEvent): void {
    const centre = centreOf(crop, event);
    const at = pointOf(event);

    scaleBy(crop, Math.exp(-lineDelta(event) * 0.002), { x: at.x - centre.x, y: at.y - centre.y });
}

/** Does what a key asks of the picture that is not the crop itself. */
function adjust(crop: Crop, action: Exclude<KeyAction, { kind: 'crop' }>): void {
    if (action.kind === 'move') {
        moveView(crop, action.dx, action.dy);
    } else if (action.kind === 'zoom') {
        scaleBy(crop, action.factor);
    } else {
        homeView(crop);
    }
}

/** Does what a key asks; the crop itself is the business of the component. */
export function performKey(crop: Crop, action: KeyAction, cropPicture: () => void): void {
    if (action.kind === 'crop') {
        cropPicture();
    } else {
        adjust(crop, action);
    }
}

function isForStage(event: KeyboardEvent, live: boolean): boolean {
    return live && !event.ctrlKey && !event.metaKey && !event.altKey && event.target === event.currentTarget;
}

/** A key pressed on the stage itself: moves and scales the picture, or asks for the crop. */
export function keyOnStage(crop: Crop, event: KeyboardEvent, live: boolean, cropPicture: () => void): void {
    const action = isForStage(event, live) ? keyAction(event.key, event.shiftKey, frameOf(crop)) : null;

    if (action !== null) {
        event.preventDefault();
        performKey(crop, action, cropPicture);
    }
}

function isPrimary(event: PointerEvent, live: boolean): boolean {
    return live && (event.pointerType !== 'mouse' || event.button === 0);
}

/** A pointer went down on the stage: the main button of a mouse, a finger or a pen. */
export function pressOnStage(pointers: Pointers, event: PointerEvent, live: boolean): void {
    if (isPrimary(event, live)) {
        pressPointer(pointers, event);
    }
}
