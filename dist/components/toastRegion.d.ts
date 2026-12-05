import type { InjectionKey } from 'vue';
/** What a toast tells the region that holds it: it is on the page, or it is gone. */
export interface RegionRegistry {
    join(): void;
    leave(): void;
}
export declare const regionKey: InjectionKey<RegionRegistry>;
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
export declare const DEFAULT_DURATION = 5;
export declare const DEFAULT_MAX = 3;
/** A toast from the detail of an event: a text is text, a duration that is not a number of seconds is the default (the toast draws a variant that it does not know as information). */
export declare function itemOf(id: number, detail: ToastDetail): ToastItem;
/** The most toasts that show at once: at least one, and three when the value is not a number. */
export declare function limitOf(max: unknown): number;
