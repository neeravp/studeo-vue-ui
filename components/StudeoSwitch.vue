<script setup lang="ts">
import { ref, watch } from 'vue';
import StudeoError from './StudeoError.vue';
import StudeoLabel from './StudeoLabel.vue';
import { CONTROL, HINT, ROOT, ROW, isFilled, useChoice } from './choice';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{ modelValue?: boolean; label?: string; hint?: string; error?: string; checked?: boolean; disabled?: boolean; loading?: boolean; controlClass?: string }>(),
    { modelValue: undefined, label: undefined, hint: undefined, error: undefined, checked: false, disabled: false, loading: false, controlClass: undefined },
);
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; 'update:checked': [value: boolean] }>();

// The control writes these itself: the author's value of any of them is not passed on.
const { attrs, id, invalid, describedBy, controlAttributes } = useChoice('switch', props, ['class', 'id', 'aria-invalid', 'aria-describedby', 'aria-busy']);

const on = ref(props.modelValue ?? props.checked);

const TRACK = [
    'block h-5 w-10 rounded-(--studeo-radius-pill)',
    'bg-(color:--studeo-color-border-strong) peer-checked:bg-(color:--studeo-color-accent)',
    'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(color:--studeo-color-focus-ring)',
    'peer-disabled:opacity-50',
];

const THUMB = [
    'pointer-events-none absolute inset-y-0 left-0 size-5 rounded-(--studeo-radius-pill) border-2 border-transparent bg-clip-padding',
    'bg-(color:--studeo-color-surface) peer-checked:translate-x-5',
    'peer-disabled:opacity-50',
];

watch(() => props.checked, (value) => (on.value = value));
watch(() => props.modelValue, (value) => (on.value = value ?? on.value));

/** A switch that is loading must not change by any route: the click that the Space key makes is cancelled too. */
function guard(event: Event): void {
    if (props.loading) {
        event.preventDefault();
    }
}

function change(event: Event): void {
    on.value = (event.target as HTMLInputElement).checked;
    emit('update:modelValue', on.value);
    emit('update:checked', on.value);
}
</script>

<template>
    <div
        data-studeo-switch
        :data-studeo-checked="on ? '' : undefined"
        :data-studeo-invalid="invalid ? '' : undefined"
        :data-studeo-disabled="disabled ? '' : undefined"
        :data-studeo-loading="loading ? '' : undefined"
        :class="[ROOT, attrs.class]"
        @click="guard"
    >
        <div :class="ROW">
            <span class="relative inline-flex shrink-0">
                <input
                    :id="id"
                    type="checkbox"
                    role="switch"
                    data-studeo-switch-control
                    :checked="on"
                    :disabled="disabled"
                    :aria-busy="loading ? 'true' : undefined"
                    :aria-invalid="invalid ? 'true' : undefined"
                    :aria-describedby="describedBy === '' ? undefined : describedBy"
                    v-bind="controlAttributes()"
                    :class="[CONTROL, loading ? 'pointer-events-none' : '', controlClass]"
                    @change="change"
                >
                <span
                    data-studeo-switch-track
                    aria-hidden="true"
                    :class="[TRACK, invalid ? 'outline-2 outline-(color:--studeo-color-danger-text)' : '']"
                />
                <span
                    data-studeo-switch-thumb
                    aria-hidden="true"
                    :class="THUMB"
                />
            </span>
            <div
                data-studeo-switch-label
                class="flex flex-col"
            >
                <StudeoLabel :for="id">
                    <template v-if="isFilled(label)">
                        {{ label }}
                    </template>
                    <slot v-else />
                </StudeoLabel>
                <p
                    v-if="isFilled(hint)"
                    :id="`${id}-hint`"
                    :class="HINT"
                >
                    {{ hint }}
                </p>
            </div>
        </div>
        <div
            v-if="invalid"
            :id="`${id}-error`"
            data-studeo-switch-error
        >
            <StudeoError>{{ error }}</StudeoError>
        </div>
    </div>
</template>
