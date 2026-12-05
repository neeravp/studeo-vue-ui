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
/** One pointer drags the picture; with a second pointer the pair scales it by the change of their distance and moves it by the change of their middle. */
export declare function gestureOf(before: Point, after: Point, other: Point | null, centre: Point): Gesture;
