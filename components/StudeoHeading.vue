<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{ level?: number | string | null; size?: 'sm' | 'md' | 'lg' | 'xl' }>(), { level: 2, size: 'md' });

const BASE = 'text-(color:--studeo-color-text) font-semibold leading-tight';

const sizes: Record<string, string> = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
    xl: 'text-2xl',
};

function isLevel(level: number): boolean {
    return level >= 1 && level <= 6;
}

/** The element comes from the level, one to six; any other value is level two, and a value is never written into the tag. */
function tagOf(value: unknown): string {
    const level = Math.trunc(Number(value));

    return `h${isLevel(level) ? level : 2}`;
}

const tag = computed(() => tagOf(props.level));
</script>

<template>
    <component
        :is="tag"
        data-studeo-heading
        :class="[BASE, sizes[size] ?? '']"
    >
        <slot />
    </component>
</template>
