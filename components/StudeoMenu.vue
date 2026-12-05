<script setup lang="ts">
import { computed, ref, useId, useSlots } from 'vue';
import { hasContent } from './fieldControl';

const props = withDefaults(
    defineProps<{
        triggerLabel: string;
        triggerId?: string;
        panelId?: string;
        sheet?: 'none' | 'phone';
        triggerClass?: string;
        panelClass?: string;
    }>(),
    { triggerId: undefined, panelId: undefined, sheet: 'none', triggerClass: undefined, panelClass: undefined },
);

const ROOT = 'relative inline-block [anchor-scope:--menu]';

const TRIGGER = '[anchor-name:--menu] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)';

const PANEL = [
    'overflow-auto border border-(color:--studeo-color-border) rounded-(--studeo-radius-container) p-2 shadow-lg',
    'bg-(color:--studeo-color-surface) text-(color:--studeo-color-text)',
];

// One anchor name for every menu: each menu scopes it, so each panel hangs from its own button.
const DROPDOWN = 'm-0 inset-auto w-64 [position-anchor:--menu] [position-area:bottom_span-left] [position-try-fallbacks:flip-block] mt-1';

const PHONE = [
    'm-0 inset-auto w-64 [position-anchor:--menu] md:[position-area:bottom_span-left] md:[position-try-fallbacks:flip-block] md:mt-1',
    'max-md:inset-x-0 max-md:top-[anchor(bottom)] max-md:bottom-0 max-md:h-auto max-md:w-auto max-md:max-w-none max-md:rounded-none max-md:border-0 max-md:shadow-none max-md:open:flex max-md:open:flex-col',
    'max-md:bg-(color:--studeo-color-surface)/60',
];

const NAVIGATION = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

const ITEMS = '[role="menuitem"]:not([aria-disabled="true"])';

const slots = useSlots();
const generated = useId();
const trigger = ref<HTMLButtonElement | null>(null);
const panel = ref<HTMLElement | null>(null);
const expanded = ref(false);
const buttonId = computed(() => props.triggerId ?? `studeo-menu-trigger-${generated}`);
const listId = computed(() => props.panelId ?? `studeo-menu-panel-${generated}`);
const layout = computed(() => (props.sheet === 'phone' ? PHONE : DROPDOWN));

function items(list: HTMLElement): HTMLElement[] {
    return [...list.querySelectorAll<HTMLElement>(ITEMS)];
}

function focusFirst(list: HTMLElement): void {
    items(list)[0]?.focus();
}

function isOpen(list: HTMLElement): boolean {
    return list.matches(':popover-open');
}

function openList(list: HTMLElement): void {
    if (!isOpen(list)) {
        list.showPopover();
    }

    focusFirst(list);
}

/** The script opens the list itself, so that the focus is on its first item at once; the platform's toggle event is queued and comes too late. */
function press(event: Event): void {
    const list = panel.value;

    if (list === null) {
        return;
    }

    event.preventDefault();

    if (isOpen(list)) {
        list.hidePopover();
    } else {
        openList(list);
    }
}

function isDownArrow(event: KeyboardEvent, list: HTMLElement | null): list is HTMLElement {
    return event.key === 'ArrowDown' && list !== null;
}

function openWithKey(event: KeyboardEvent): void {
    if (isDownArrow(event, panel.value)) {
        event.preventDefault();
        openList(panel.value);
    }
}

function announce(event: Event): void {
    expanded.value = (event as ToggleEvent).newState === 'open';
}

function focusIsLost(list: HTMLElement): boolean {
    return document.activeElement === document.body || list.contains(document.activeElement);
}

function closedWithoutFocus(event: Event, list: HTMLElement | null): list is HTMLElement {
    return (event as ToggleEvent).newState !== 'open' && list !== null && focusIsLost(list);
}

/** When the list closes by Escape or a click outside, and the platform has not put the focus back, the button takes it. */
function toggled(event: Event): void {
    if (closedWithoutFocus(event, panel.value)) {
        trigger.value?.focus();
    }
}

function target(key: string, at: number, all: HTMLElement[]): HTMLElement | undefined {
    const last = all.length - 1;
    const places: Record<string, HTMLElement | undefined> = {
        ArrowDown: all[(at + 1) % all.length],
        ArrowUp: all[(at - 1 + all.length) % all.length],
        Home: all[0],
        End: all[last],
    };

    return places[key];
}

function navigate(event: KeyboardEvent, list: HTMLElement): void {
    if (NAVIGATION.includes(event.key)) {
        const all = items(list);

        event.preventDefault();
        target(event.key, all.indexOf(document.activeElement as HTMLElement), all)?.focus();
    }
}

function move(event: KeyboardEvent): void {
    const list = panel.value;

    if (list === null) {
        return;
    }

    if (event.key === 'Tab') {
        list.hidePopover();
    } else {
        navigate(event, list);
    }
}
</script>

<template>
    <div
        data-studeo-menu
        :class="ROOT"
    >
        <button
            :id="buttonId"
            ref="trigger"
            type="button"
            data-studeo-menu-trigger
            v-bind="{ popovertarget: listId }"
            aria-haspopup="menu"
            :aria-expanded="expanded ? 'true' : 'false'"
            :aria-label="triggerLabel"
            :class="[TRIGGER, triggerClass]"
            @click="press"
            @keydown="openWithKey"
        >
            <slot name="trigger" />
        </button>
        <div
            :id="listId"
            ref="panel"
            popover=""
            role="menu"
            :aria-labelledby="buttonId"
            data-studeo-menu-panel
            :class="[PANEL, layout, panelClass]"
            @beforetoggle="announce"
            @toggle="toggled"
            @keydown="move"
        >
            <p
                v-if="hasContent(slots.heading?.())"
                data-studeo-menu-heading
                class="truncate px-3 py-2 text-sm text-(color:--studeo-color-text-muted)"
            >
                <slot name="heading" />
            </p>
            <slot />
        </div>
    </div>
</template>
