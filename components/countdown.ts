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
export function createCountdown(milliseconds: number, done: () => void): Countdown {
    const holds = new Set<string>();
    let timer = 0;
    let started = 0;
    let remaining = milliseconds;

    function canRun(): boolean {
        return remaining > 0 && timer === 0 && holds.size === 0;
    }

    const run = (): void => {
        if (canRun()) {
            started = Date.now();
            timer = window.setTimeout(done, remaining);
        }
    };

    const pause = (): void => {
        if (timer !== 0) {
            window.clearTimeout(timer);
            timer = 0;
            remaining -= Date.now() - started;
        }
    };

    return {
        start: run,
        hold(reason) {
            holds.add(reason);
            pause();
        },
        release(reason) {
            holds.delete(reason);
            run();
        },
        stop() {
            window.clearTimeout(timer);
            timer = 0;
            remaining = 0;
        },
    };
}
