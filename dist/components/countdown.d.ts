export interface Countdown {
    /** Starts, or goes on with, the time that is left. */
    start(): void;
    /** Stops the time while something holds it (the pointer, the focus); it goes on when nothing holds it any more. */
    hold(reason: string): void;
    release(reason: string): void;
    /** Stops for good. */
    stop(): void;
}
/** A timer that calls `done` after the given time, and keeps the time that is left while it is held. */
export declare function createCountdown(milliseconds: number, done: () => void): Countdown;
