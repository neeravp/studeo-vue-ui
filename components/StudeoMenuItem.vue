<script setup lang="ts">
import { computed } from 'vue';
import { isSafeUrl } from './safeUrl';

const props = withDefaults(
    defineProps<{
        href?: string;
        type?: 'button' | 'submit';
        current?: boolean;
        disabled?: boolean;
    }>(),
    { href: undefined, type: 'button', current: false, disabled: false },
);

const ITEM = 'block w-full cursor-pointer rounded-(--studeo-radius-control) px-3 py-3 text-left text-sm md:py-2 text-(color:--studeo-color-text) hover:bg-(color:--studeo-color-accent-subtle) aria-[current=page]:bg-(color:--studeo-color-accent-subtle) aria-[current=page]:font-semibold aria-disabled:cursor-not-allowed aria-disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-(color:--studeo-color-focus-ring)';

/** An address that may be used makes a link; anything else is a button. */
function isLink(href: string | undefined, disabled: boolean): boolean {
    return !disabled && typeof href === 'string' && href !== '' && isSafeUrl(href);
}

const link = computed(() => isLink(props.href, props.disabled));
const current = computed(() => (props.current ? 'page' : undefined));
</script>

<template>
    <a
        v-if="link"
        data-studeo-menu-item
        role="menuitem"
        :href="href"
        :aria-current="current"
        :class="ITEM"
    >
        <slot />
    </a>
    <button
        v-else
        data-studeo-menu-item
        role="menuitem"
        :type="type === 'submit' ? 'submit' : 'button'"
        :disabled="disabled ? true : undefined"
        :aria-disabled="disabled ? 'true' : undefined"
        :aria-current="current"
        :class="ITEM"
    >
        <slot />
    </button>
</template>
