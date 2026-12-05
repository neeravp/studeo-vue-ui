<script setup lang="ts">
import { computed } from 'vue';
import { icons } from './icons';
import { hasLabel } from './labelled';

const props = withDefaults(defineProps<{ name: string; size?: 'sm' | 'md' | 'lg'; label?: string }>(), { size: 'md', label: undefined });

const sizes = {
    sm: 'size-3.5',
    md: 'size-4',
    lg: 'size-5',
};

const paths = computed(() => icons[props.name] ?? fail(props.name));
const labelled = computed(() => hasLabel(props.label));

function fail(name: string): never {
    throw new Error(`The icon [${name}] is not an icon of the specification.`);
}
</script>

<template>
    <svg
        data-studeo-icon
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke-width="1.5"
        stroke="currentColor"
        :role="labelled ? 'img' : undefined"
        :aria-label="labelled ? label : undefined"
        :aria-hidden="labelled ? undefined : 'true'"
        :class="['shrink-0', sizes[size]]"
    >
        <path
            v-for="data in paths"
            :key="data"
            stroke-linecap="round"
            stroke-linejoin="round"
            :d="data"
        />
    </svg>
</template>
