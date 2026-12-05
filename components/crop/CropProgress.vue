<script setup lang="ts">
import { useMessages } from '../messages';

/** The bar that shows how far the sending of the file that was made has come, from 0 to 100. */
defineProps<{ percent: number }>();

const message = useMessages();
</script>

<template>
    <div
        data-progress
        role="progressbar"
        :aria-label="message('image-crop.progress')"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="percent"
        class="h-2 overflow-hidden rounded-(--studeo-radius-control) bg-(color:--studeo-color-border)"
    >
        <div
            class="h-full bg-(color:--studeo-color-accent)"
            :style="{ width: `${percent}%` }"
        />
    </div>
</template>
