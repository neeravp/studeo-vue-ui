<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import StudeoAvatar from './StudeoAvatar.vue';
import StudeoButton from './StudeoButton.vue';
import StudeoImageCrop from './StudeoImageCrop.vue';
import { isFilled } from './choice';
import { isLoading } from './fileHolding';
import { useMessages } from './messages';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        modelValue?: File | null;
        name: string;
        src?: string;
        srcset?: string;
        outputWidth: number;
        outputHeight: number;
        accept?: string;
        maxSize?: number;
        error?: string;
        progress?: number;
        removable?: boolean;
        disabled?: boolean;
        controlClass?: string;
        currentClass?: string;
        cropClass?: string;
    }>(),
    {
        modelValue: undefined, src: undefined, srcset: undefined, accept: 'image/jpeg,image/png,image/webp,image/gif', maxSize: undefined, error: undefined, progress: undefined,
        removable: false, disabled: false, controlClass: undefined, currentClass: undefined, cropClass: undefined,
    },
);

const emit = defineEmits<{ 'update:modelValue': [value: File | null]; remove: [] }>();
const message = useMessages();
const attrs = useAttrs();
const loading = computed(() => isLoading(props.progress));
const cropAttributes = computed(() => Object.fromEntries(Object.entries(attrs).filter(([name]) => name !== 'class')));

/** Tells the host that the user asked for the picture to go: by the event of the component and by an event that bubbles from the button. */
function remove(event: Event): void {
    (event.currentTarget as HTMLElement).dispatchEvent(new CustomEvent('studeo-avatar-upload-remove', { bubbles: true }));
    emit('remove');
}
</script>

<template>
    <div
        data-studeo-avatar-upload
        :data-studeo-invalid="isFilled(error) ? '' : undefined"
        :data-studeo-disabled="disabled ? '' : undefined"
        :data-studeo-loading="loading ? '' : undefined"
        :class="['flex flex-col items-start gap-4 text-(color:--studeo-color-text) text-base sm:flex-row', attrs.class]"
    >
        <div
            data-studeo-avatar-upload-current
            :class="['flex shrink-0 flex-col items-center gap-2', currentClass]"
        >
            <StudeoAvatar
                :name="name"
                :src="src"
                :srcset="srcset"
                size="xl"
            />
            <StudeoButton
                v-if="removable"
                data-studeo-avatar-upload-remove
                variant="ghost"
                size="sm"
                :disabled="disabled || loading"
                @click="remove"
            >
                {{ message('avatar-upload.remove') }}
            </StudeoButton>
        </div>
        <StudeoImageCrop
            :model-value="modelValue"
            data-studeo-avatar-upload-control
            :output-width="outputWidth"
            :output-height="outputHeight"
            :accept="accept"
            :max-size="maxSize"
            :error="error"
            :progress="progress"
            :disabled="disabled"
            :control-class="controlClass"
            v-bind="cropAttributes"
            :class="['min-w-0 flex-1', cropClass]"
            @update:model-value="emit('update:modelValue', $event)"
        />
    </div>
</template>
