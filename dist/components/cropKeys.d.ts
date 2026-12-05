import type { Size } from './cropGeometry';
export type KeyAction = {
    kind: 'move';
    dx: number;
    dy: number;
} | {
    kind: 'zoom';
    factor: number;
} | {
    kind: 'home';
} | {
    kind: 'crop';
};
/** What a key does on the crop area, or null for a key it does not answer. */
export declare function keyAction(key: string, shift: boolean, frame: Size): KeyAction | null;
