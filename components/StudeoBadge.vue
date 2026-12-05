<script setup lang="ts">
import { useSlots } from 'vue';
import StudeoIcon from './StudeoIcon.vue';

withDefaults(
    defineProps<{
        variant?: 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';
        size?: 'sm' | 'md';
        icon?: string;
        dot?: boolean;
    }>(),
    { variant: 'neutral', size: 'md', icon: undefined, dot: false },
);

const slots = useSlots();

const ROOT = 'inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium rounded-(--studeo-radius-pill)';

const variants = {
    neutral: 'bg-(color:--studeo-color-field) text-(color:--studeo-color-text-muted)',
    accent: 'bg-(color:--studeo-color-accent-subtle) text-(color:--studeo-color-accent-text)',
    info: 'bg-(color:--studeo-color-info-subtle) text-(color:--studeo-color-info-text)',
    success: 'bg-(color:--studeo-color-success-subtle) text-(color:--studeo-color-success-text)',
    warning: 'bg-(color:--studeo-color-warning-subtle) text-(color:--studeo-color-warning-text)',
    danger: 'bg-(color:--studeo-color-danger-subtle) text-(color:--studeo-color-danger-text)',
};

const sizes = {
    sm: 'h-5 px-2 text-xs',
    md: 'h-6 px-2.5 text-sm',
};
</script>

<template>
    <span
        data-studeo-badge
        :class="[ROOT, variants[variant] ?? variants.neutral, sizes[size] ?? sizes.md]"
    >
        <span
            v-if="dot"
            data-studeo-badge-dot
            aria-hidden="true"
            class="size-1.5 rounded-(--studeo-radius-pill) bg-current"
        />
        <span
            v-if="slots.icon !== undefined || (icon !== undefined && icon !== '')"
            data-studeo-badge-icon
            class="inline-flex items-center"
        >
            <slot name="icon">
                <StudeoIcon
                    :name="icon ?? ''"
                    size="sm"
                />
            </slot>
        </span>
        <slot />
    </span>
</template>
