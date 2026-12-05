<script setup lang="ts">
import { computed } from 'vue';
import { hasLabel } from './labelled';

const props = withDefaults(defineProps<{ size?: 'sm' | 'md' | 'lg'; label?: string }>(), { size: 'md', label: undefined });

const sizes = {
    sm: 'size-3.5',
    md: 'size-4',
    lg: 'size-5',
};

const labelled = computed(() => hasLabel(props.label));
</script>

<template>
    <svg
        data-studeo-spinner
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="3"
        :role="labelled ? 'status' : undefined"
        :aria-label="labelled ? label : undefined"
        :aria-hidden="labelled ? undefined : 'true'"
        :class="['shrink-0 motion-safe:animate-spin', sizes[size]]"
    >
        <circle
            cx="12"
            cy="12"
            r="9"
            opacity="0.25"
        />
        <path
            d="M12 3a9 9 0 0 1 9 9"
            stroke-linecap="round"
            opacity="0.75"
        />
    </svg>
</template>
