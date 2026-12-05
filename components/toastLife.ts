import { inject, onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
import { createCountdown, type Countdown } from './countdown';
import { kindOf } from './notice';
import { regionKey, type RegionRegistry } from './toastRegion';

function hidesItself(variant: string): boolean {
    return variant === 'success' || variant === 'info';
}

function isPositive(duration: number): boolean {
    return Number.isFinite(duration) && duration > 0;
}

/** A message of success or information hides itself after its seconds; a warning and a failure never do, and zero keeps any of them. */
function secondsToHide(variant: string, duration: number): number {
    if (!hidesItself(variant)) {
        return 0;
    }

    return isPositive(duration) ? duration : 0;
}

/** Tells the region once that the toast is on the page, and once that it is gone. */
function membership(region: RegionRegistry | null): { enter(): void; leave(): void } {
    let counted = false;

    return {
        enter() {
            counted = true;
            region?.join();
        },
        leave() {
            if (counted) {
                counted = false;
                region?.leave();
            }
        },
    };
}

function isInside(event: FocusEvent): boolean {
    return event.relatedTarget instanceof Node && (event.currentTarget as Node).contains(event.relatedTarget);
}

/** The pointer and the focus hold the time: the toast stays while the pointer is over it or the focus is in it. */
export function holdHandlers(countdown: Countdown): Record<string, (event: never) => void> {
    return {
        onMouseenter: () => countdown.hold('pointer'),
        onMouseleave: () => countdown.release('pointer'),
        onFocusin: () => countdown.hold('focus'),
        onFocusout: (event: FocusEvent) => {
            if (!isInside(event)) {
                countdown.release('focus');
            }
        },
    };
}

export interface ToastLife {
    hidden: Ref<boolean>;
    hide(): void;
    handlers: Record<string, (event: never) => void>;
}

/** The life of a toast: its timer, its hold by the pointer and the focus, its place in the region, and its end. */
export function useToastLife(props: { variant: string; duration: number }, onHide: () => void): ToastLife {
    const region = membership(inject(regionKey, null));
    const hidden = ref(false);
    const countdown = createCountdown(secondsToHide(kindOf(props.variant), props.duration) * 1000, () => hide());

    function hide(): void {
        countdown.stop();
        region.leave();
        hidden.value = true;
        onHide();
    }

    onMounted(() => {
        region.enter();
        countdown.start();
    });
    onBeforeUnmount(() => {
        countdown.stop();
        region.leave();
    });

    return { hidden, hide, handlers: holdHandlers(countdown) };
}
