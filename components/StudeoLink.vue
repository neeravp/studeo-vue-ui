<script setup lang="ts">
import { computed } from 'vue';
import { useMessages } from './messages';
import { isSafeUrl } from './safeUrl';

const props = withDefaults(
    defineProps<{ href?: string; variant?: 'default' | 'subtle' | 'button'; current?: boolean; external?: boolean }>(),
    { href: undefined, variant: 'default', current: false, external: false },
);

const message = useMessages();

const BASE = 'rounded-(--studeo-radius-control) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)';

const variants: Record<string, string> = {
    default: 'underline text-(color:--studeo-color-accent-text)',
    subtle: 'text-(color:--studeo-color-text) hover:underline',
    button: 'inline-flex h-9 items-center justify-center whitespace-nowrap border px-3 text-sm font-medium',
};

const BUTTON_COLOURS = {
    usable: 'border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-surface) text-(color:--studeo-color-text) hover:bg-(color:--studeo-color-accent-subtle)',
    disabled: 'border-(color:--studeo-color-border) bg-(color:--studeo-color-border) text-(color:--studeo-color-text-muted)',
};

/** A link with no address, or with an address that is not used, is a disabled link: not a link, out of reach of the keyboard and the pointer. */
const usable = computed(() => isSafeUrl(props.href));

function colours(): string {
    if (props.variant === 'button') {
        return usable.value ? BUTTON_COLOURS.usable : BUTTON_COLOURS.disabled;
    }

    return usable.value ? '' : 'text-(color:--studeo-color-text-muted)';
}

function classes(): unknown[] {
    return [BASE, props.current ? 'font-medium' : '', usable.value ? '' : 'pointer-events-none', variants[props.variant] ?? '', colours()];
}
</script>

<template>
    <a
        data-studeo-link
        :href="usable ? href : undefined"
        :aria-disabled="usable ? undefined : 'true'"
        :data-studeo-disabled="usable ? undefined : ''"
        :aria-current="current ? 'page' : undefined"
        :data-studeo-current="current ? '' : undefined"
        :target="external ? '_blank' : undefined"
        :rel="external ? 'noopener noreferrer' : undefined"
        :class="classes()"
    ><slot /><template v-if="external">
        <span
            data-studeo-link-external
            class="sr-only"
        >{{ message('link.external') }}</span></template></a>
</template>
