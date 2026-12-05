import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createCountdown } from '../components/countdown';

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

test('a countdown calls its function once, after its time', () => {
    const done = vi.fn();
    const countdown = createCountdown(1000, done);

    countdown.start();
    vi.advanceTimersByTime(999);
    expect(done).not.toHaveBeenCalled();

    vi.advanceTimersByTime(2);
    expect(done).toHaveBeenCalledTimes(1);
});

test('a countdown that is started twice still calls its function once', () => {
    const done = vi.fn();
    const countdown = createCountdown(1000, done);

    countdown.start();
    countdown.start();
    vi.advanceTimersByTime(5000);

    expect(done).toHaveBeenCalledTimes(1);
});

test('a countdown of no time, or of a time below zero, never calls its function', () => {
    for (const time of [0, -1000]) {
        const done = vi.fn();

        createCountdown(time, done).start();
        vi.advanceTimersByTime(60000);

        expect(done, String(time)).not.toHaveBeenCalled();
    }
});

test('a hold stops the time, and the release goes on with the time that was left', () => {
    const done = vi.fn();
    const countdown = createCountdown(1000, done);

    countdown.start();
    vi.advanceTimersByTime(400);
    countdown.hold('pointer');
    vi.advanceTimersByTime(60000);
    expect(done).not.toHaveBeenCalled();

    countdown.release('pointer');
    vi.advanceTimersByTime(599);
    expect(done).not.toHaveBeenCalled();

    vi.advanceTimersByTime(2);
    expect(done).toHaveBeenCalledTimes(1);
});

test('the time goes on only when every hold is released', () => {
    const done = vi.fn();
    const countdown = createCountdown(1000, done);

    countdown.start();
    countdown.hold('pointer');
    countdown.hold('focus');
    countdown.release('pointer');
    vi.advanceTimersByTime(60000);
    expect(done).not.toHaveBeenCalled();

    countdown.release('focus');
    vi.advanceTimersByTime(1100);
    expect(done).toHaveBeenCalledTimes(1);
});

test('a countdown that is held before it starts does not run until the release', () => {
    const done = vi.fn();
    const countdown = createCountdown(1000, done);

    countdown.hold('focus');
    countdown.start();
    vi.advanceTimersByTime(60000);
    expect(done).not.toHaveBeenCalled();

    countdown.release('focus');
    vi.advanceTimersByTime(1100);
    expect(done).toHaveBeenCalledTimes(1);
});

test('a release of something that was never held does not start a second timer', () => {
    const done = vi.fn();
    const countdown = createCountdown(1000, done);

    countdown.start();
    countdown.release('pointer');
    vi.advanceTimersByTime(5000);

    expect(done).toHaveBeenCalledTimes(1);
});

test('a countdown that is stopped never calls its function, also when it is started or released again', () => {
    const done = vi.fn();
    const countdown = createCountdown(1000, done);

    countdown.start();
    countdown.stop();
    countdown.start();
    countdown.hold('pointer');
    countdown.release('pointer');
    vi.advanceTimersByTime(60000);

    expect(done).not.toHaveBeenCalled();
});
