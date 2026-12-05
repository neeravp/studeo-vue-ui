<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import CropControls from './crop/CropControls.vue';
import CropProgress from './crop/CropProgress.vue';
import StudeoError from './StudeoError.vue';
import StudeoFileInput from './StudeoFileInput.vue';
import { isFilled, useChoice } from './choice';
import { dragPicture, keyOnStage, pressOnStage, releasePointer, scaleBy, wheelPicture, type Pointers } from './cropControls';
import { cropState, releaseBitmap, zoomView } from './cropper';
import { chooseAnother, chosenPicture, cropPicture, layoutStage, type Flow } from './cropFlow';
import { isLoading } from './fileHolding';
import { boxes, DIM, DIMS, paintPicture, pixelRatio, STAGE } from './cropStage';
import { useMessages } from './messages';

defineOptions({ inheritAttrs: false, studeoControl: true });

const props = withDefaults(
    defineProps<{
        modelValue?: File | null;
        outputWidth: number;
        outputHeight: number;
        type?: 'jpeg' | 'png';
        quality?: number;
        maxZoom?: number;
        accept?: string;
        maxSize?: number;
        name?: string;
        label?: string;
        hint?: string;
        error?: string;
        progress?: number;
        disabled?: boolean;
        controlClass?: string;
        stageClass?: string;
    }>(),
    {
        modelValue: undefined, type: 'jpeg', quality: 92, maxZoom: 4, accept: 'image/jpeg,image/png,image/webp,image/gif', maxSize: undefined, name: undefined, label: undefined,
        hint: undefined, error: undefined, progress: undefined, disabled: false, controlClass: undefined, stageClass: undefined,
    },
);

const emit = defineEmits<{ 'update:modelValue': [value: File | null] }>();
const message = useMessages();
const { attrs, id, controlAttributes } = useChoice('image-crop', props, ['class', 'id', 'name', 'accept', 'multiple']);
const crop = cropState();
const pointers: Pointers = new Map();
const live = ref(false);
const stage = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);
const result = ref<HTMLInputElement | null>(null);
const chooser = ref<{ clear(): void; unwelcome: boolean } | null>(null);
const chooserBox = ref<HTMLElement | null>(null);
const flow: Flow = {
    crop,
    settings: () => ({ output: { width: props.outputWidth, height: props.outputHeight }, maxZoom: props.maxZoom, kind: props.type, quality: props.quality, disabled: props.disabled }),
    parts: { stage: () => stage.value, result: () => result.value as HTMLInputElement, chooser: () => chooser.value, zone: () => chooserBox.value?.querySelector<HTMLElement>('[data-studeo-file-input-zone]') ?? null },
    message,
    emitFile: (file) => emit('update:modelValue', file),
};
let observer: ResizeObserver | null = null;
let frameRequest = 0;

const styles = computed(() => boxes(crop.layout));
const invalid = computed(() => isInvalid());
const loading = computed(() => isLoading(props.progress));
const zoomText = computed(() => `${Math.round(crop.view.zoom * 100)}%`);

function isInvalid(): boolean {
    return isFilled(props.error) || crop.error !== null || chooser.value?.unwelcome === true;
}

/** Whether the picture can be moved: there is one, and the control is not disabled. */
function isLive(): boolean {
    return !props.disabled && crop.bitmap !== null;
}

function canPaint(): boolean {
    return canvas.value !== null && crop.bitmap !== null;
}

function paint(): void {
    frameRequest = 0;

    if (canPaint()) {
        paintPicture(canvas.value as HTMLCanvasElement, crop.bitmap as ImageBitmap, crop.source, crop.layout, crop.view);
    }
}

function schedulePaint(): void {
    frameRequest = frameRequest === 0 ? requestAnimationFrame(paint) : frameRequest;
}

watch(() => [crop.bitmap, crop.view.zoom, crop.view.cx, crop.view.cy, crop.layout.stageWidth, crop.layout.stageHeight], schedulePaint, { flush: 'post' });

onMounted(() => {
    live.value = true;
    observer = new ResizeObserver(() => layoutStage(flow));
    observer.observe(stage.value as HTMLElement);
});

onBeforeUnmount(() => {
    observer?.disconnect();
    cancelAnimationFrame(frameRequest);
    releaseBitmap(crop);
});

