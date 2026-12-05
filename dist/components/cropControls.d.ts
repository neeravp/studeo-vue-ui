import { type Crop } from './cropper';
import { type KeyAction } from './cropKeys';
import { type Point } from './cropPointer';
/** The pointers that are down on the stage, by their number: one drags the picture, two pinch it. */
export type Pointers = Map<number, Point>;
/** Scales the picture by a factor around an anchor, measured from the middle of the frame. */
export declare function scaleBy(crop: Crop, factor: number, anchor?: Point): void;
export declare function pressPointer(pointers: Pointers, event: PointerEvent): void;
export declare function releasePointer(pointers: Pointers, event: PointerEvent): void;
/** A pointer that is down moved: the picture follows it, alone or with the other pointer. */
export declare function dragPicture(crop: Crop, pointers: Pointers, event: PointerEvent): void;
/** The wheel over the stage scales the picture around the pointer. */
export declare function wheelPicture(crop: Crop, event: WheelEvent): void;
/** Does what a key asks; the crop itself is the business of the component. */
export declare function performKey(crop: Crop, action: KeyAction, cropPicture: () => void): void;
/** A key pressed on the stage itself: moves and scales the picture, or asks for the crop. */
export declare function keyOnStage(crop: Crop, event: KeyboardEvent, live: boolean, cropPicture: () => void): void;
/** A pointer went down on the stage: the main button of a mouse, a finger or a pen. */
export declare function pressOnStage(pointers: Pointers, event: PointerEvent, live: boolean): void;
