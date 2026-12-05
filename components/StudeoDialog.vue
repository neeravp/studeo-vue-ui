<script setup lang="ts">
import { computed, onMounted, ref, useAttrs, useId, useSlots, watch } from 'vue';
import StudeoButton from './StudeoButton.vue';
import StudeoIcon from './StudeoIcon.vue';
import { hasContent } from './fieldControl';
import { useMessages } from './messages';

const props = withDefaults(defineProps<{ open?: boolean; size?: string; blur?: string }>(), { open: false, size: 'md', blur: 'none' });
const emit = defineEmits<{ 'update:open': [value: boolean]; close: [] }>();

const SIZES: Record<string, string> = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
};

const BLURS: Record<string, string> = {
    sm: 'backdrop:backdrop-blur-sm',
    md: 'backdrop:backdrop-blur-md',
};

const ROOT = [
    'm-auto w-full max-h-[85vh] overflow-auto p-0 border border-(color:--studeo-color-border) rounded-(--studeo-radius-container)',
    'bg-(color:--studeo-color-surface) text-(color:--studeo-color-text) shadow-lg',
    'backdrop:bg-(color:--studeo-color-overlay)',
    'focus-visible:outline-2 focus-visible:outline-(color:--studeo-color-focus-ring)',
];

function isFilled(value: unknown): value is string {
    return typeof value === 'string' && value !== '';
}

/** A dialog that is not in the document cannot be shown as a modal: the browser refuses. */
function canOpen(dialog: HTMLDialogElement): boolean {
    return !dialog.open && dialog.isConnected;
}

function openIfClosed(dialog: HTMLDialogElement): void {
    if (canOpen(dialog)) {
        dialog.showModal();
    }
}

function closeIfOpen(dialog: HTMLDialogElement): void {
    if (dialog.open) {
        dialog.close();
    }
}

const message = useMessages();
const slots = useSlots();
const attrs = useAttrs();
const generated = useId();
const id = computed(() => (isFilled(attrs.id) ? attrs.id : `studeo-dialog-${generated}`));
const element = ref<HTMLDialogElement | null>(null);
// The dialog is only ever opened as a modal, so being open is being modal. It starts as the prop says: the dialog opens when it is mounted.
const shown = ref(props.open);

/** Brings the native dialog to the state that the prop asks for. */
function apply(wanted: boolean): void {
    const dialog = element.value;

    if (dialog === null) {
        return;
    }

    (wanted ? openIfClosed : closeIfOpen)(dialog);
    shown.value = dialog.open;
}

/** The platform closed the dialog (Escape, or the close button): the prop and the author are told. */
function closed(): void {
    shown.value = false;
    emit('update:open', false);
    emit('close');
}

onMounted(() => apply(props.open));
watch(() => props.open, apply);
</script>

<template>
    <dialog
        :id="id"
        ref="element"
        data-studeo-dialog
        :aria-labelledby="`${id}-title`"
        :aria-modal="shown ? 'true' : undefined"
        :data-studeo-open="shown ? '' : undefined"
        :class="[ROOT, SIZES[size] ?? SIZES.md, BLURS[blur] ?? '']"
        @close="closed"
    >
        <div class="flex items-start justify-between gap-4 px-6 pt-6">
            <h2
                :id="`${id}-title`"
                data-studeo-dialog-title
                class="font-semibold text-lg"
            >
                <slot name="title" />
            </h2>
            <form
                method="dialog"
                class="shrink-0"
            >
                <StudeoButton
                    data-studeo-dialog-close
                    type="submit"
                    variant="ghost"
                    size="sm"
                    :aria-label="message('dialog.close')"
                >
                    <StudeoIcon
                        name="close"
                        size="sm"
                    />
                </StudeoButton>
            </form>
        </div>
        <div
            data-studeo-dialog-body
            class="p-6"
        >
            <slot />
        </div>
        <div
            v-if="hasContent(slots.footer?.())"
            data-studeo-dialog-footer
            class="flex items-center justify-end gap-4 px-6 pb-6"
        >
            <slot name="footer" />
        </div>
    </dialog>
</template>
