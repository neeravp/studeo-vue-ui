<script setup lang="ts">
import { onMounted, ref, useTemplateRef, watch } from 'vue';
import StudeoError from './StudeoError.vue';
import StudeoIcon from './StudeoIcon.vue';
import StudeoLabel from './StudeoLabel.vue';
import { CONTROL, HINT, ROOT, ROW, isFilled, useChoice } from './choice';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{ modelValue?: boolean; label?: string; hint?: string; error?: string; checked?: boolean; indeterminate?: boolean; disabled?: boolean; controlClass?: string }>(),
    { modelValue: undefined, label: undefined, hint: undefined, error: undefined, checked: false, indeterminate: false, disabled: false, controlClass: undefined },
);
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; 'update:checked': [value: boolean]; 'update:indeterminate': [value: boolean] }>();

// The control writes these itself: the author's value of any of them is not passed on.
const { attrs, id, invalid, describedBy, controlAttributes } = useChoice('checkbox', props, ['class', 'id', 'aria-checked', 'aria-invalid', 'aria-describedby']);

const control = useTemplateRef<HTMLInputElement>('control');
const on = ref(props.modelValue ?? props.checked);
const mixed = ref(props.indeterminate);

const BOX = [
    'block size-4 rounded-(--studeo-radius-control) border-2',
    'border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-surface)',
    'peer-checked:border-(color:--studeo-color-accent) peer-checked:bg-(color:--studeo-color-accent)',
    'peer-indeterminate:border-(color:--studeo-color-accent) peer-indeterminate:bg-(color:--studeo-color-accent)',
    'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(color:--studeo-color-focus-ring)',
    'peer-disabled:opacity-50',
];

const MARK = 'pointer-events-none absolute inset-0 invisible peer-disabled:opacity-50 text-(color:--studeo-color-accent-foreground)';

watch(() => props.checked, (value) => (on.value = value));
watch(() => props.modelValue, (value) => (on.value = value ?? on.value));
watch(() => props.indeterminate, (value) => (mixed.value = value));
watch(mixed, showMixed);
onMounted(showMixed);

/** The mixed state of a native checkbox is a property of the element, never an attribute. */
function showMixed(): void {
    if (control.value !== null) {
        control.value.indeterminate = mixed.value;
    }
}

function change(event: Event): void {
    on.value = (event.target as HTMLInputElement).checked;
    mixed.value = false;
    emit('update:modelValue', on.value);
    emit('update:checked', on.value);
    emit('update:indeterminate', false);
}
</script>

<template>
    <div
        data-studeo-checkbox
        :data-studeo-checked="on ? '' : undefined"
        :data-studeo-indeterminate="mixed ? '' : undefined"
        :data-studeo-invalid="invalid ? '' : undefined"
        :data-studeo-disabled="disabled ? '' : undefined"
        :class="[ROOT, attrs.class]"
    >
        <div :class="ROW">
            <span class="relative inline-flex shrink-0">
                <input
                    :id="id"
                    ref="control"
                    type="checkbox"
                    data-studeo-checkbox-control
                    :checked="on"
                    :disabled="disabled"
                    :aria-checked="mixed ? 'mixed' : undefined"
                    :aria-invalid="invalid ? 'true' : undefined"
                    :aria-describedby="describedBy === '' ? undefined : describedBy"
                    v-bind="controlAttributes()"
                    :class="[CONTROL, controlClass]"
                    @change="change"
                >
                <span
                    data-studeo-checkbox-box
                    aria-hidden="true"
                    :class="[BOX, invalid ? 'border-(color:--studeo-color-danger-text)' : '']"
                />
                <StudeoIcon
                    name="check"
                    :class="[MARK, 'peer-checked:visible peer-indeterminate:invisible']"
                />
                <StudeoIcon
                    name="minus"
                    :class="[MARK, 'peer-indeterminate:visible']"
                />
            </span>
            <div
                data-studeo-checkbox-label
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
            data-studeo-checkbox-error
        >
            <StudeoError>{{ error }}</StudeoError>
        </div>
    </div>
</template>
