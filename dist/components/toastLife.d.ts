import { type Ref } from 'vue';
import { type Countdown } from './countdown';
/** The pointer and the focus hold the time: the toast stays while the pointer is over it or the focus is in it. */
export declare function holdHandlers(countdown: Countdown): Record<string, (event: never) => void>;
export interface ToastLife {
    hidden: Ref<boolean>;
    hide(): void;
    handlers: Record<string, (event: never) => void>;
}
/** The life of a toast: its timer, its hold by the pointer and the focus, its place in the region, and its end. */
export declare function useToastLife(props: {
    variant: string;
    duration: number;
}, onHide: () => void): ToastLife;