const key = (event: KeyboardEvent): void => keyOnStage(crop, event, isLive(), () => cropPicture(flow));
const down = (event: PointerEvent): void => pressOnStage(pointers, event, isLive());

/** A handler that does its work only while the picture can be moved. */
function whenLive<E extends Event>(work: (event: E) => void): (event: E) => void {
    return (event) => (isLive() ? work(event) : undefined);
}

const drag = whenLive((event: PointerEvent) => dragPicture(crop, pointers, event));
const wheel = whenLive((event: WheelEvent) => wheelPicture(crop, event));
const zoomTo = whenLive((event: Event) => zoomView(crop, (event.target as HTMLInputElement).valueAsNumber, 0, 0));
const zoomBy = (factor: number): void => (isLive() ? scaleBy(crop, factor) : undefined);
</script>

<template>
    <div
        data-studeo-image-crop
        :aria-busy="crop.busy ? 'true' : 'false'"
        :data-studeo-invalid="invalid ? '' : undefined"
        :data-studeo-disabled="disabled ? '' : undefined"
        :data-studeo-loading="loading ? '' : undefined"
        :data-text-done="message('image-crop.done')"
        :data-text-unreadable="message('image-crop.unreadable')"
        :class="['group/crop flex flex-col gap-3 text-(color:--studeo-color-text) text-base', attrs.class]"
        @change="chosenPicture(flow, $event)"
    >
        <div
            ref="chooserBox"
            data-studeo-image-crop-file
            :hidden="!live || crop.shown"
        >
            <StudeoFileInput
                ref="chooser"
                v-bind="{ label, hint, error, accept, maxSize, disabled }"
            >
                {{ message('image-crop.choose') }}
            </StudeoFileInput>
        </div>
        <div
            ref="stage"
            data-studeo-image-crop-stage
            :hidden="!crop.shown"
            role="group"
            :tabindex="disabled ? -1 : 0"
            :aria-label="message('image-crop.stage')"
            :aria-describedby="`${id}-keys`"
            :style="{ height: `${crop.layout.stageHeight}px` }"
            :class="[STAGE, stageClass]"
            @keydown="key"
            @pointerdown="down"
            @pointermove="drag"
            @pointerup="releasePointer(pointers, $event)"
            @pointercancel="releasePointer(pointers, $event)"
            @wheel.prevent="wheel"
        >
            <canvas
                ref="canvas"
                aria-hidden="true"
                class="absolute inset-0 block h-full w-full"
                :width="Math.round(crop.layout.stageWidth * pixelRatio())"
                :height="Math.round(crop.layout.stageHeight * pixelRatio())"
            />
            <div
                v-for="side in DIMS"
                :key="side"
                :class="DIM"
                :style="styles[side]"
            />
            <div
                data-frame
                class="pointer-events-none absolute border-2 border-(color:--studeo-color-surface)"
                :style="styles.frame"
            />
        </div>
        <p
            :id="`${id}-keys`"
            class="sr-only"
        >
            {{ message('image-crop.keys') }}
        </p>
        <CropControls
            :shown="crop.shown"
            :disabled="disabled"
            :loading="loading"
            :limit="crop.limit"
            :zoom="crop.view.zoom"
            :zoom-text="zoomText"
            @zoom-in="zoomBy(1.1)"
            @zoom-out="zoomBy(1 / 1.1)"
            @zoom-to="zoomTo"
            @crop="cropPicture(flow)"
            @change="chooseAnother(flow)"
        />
        <CropProgress
            v-if="progress !== undefined"
            :percent="Math.min(100, Math.max(0, Math.round(progress)))"
        />
        <p
            data-studeo-image-crop-status
            role="status"
            class="min-h-5 text-sm text-(color:--studeo-color-text-muted)"
        >
            {{ crop.status }}
        </p>
        <div
            v-if="crop.error !== null"
            data-studeo-image-crop-error
        >
            <StudeoError>{{ crop.error }}</StudeoError>
        </div>
        <input
            :id="id"
            ref="result"
            data-studeo-image-crop-control
            type="file"
            :name="name"
            :accept="accept"
            :disabled="disabled"
            :hidden="live"
            v-bind="controlAttributes()"
            :class="controlClass"
        >
    </div>
</template>
