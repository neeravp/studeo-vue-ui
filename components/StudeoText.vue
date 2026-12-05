<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'default' | 'muted'; size?: 'sm' | 'md' | 'lg' }>(), { variant: 'default', size: 'md' });

const variants: Record<string, string> = {
    default: 'text-(color:--studeo-color-text)',
    muted: 'text-(color:--studeo-color-text-muted)',
};

const sizes: Record<string, string> = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
};
</script>

<template>
    <p
        data-studeo-text
        :class="['leading-normal', variants[variant] ?? '', sizes[size] ?? '']"
    >
        <slot />
    </p>
</template>
