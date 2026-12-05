import type { Size } from './cropGeometry';

export type KeyAction = { kind: 'move'; dx: number; dy: number } | { kind: 'zoom'; factor: number } | { kind: 'home' } | { kind: 'crop' };

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const ZOOMS: Record<string, number> = { '+': 1.1, '=': 1.1, '-': 1 / 1.1 };

const PLAIN: Record<string, KeyAction> = { '0': { kind: 'home' }, 'Home': { kind: 'home' }, 'Enter': { kind: 'crop' } };

/** One twentieth of the frame for an arrow key, one fifth with Shift. */
function moveOf(arrow: [number, number], shift: boolean, frame: Size): KeyAction {
    const step = shift ? 0.2 : 0.05;

    return { kind: 'move', dx: arrow[0] * frame.width * step, dy: arrow[1] * frame.height * step };
}

/** What a key does on the crop area, or null for a key it does not answer. */
export function keyAction(key: string, shift: boolean, frame: Size): KeyAction | null {
    const arrow = ARROWS[key];
    const factor = ZOOMS[key];

    if (arrow !== undefined) {
        return moveOf(arrow, shift, frame);
    }

    return factor === undefined ? (PLAIN[key] ?? null) : { kind: 'zoom', factor };
}
