<script setup lang="ts">
import StudeoButton from '../StudeoButton.vue';
import StudeoIcon from '../StudeoIcon.vue';
import { useMessages } from '../messages';

/** The zoom slider with its two buttons, and the buttons that keep the part inside the frame or choose another picture: the lower part of an image crop. */
defineProps<{ shown: boolean; disabled: boolean; loading: boolean; limit: number; zoom: number; zoomText: string }>();
defineEmits<{ zoomIn: []; zoomOut: []; zoomTo: [event: Event]; crop: []; change: [] }>();

const message = useMessages();
</script>

<template>
    <div
        :hidden="!shown"
        class="flex items-center gap-2"
    >
        <StudeoButton
            data-studeo-image-crop-zoom-out
            variant="ghost"
            size="sm"
            :disabled="disabled"
            :aria-label="message('image-crop.zoom-out')"
            @click="$emit('zoomOut')"
        >
            <StudeoIcon
                name="minus"
                size="sm"
            />
        </StudeoButton>
        <input
            data-studeo-image-crop-zoom
            type="range"
            min="1"
            :max="limit"
            step="0.01"
            :value="zoom"
            :aria-label="message('image-crop.zoom')"
            :aria-valuetext="zoomText"
            :disabled="disabled"
            class="min-w-0 flex-1 cursor-pointer accent-(color:--studeo-color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)"
            @input="$emit('zoomTo', $event)"
        >
        <StudeoButton
            data-studeo-image-crop-zoom-in
            variant="ghost"
            size="sm"
            :disabled="disabled"
            :aria-label="message('image-crop.zoom-in')"
            @click="$emit('zoomIn')"
        >
            <StudeoIcon
                name="plus"
                size="sm"
            />
        </StudeoButton>
    </div>
    <div
        :hidden="!shown"
        class="flex flex-wrap items-center gap-2"
    >
        <StudeoButton
            data-studeo-image-crop-submit
            variant="primary"
            :disabled="disabled || loading"
            @click="$emit('crop')"
        >
            {{ message('image-crop.submit') }}
        </StudeoButton>
        <StudeoButton
            data-studeo-image-crop-change
            variant="ghost"
            :disabled="disabled || loading"
            @click="$emit('change')"
        >
            {{ message('image-crop.change') }}
        </StudeoButton>
    </div>
</template>
