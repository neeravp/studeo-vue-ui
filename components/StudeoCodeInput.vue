<script setup lang="ts">
import { computed, mergeProps } from 'vue';
import StudeoError from './StudeoError.vue';
import StudeoLabel from './StudeoLabel.vue';
import { HINT, isFilled, textModel, useChoice } from './choice';

defineOptions({ inheritAttrs: false, studeoControl: true });

const props = withDefaults(
    defineProps<{ modelValue?: string; length?: number; kind?: 'numeric' | 'alphanumeric'; label?: string; hint?: string; error?: string; disabled?: boolean; loading?: boolean; controlClass?: string }>(),
    { modelValue: undefined, length: 6, kind: 'numeric', label: undefined, hint: undefined, error: undefined, disabled: false, loading: false, controlClass: undefined },
);
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

// The control writes these itself: the author's value of any of them is not passed on.
const { attrs, id, invalid, controlInvalid, describedBy, controlAttributes } = useChoice('code', props, ['class', 'id', 'aria-invalid', 'aria-describedby', 'aria-busy']);

const ROOT = 'flex flex-col gap-2';

const CONTROL = [
    'self-start h-11 w-[calc(var(--studeo-code-length,6)*2ch+--spacing(6))] px-3 py-0 border-0 rounded-(--studeo-radius-control)',
    'bg-(color:--studeo-color-field) text-(color:--studeo-color-text)',
    'font-(family-name:--studeo-font-family-mono) text-lg tracking-[1ch]',
    'bg-size-[2ch_2px] bg-left-bottom bg-repeat-x bg-origin-content bg-clip-content',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)',
    'disabled:cursor-not-allowed disabled:text-(color:--studeo-color-text-muted)',
];

const UNDERLINE = {
    invalid: 'bg-[linear-gradient(to_right,var(--studeo-color-danger-text)_0_1ch,transparent_1ch)]',
    valid: 'bg-[linear-gradient(to_right,var(--studeo-color-border-strong)_0_1ch,transparent_1ch)]',
};

const model = textModel(() => props.modelValue, (value) => emit('update:modelValue', value));
const characters = computed(() => Math.max(1, Math.trunc(props.length)));

/** What a code needs of its element; an attribute of the author with the same name wins, and the listeners of the author and of the model are both kept. */
function defaults(): Record<string, unknown> {
    const numeric = props.kind !== 'alphanumeric';

    return {
        type: 'text',
        inputmode: numeric ? 'numeric' : 'text',
        autocomplete: 'one-time-code',
        maxlength: characters.value,
        size: characters.value,
        pattern: numeric ? '[0-9]*' : undefined,
        spellcheck: 'false',
    };
}

function controlProps(): Record<string, unknown> {
    return mergeProps(defaults(), controlAttributes(), model());
}

function controlClasses(): unknown[] {
    return [CONTROL, controlInvalid.value ? UNDERLINE.invalid : UNDERLINE.valid, props.controlClass];
}
</script>

<template>
    <div
        data-studeo-code-input
        :style="{ '--studeo-code-length': characters }"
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
        <input
            :id="id"
            data-studeo-code-input-control
            :disabled="disabled"
            :readonly="loading"
            :aria-busy="loading ? 'true' : undefined"
            :aria-invalid="controlInvalid ? 'true' : undefined"
            :aria-describedby="describedBy === '' ? undefined : describedBy"
            v-bind="controlProps()"
            :class="controlClasses()"
        >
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
            data-studeo-code-input-error
        >
            <StudeoError>{{ error }}</StudeoError>
        </div>
    </div>
</template>
