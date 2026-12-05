<script setup lang="ts">
import { computed } from 'vue';
import { isSafeUrl } from './safeUrl';

const props = withDefaults(
    defineProps<{
        name: string;
        src?: string;
        srcset?: string;
        size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
        shape?: 'circle' | 'square';
        decorative?: boolean;
    }>(),
    { src: undefined, srcset: undefined, size: 'md', shape: 'circle', decorative: false },
);

const ROOT = 'relative inline-flex shrink-0 items-center justify-center overflow-hidden select-none font-semibold bg-(color:--studeo-color-accent) text-(color:--studeo-color-accent-foreground)';

const sizes = {
    xs: 'size-6 text-xs',
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-16 text-xl',
    xl: 'size-24 text-3xl',
};

const shapes = {
    circle: 'rounded-(--studeo-radius-pill)',
    square: 'rounded-(--studeo-radius-control)',
};

/** The first letter of the first word and of the last word of the name, in capitals; a name of one word has one letter. */
const initials = computed(() => {
    const words = props.name.trim().split(/\s+/u).filter((word) => word !== '');
    const letters = [words[0], words.length > 1 ? words[words.length - 1] : ''].map((word) => [...(word ?? '')][0] ?? '');

    return letters.join('').toUpperCase();
});

/** A picture is shown when there is an address that may be used. */
function isPicture(src?: string): boolean {
    return typeof src === 'string' && src !== '' && isSafeUrl(src);
}

const picture = computed(() => isPicture(props.src));
</script>

<template>
    <span
        data-studeo-avatar
        :role="decorative ? undefined : 'img'"
        :aria-label="decorative ? undefined : name"
        :aria-hidden="decorative ? 'true' : undefined"
        :class="[ROOT, sizes[size] ?? sizes.md, shapes[shape] ?? shapes.circle]"
    >
        <span
            data-studeo-avatar-initials
            aria-hidden="true"
        >{{ initials }}</span>
        <img
            v-if="picture"
            data-studeo-avatar-image
            :src="src"
            :srcset="srcset"
            alt=""
            class="absolute inset-0 size-full object-cover"
        >
    </span>
</template>
