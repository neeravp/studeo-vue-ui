import type { InjectionKey } from 'vue';

/** What a toast tells the region that holds it: it is on the page, or it is gone. */
export interface RegionRegistry {
    join(): void;
    leave(): void;
}

export const regionKey: InjectionKey<RegionRegistry> = Symbol('studeo-toast-region');

/** What a host puts in the detail of the event `studeo:toast`. Every field may be missing or of any type. */
export interface ToastDetail {
    variant?: unknown;
    title?: unknown;
    message?: unknown;
    duration?: unknown;
}

export interface ToastItem {
    id: number;
    variant: string;
    title: string;
    message: string;
    duration: number;
}

export const DEFAULT_DURATION = 5;
export const DEFAULT_MAX = 3;

function textOf(value: unknown): string {
    return value === undefined || value === null ? '' : String(value);
}

function isSeconds(value: unknown, seconds: number): boolean {
    return value !== null && Number.isFinite(seconds) && seconds >= 0;
}

function durationOf(value: unknown): number {
    const seconds = Number(value);

    return isSeconds(value, seconds) ? Math.floor(seconds) : DEFAULT_DURATION;
}

/** A toast from the detail of an event: a text is text, a duration that is not a number of seconds is the default (the toast draws a variant that it does not know as information). */
export function itemOf(id: number, detail: ToastDetail): ToastItem {
    return { id, variant: textOf(detail.variant), title: textOf(detail.title), message: textOf(detail.message), duration: durationOf(detail.duration) };
}

/** The most toasts that show at once: at least one, and three when the value is not a number. */
export function limitOf(max: unknown): number {
    const whole = Math.trunc(Number(max));

    return Number.isFinite(whole) ? Math.max(1, whole) : DEFAULT_MAX;
}
