<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import StudeoButton from './StudeoButton.vue';
import StudeoError from './StudeoError.vue';
import StudeoIcon from './StudeoIcon.vue';
import StudeoLabel from './StudeoLabel.vue';
import { HINT, ROOT, isFilled, useChoice } from './choice';
import { sizeText } from './fileRules';
import { ITEM, ZONE } from './fileInputStyle';
import { clearHolding, copyEffect, droppedFiles, dragIn, dragOut, dropEnd, holdingState, isHeld, isLoading, isNativeChange, isWelcome, isUnwelcome, listRows, modelFiles, modelOf, removeHeld, removeRefused, setInputFiles, takeFiles } from './fileHolding';
import { fileWords, refusalWords, type Rules } from './fileChoice';
import { useMessages } from './messages';

defineOptions({ inheritAttrs: false, studeoControl: true });

const props = withDefaults(
    defineProps<{
        modelValue?: File | File[] | null;
        name?: string;
        accept?: string;
        multiple?: boolean;
        maxSize?: number;
        maxFiles?: number;
        label?: string;
        hint?: string;
        error?: string;
        progress?: number;
        disabled?: boolean;
        controlClass?: string;
        zoneClass?: string;
    }>(),
    {
        modelValue: undefined, name: undefined, accept: undefined, multiple: false, maxSize: undefined, maxFiles: undefined, label: undefined, hint: undefined, error: undefined,
        progress: undefined, disabled: false, controlClass: undefined, zoneClass: undefined,
    },
);

const emit = defineEmits<{ 'update:modelValue': [value: File | File[] | null] }>();
const message = useMessages();
const { attrs, id, invalid, describedBy, controlAttributes } = useChoice('file-input', props, ['class', 'id', 'name', 'accept', 'multiple', 'aria-invalid', 'aria-describedby']);
const control = ref<HTMLInputElement | null>(null);
const holding = holdingState();

const rules = computed<Rules>(() => ({ multiple: props.multiple, accept: props.accept ?? '', maxSize: props.maxSize ?? 0, maxFiles: props.maxFiles ?? 0 }));
const words = fileWords(message);

const sending = computed(() => props.progress !== undefined);
const loading = computed(() => isLoading(props.progress));
const percent = computed(() => Math.min(100, Math.max(0, Math.round(props.progress ?? 0))));
const unwelcome = computed(() => isUnwelcome(invalid.value, holding));
const rows = computed(() => listRows(holding));
const described = computed(() => [describedBy.value, ...holding.refused.map((_refusal, index) => `${id.value}-refused-${index}`)].filter((name) => name !== '').join(' '));

/** A host that gives another model than the files held is asking for them: the list and the input follow. */
function follow(value: File | File[] | null | undefined): void {
    const files = modelFiles(value);

    if (!isHeld(holding, files)) {
        holding.held = files;
        holding.refused = [];
        setInputFiles(control.value as HTMLInputElement, files);
    }
}

watch(() => props.modelValue, follow);

function take(incoming: File[]): void {
    const input = control.value as HTMLInputElement;

    if (takeFiles(holding, input, incoming, rules.value, words)) {
        emit('update:modelValue', modelOf(holding.held, props.multiple));
    }
}

/** The capture listener: the native choice never reaches a host that listens on the input; the files that passed are announced by the component. */
function chosen(event: Event): void {
    if (isNativeChange(event, control.value)) {
        event.stopPropagation();
        take([...(control.value?.files ?? [])]);
    }
}

function dropped(event: DragEvent): void {
    dropEnd(holding);

    if (droppedFiles(event, props.disabled).length > 0) {
        take(droppedFiles(event, props.disabled));
    }
}

function dragEnter(event: DragEvent): void {
    if (isWelcome(event, props.disabled)) {
        dragIn(holding);
    }
}

function remove(row: { held: boolean; index: number }): void {
    if (!row.held) {
        removeRefused(holding, row.index);

        return;
    }

    removeHeld(holding, control.value as HTMLInputElement, row.index);
    emit('update:modelValue', modelOf(holding.held, props.multiple));
}

function clear(): void {
    clearHolding(holding, control.value);
}

defineExpose({ clear, unwelcome });
</script>

<template>
    <div
        data-studeo-file-input
        :data-studeo-invalid="unwelcome ? '' : undefined"
        :data-studeo-disabled="disabled ? '' : undefined"
        :data-studeo-loading="loading ? '' : undefined"
        :data-studeo-dragging="holding.dragging ? '' : undefined"
        v-bind="refusalWords(message)"
        :class="['group/file-input', ROOT, attrs.class]"
        @change.capture="chosen"
    >
        <StudeoLabel
            v-if="isFilled(label)"
            :for="id"
        >
            {{ label }}
        </StudeoLabel>
        <label
            data-studeo-file-input-zone
            :class="[ZONE, zoneClass]"
            @dragenter.prevent="dragEnter"
            @dragover.prevent="copyEffect"
            @dragleave="dragOut(holding)"
            @drop.prevent="dropped"
        >
            <StudeoIcon
                name="upload"
                size="lg"
            />
            <span><slot>{{ message(multiple ? 'file-input.drop' : 'file-input.drop-single') }}</slot></span>
            <input
                :id="id"
                ref="control"
                data-studeo-file-input-control
                type="file"
                :name="name"
                :accept="accept"
                :multiple="multiple"
                :disabled="disabled"
                :aria-invalid="unwelcome ? 'true' : undefined"
                :aria-describedby="described === '' ? undefined : described"
                v-bind="controlAttributes()"
                :class="['sr-only', controlClass]"
            >
        </label>
        <ul
            v-if="rows.length > 0"
            data-studeo-file-input-list
            class="flex flex-col gap-1"
        >
            <li
                v-for="row in rows"
                :key="row.key"
                data-studeo-file-input-item
                :class="ITEM"
            >
                <span class="min-w-0 flex-1 truncate">{{ row.file.name }}</span>
                <span class="text-(color:--studeo-color-text-muted)">{{ sizeText(row.file.size) }}</span>
                <StudeoButton
                    data-studeo-file-input-remove
                    variant="ghost"
                    size="sm"
                    :disabled="loading"
                    :aria-label="message('file-input.remove').replace(':name', row.file.name)"
                    @click="remove(row)"
                >
                    <StudeoIcon
                        name="close"
                        size="sm"
                    />
                </StudeoButton>
                <p
                    v-if="row.text !== ''"
                    :id="`${id}-refused-${row.index}`"
                    data-studeo-file-input-item-error
                    role="alert"
                    class="basis-full text-(color:--studeo-color-danger-text)"
                >
                    {{ row.text }}
                </p>
            </li>
        </ul>
        <div
            v-if="sending"
            data-studeo-file-input-progress
            role="progressbar"
            :aria-label="message('file-input.progress')"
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
            data-studeo-file-input-error
        >
            <StudeoError>{{ error }}</StudeoError>
        </div>
    </div>
</template>
