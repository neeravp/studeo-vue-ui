<script setup lang="ts">
import { computed, mergeProps, ref, useSlots, type VNode } from 'vue';
import StudeoError from './StudeoError.vue';
import StudeoLabel from './StudeoLabel.vue';
import { HINT, ROOT, isFilled, textModel, useChoice } from './choice';
import { useMessages } from './messages';

defineOptions({ inheritAttrs: false, studeoControl: true });

const props = withDefaults(
    defineProps<{
        variant?: 'outline' | 'filled';
        modelValue?: string;
        rows?: number;
        maxRows?: number;
        grow?: boolean;
        maxlength?: number;
        counter?: boolean;
        label?: string;
        hint?: string;
        error?: string;
        disabled?: boolean;
        readonly?: boolean;
        loading?: boolean;
        controlClass?: string;
    }>(),
    {
        modelValue: undefined, variant: 'outline', rows: 3, maxRows: 12, grow: false, maxlength: undefined, counter: false, label: undefined, hint: undefined, error: undefined,
        disabled: false, readonly: false, loading: false, controlClass: undefined,
    },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const slots = useSlots();
const message = useMessages();

/** What the user has typed, while the host binds no value: it starts as the text of the default slot. */
const typed = ref(textOf(slots.default?.()));
const model = textModel(() => props.modelValue, (value) => {
    typed.value = value;
    emit('update:modelValue', value);
});

// The control writes these itself: the author's value of any of them is not passed on.
const { attrs, id, invalid, controlInvalid, describedBy, controlAttributes } = useChoice('textarea', props, ['class', 'id', 'rows', 'maxlength', 'aria-invalid', 'aria-describedby', 'aria-busy', 'aria-multiline']);

const CONTROL = [
    'w-full min-w-0 px-3 py-2 rounded-(--studeo-radius-control) text-inherit',
    'text-(color:--studeo-color-text) text-base',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)',
    'disabled:cursor-not-allowed disabled:text-(color:--studeo-color-text-muted) aria-invalid:border-2 aria-invalid:border-(color:--studeo-color-danger-text)',
];

const variants = {
    outline: 'border border-(color:--studeo-color-border-strong) bg-(color:--studeo-color-field) hover:border-(color:--studeo-color-text-muted)',
    filled: 'border border-transparent bg-(color:--studeo-color-surface)',
};

/** The counter needs a limit to count against. */
function isCounted(): boolean {
    return props.counter && props.maxlength !== undefined;
}

const counted = computed(isCounted);
const used = computed(() => (props.modelValue ?? typed.value).length);
const counterText = computed(() => (used.value === 0 ? message('textarea.limit') : message('textarea.counter').replace(':count', String(used.value))).replace(':max', String(props.maxlength)));
const described = computed(() => {
    const names = describedBy.value === '' ? [] : describedBy.value.split(' ');

    names.splice(isFilled(props.hint) ? 1 : 0, 0, ...(counted.value ? [`${id.value}-counter`] : []));

    return names.join(' ');
});

/** The text of the nodes of a slot, as the control shows it at first. */
function textOf(nodes?: VNode[]): string {
    return (nodes ?? []).map((node) => (typeof node.children === 'string' ? node.children : '')).join('');
}

function isReadonly(): boolean {
    return props.readonly || props.loading;
}

/** The attributes of the author and the model of the value; the listeners of both are kept. */
function controlProps(): Record<string, unknown> {
    return mergeProps(controlAttributes(), model());
}

function controlClasses(): unknown[] {
    return [CONTROL, props.loading ? 'cursor-progress motion-safe:animate-pulse' : '', props.grow ? 'field-sizing-content resize-none' : 'resize-y', variants[props.variant], props.controlClass];
}

function controlStyle(): Record<string, string> | undefined {
    return props.grow ? { maxHeight: `${Math.max(1, Math.trunc(props.maxRows))}lh` } : undefined;
}
</script>

<template>
    <div
        data-studeo-textarea
        :data-studeo-invalid="invalid ? '' : undefined"
        :data-studeo-disabled="disabled ? '' : undefined"
        :data-studeo-readonly="readonly ? '' : undefined"
        :data-studeo-loading="loading ? '' : undefined"
        :class="[ROOT, attrs.class]"
    >
        <StudeoLabel
            v-if="isFilled(label)"
            :for="id"
        >
            {{ label }}
        </StudeoLabel>
        <textarea
            :id="id"
            data-studeo-textarea-control
            :rows="Math.trunc(rows)"
            :maxlength="maxlength"
            :disabled="disabled"
            :readonly="isReadonly()"
            aria-multiline="true"
            :aria-busy="loading ? 'true' : undefined"
            :aria-invalid="controlInvalid ? 'true' : undefined"
            :aria-describedby="described === '' ? undefined : described"
            :style="controlStyle()"
            v-bind="controlProps()"
            :value="modelValue ?? typed"
            :class="controlClasses()"
        />
        <p
            v-if="isFilled(hint)"
            :id="`${id}-hint`"
            :class="HINT"
        >
            {{ hint }}
        </p>
        <p
            v-if="counted"
            :id="`${id}-counter`"
            data-studeo-textarea-counter
            :class="HINT"
        >
            {{ counterText }}
        </p>
        <div
            v-if="invalid"
            :id="`${id}-error`"
            data-studeo-textarea-error
        >
            <StudeoError>{{ error }}</StudeoError>
        </div>
    </div>
</template>
