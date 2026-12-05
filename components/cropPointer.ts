export interface Point {
    x: number;
    y: number;
}

/** What a move of a pointer asks of the picture: to move by (dx, dy), and to scale by a factor around an anchor measured from the middle of the frame. */
export interface Gesture {
    dx: number;
    dy: number;
    factor: number;
    anchor: Point;
}

function middle(first: Point, second: Point): Point {
    return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
}

function gap(first: Point, second: Point): number {
    return Math.hypot(first.x - second.x, first.y - second.y);
}

/** One pointer drags the picture; with a second pointer the pair scales it by the change of their distance and moves it by the change of their middle. */
export function gestureOf(before: Point, after: Point, other: Point | null, centre: Point): Gesture {
    if (other === null) {
        return { dx: after.x - before.x, dy: after.y - before.y, factor: 1, anchor: { x: 0, y: 0 } };
    }

    const from = middle(before, other);
    const to = middle(after, other);
    const was = gap(before, other);

    return { dx: to.x - from.x, dy: to.y - from.y, factor: was > 0 ? gap(after, other) / was : 1, anchor: { x: to.x - centre.x, y: to.y - centre.y } };
}
