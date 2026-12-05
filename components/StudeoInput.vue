<script setup lang="ts">
import { mergeProps, ref, useSlots } from 'vue';
import StudeoButton from './StudeoButton.vue';
import StudeoError from './StudeoError.vue';
import StudeoIcon from './StudeoIcon.vue';
import StudeoLabel from './StudeoLabel.vue';
import { HINT, ROOT, isFilled, textModel, useChoice } from './choice';
import { useMessages } from './messages';

defineOptions({ inheritAttrs: false, studeoControl: true });

const props = withDefaults(
    defineProps<{
        variant?: 'outline' | 'filled';
        size?: 'sm' | 'md' | 'lg';
        modelValue?: string;
        type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number';
        label?: string;
        hint?: string;
        error?: string;
        icon?: string;
        iconTrailing?: string;
        viewable?: boolean;
        disabled?: boolean;
        readonly?: boolean;
        loading?: boolean;
        controlClass?: string;
    }>(),
    {
        modelValue: undefined, variant: 'outline', size: 'md', type: 'text', label: undefined, hint: undefined, error: undefined, icon: undefined, iconTrailing: undefined,
        viewable: false, disabled: false, readonly: false, loading: false, controlClass: undefined,
    },
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const slots = useSlots();
const message = useMessages();
const revealed = ref(false);
const model = textModel(() => props.modelValue, (value) => emit('update:modelValue', value));

// The control writes these itself: the author's value of any of them is not passed on.
const { attrs, id, invalid, controlInvalid, describedBy, controlAttributes } = useChoice('input', props, ['class', 'id', 'type', 'aria-invalid', 'aria-describedby', 'aria-busy']);

const CONTROL = [
    'w-full min-w-0 py-0 rounded-(--studeo-radius-control) text-inherit',
    'text-(color:--studeo-color-text) text-base',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--studeo-color-focus-ring)',
    'disabled:cursor-not-allowed disabled:text-(color:--studeo-color-text-muted) aria-invalid:border-2 aria-invalid:border-(color:--studeo-color-danger-text)',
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

const reveal = {
    sm: { padding: 'pr-7.5', offset: 'right-7.5' },
    md: { padding: 'pr-10', offset: 'right-10' },
    lg: { padding: 'pr-13', offset: 'right-13' },
};

/** A part is shown when its slot is given or its prop names an icon. */
function isGiven(slot: unknown, name?: string): boolean {
    return slot !== undefined || isFilled(name);
}

function hasIcon(): boolean {
    return isGiven(slots.icon, props.icon);
}

function hasTrailingIcon(): boolean {
    return isGiven(slots['icon-trailing'], props.iconTrailing);
}

function isReveal(): boolean {
    return props.viewable && props.type === 'password';
}

function isReadonly(): boolean {
    return props.readonly || props.loading;
}

/** The attributes of the author and the model of the value; the listeners of both are kept. */
function controlProps(): Record<string, unknown> {
    return mergeProps(controlAttributes(), model());
}

function controlType(): string {
    return revealed.value ? 'text' : props.type;
}

function paddingLeft(): string {
    return hasIcon() ? 'pl-10' : 'pl-3';
}

function paddingRight(): string {
    if (isReveal()) {
        return (reveal[props.size] ?? reveal.md).padding;
    }

    return hasTrailingIcon() ? 'pr-10' : 'pr-3';
}

function controlClasses(): unknown[] {
    return [CONTROL, props.loading ? 'cursor-progress motion-safe:animate-pulse' : '', variants[props.variant], sizes[props.size], paddingLeft(), paddingRight(), props.controlClass];
}

function trailingClasses(): string[] {
    return ['pointer-events-none absolute inline-flex items-center text-(color:--studeo-color-text-muted)', isReveal() ? (reveal[props.size] ?? reveal.md).offset : 'right-3'];
}
</script>

<template>
    <div
        data-studeo-input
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
        <div class="relative flex items-center">
            <span
                v-if="hasIcon()"
                data-studeo-input-icon
                class="pointer-events-none absolute left-3 inline-flex items-center text-(color:--studeo-color-text-muted)"
            >
                <slot name="icon">
                    <StudeoIcon
                        :name="icon ?? ''"
                        :size="size"
                    />
                </slot>
            </span>
            <input
                :id="id"
                data-studeo-input-control
                :type="controlType()"
                :disabled="disabled"
                :readonly="isReadonly()"
                :aria-busy="loading ? 'true' : undefined"
                :aria-invalid="controlInvalid ? 'true' : undefined"
                :aria-describedby="describedBy === '' ? undefined : describedBy"
                v-bind="controlProps()"
                :class="controlClasses()"
            >
            <span
                v-if="hasTrailingIcon()"
                data-studeo-input-icon-trailing
                :class="trailingClasses()"
            >
                <slot name="icon-trailing">
                    <StudeoIcon
                        :name="iconTrailing ?? ''"
                        :size="size"
                    />
                </slot>
            </span>
            <StudeoButton
                v-if="isReveal()"
                data-studeo-input-reveal
                variant="ghost"
                :size="size"
                :disabled="disabled"
                :aria-pressed="revealed ? 'true' : 'false'"
                :aria-label="message('input.show-password')"
                class="absolute right-0 top-0"
                @click="revealed = !revealed"
            >
                <StudeoIcon
                    name="eye"
                    :size="size"
                    :hidden="revealed ? '' : undefined"
                />
                <StudeoIcon
                    name="eye-off"
                    :size="size"
                    :hidden="revealed ? undefined : ''"
                />
            </StudeoButton>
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
            data-studeo-input-error
        >
            <StudeoError>{{ error }}</StudeoError>
        </div>
    </div>
</template>
