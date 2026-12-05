<script setup lang="ts">
import { useSlots } from 'vue';
import StudeoIcon from './StudeoIcon.vue';
import StudeoSpinner from './StudeoSpinner.vue';

const props = withDefaults(
    defineProps<{
        variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
        size?: 'sm' | 'md' | 'lg';
        type?: 'button' | 'submit' | 'reset';
        disabled?: boolean;
        loading?: boolean;
        icon?: string;
        iconTrailing?: string;
    }>(),
    { variant: 'secondary', size: 'md', type: 'button', disabled: false, loading: false, icon: undefined, iconTrailing: undefined },
);

const slots = useSlots();

const variants = {
    primary: 'border border-(color:--studeo-color-accent) bg-(color:--studeo-color-accent) text-(color:--studeo-color-accent-foreground) hover:bg-[color-mix(in_oklab,var(--studeo-color-accent)_88%,var(--studeo-color-accent-foreground))]',
    secondary: 'border border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-surface) text-(color:--studeo-color-text) hover:bg-(color:--studeo-color-accent-subtle)',
    danger: 'border border-(color:--studeo-color-danger) bg-(color:--studeo-color-danger) text-(color:--studeo-color-danger-foreground) hover:bg-[color-mix(in_oklab,var(--studeo-color-danger)_88%,var(--studeo-color-danger-foreground))]',
    ghost: 'text-(color:--studeo-color-text) hover:bg-(color:--studeo-color-accent-subtle)',
};

const sizes = {
    sm: 'h-7 px-2',
    md: 'h-9 px-3',
    lg: 'h-11 px-4',
};

const base = [
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none cursor-pointer',
    'rounded-(--studeo-radius-control) text-sm font-medium',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)',
    'disabled:cursor-not-allowed disabled:border-(color:--studeo-color-border) disabled:bg-(color:--studeo-color-border) disabled:text-(color:--studeo-color-text-muted)',
];

/** A part is shown when its slot is given or its prop names an icon. */
function isGiven(slot: unknown, name?: string): boolean {
    return slot !== undefined || (typeof name === 'string' && name !== '');
}

function hasIcon(): boolean {
    return isGiven(slots.icon, props.icon);
}

function hasTrailingIcon(): boolean {
    return isGiven(slots['icon-trailing'], props.iconTrailing);
}
</script>

<template>
    <button
        data-studeo-button
        :type="loading ? 'button' : type"
        :disabled="disabled"
        :aria-busy="loading ? 'true' : undefined"
        :aria-disabled="loading ? 'true' : undefined"
        :data-studeo-loading="loading ? '' : undefined"
        :data-studeo-disabled="disabled ? '' : undefined"
        :class="[base, { 'pointer-events-none': loading }, variants[variant], sizes[size]]"
    >
        <span
            v-if="loading"
            data-studeo-button-spinner
            class="inline-flex shrink-0 items-center"
        >
            <StudeoSpinner :size="size" />
        </span>
        <span
            v-else-if="hasIcon()"
            data-studeo-button-icon
            class="inline-flex shrink-0 items-center"
        >
            <slot name="icon">
                <StudeoIcon
                    :name="icon ?? ''"
                    :size="size"
                />
            </slot>
        </span>
        <slot />
        <span
            v-if="hasTrailingIcon()"
            data-studeo-button-icon-trailing
            class="inline-flex shrink-0 items-center"
        >
            <slot name="icon-trailing">
                <StudeoIcon
                    :name="iconTrailing ?? ''"
                    :size="size"
                />
            </slot>
        </span>
    </button>
</template>
