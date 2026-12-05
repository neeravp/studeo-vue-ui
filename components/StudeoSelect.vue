<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import StudeoError from './StudeoError.vue';
import StudeoIcon from './StudeoIcon.vue';
import StudeoLabel from './StudeoLabel.vue';
import { HINT, ROOT, isFilled, useChoice } from './choice';

defineOptions({ inheritAttrs: false, studeoControl: true });

type Option = string | number | { value: string | number; label: string | number };

const props = withDefaults(
    defineProps<{
        variant?: 'outline' | 'filled';
        size?: 'sm' | 'md' | 'lg';
        modelValue?: string | number;
        options: Option[];
        value?: string | number;
        placeholder?: string;
        label?: string;
        hint?: string;
        error?: string;
        disabled?: boolean;
        loading?: boolean;
        controlClass?: string;
    }>(),
    { modelValue: undefined, variant: 'outline', size: 'md', value: undefined, placeholder: undefined, label: undefined, hint: undefined, error: undefined, disabled: false, loading: false, controlClass: undefined },
);
const emit = defineEmits<{ 'update:modelValue': [value: string]; 'update:value': [value: string] }>();

// The control writes these itself: the author's value of any of them is not passed on.
const { attrs, id, invalid, controlInvalid, describedBy, controlAttributes } = useChoice('select', props, ['class', 'id', 'aria-invalid', 'aria-describedby', 'aria-busy']);

const chosen = ref(asText(props.modelValue ?? props.value));

const CONTROL = [
    'w-full min-w-0 appearance-none py-0 rounded-(--studeo-radius-control) text-inherit',
    'text-(color:--studeo-color-text) text-base',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)',
    'disabled:cursor-not-allowed disabled:text-(color:--studeo-color-text-muted) aria-invalid:border-2 aria-invalid:border-(color:--studeo-color-danger-text)',
    'pl-3 pr-10',
];

const variants = {
    outline: 'border border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-field) hover:border-(color:--studeo-color-text-muted)',
    filled: 'border border-transparent bg-(color:--studeo-color-surface)',
};

const sizes = {
    sm: 'h-7',
    md: 'h-9',
    lg: 'h-11',
};

const items = computed(() => props.options.map(toItem));

watch(() => props.value, (value) => (chosen.value = asText(value)));
watch(() => props.modelValue, (value) => (chosen.value = asText(value) ?? chosen.value));

function asText(value?: string | number): string | null {
    return value === undefined ? null : String(value);
}

/** An option is a text or a number, which is its own label, or an object with a value and a label. */
function toItem(option: Option): { value: string; label: string } {
    return typeof option === 'object' ? { value: String(option.value), label: String(option.label) } : { value: String(option), label: String(option) };
}

function isChosen(value: string): boolean {
    return chosen.value !== null && value === chosen.value;
}

function controlClasses(): unknown[] {
    return [CONTROL, props.loading ? 'cursor-progress motion-safe:animate-pulse' : '', variants[props.variant], sizes[props.size], props.controlClass];
}

function change(event: Event): void {
    chosen.value = (event.target as HTMLSelectElement).value;
    emit('update:modelValue', chosen.value);
    emit('update:value', chosen.value);
}
</script>

<template>
    <div
        data-studeo-select
        :data-studeo-invalid="invalid ? '' : undefined"
        :data-studeo-disabled="disabled ? '' : undefined"
        :data-studeo-loading="loading ? '' : undefined"
        :class="[ROOT, attrs.class]"
    >
        <StudeoLabel
            v-if="isFilled(label)"
            :for="id"
        >
            {{ label }}
        </StudeoLabel>
        <div class="relative flex items-center">
            <select
                :id="id"
                data-studeo-select-control
                :disabled="disabled"
                :aria-busy="loading ? 'true' : undefined"
                :aria-invalid="controlInvalid ? 'true' : undefined"
                :aria-describedby="describedBy === '' ? undefined : describedBy"
                v-bind="controlAttributes()"
                :class="controlClasses()"
                @change="change"
            >
                <option
                    v-if="isFilled(placeholder)"
                    value=""
                    disabled
                    hidden
                    :selected="chosen === null"
                >
                    {{ placeholder }}
                </option>
                <option
                    v-for="item in items"
                    :key="item.value"
                    :value="item.value"
                    :selected="isChosen(item.value)"
                >
                    {{ item.label }}
                </option>
            </select>
            <span
                data-studeo-select-chevron
                class="pointer-events-none absolute right-3 inline-flex items-center text-(color:--studeo-color-text-muted)"
            >
                <StudeoIcon
                    name="chevron-down"
                    :size="size"
                />
            </span>
        </div>
        <p
            v-if="isFilled(hint)"
            :id="`${id}-hint`"
            :class="HINT"
        >
            {{ hint }}
        </p>
        <div
            v-if="invalid"
            :id="`${id}-error`"
            data-studeo-select-error
        >
            <StudeoError>{{ error }}</StudeoError>
        </div>
    </div>
</template>
