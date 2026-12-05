<script setup lang="ts">
import { onBeforeUnmount, onMounted, provide, ref, watch } from 'vue';
import StudeoToast from './StudeoToast.vue';
import { useMessages } from './messages';
import { DEFAULT_MAX, itemOf, limitOf, regionKey, type ToastDetail, type ToastItem } from './toastRegion';

const props = withDefaults(defineProps<{ max?: number }>(), { max: DEFAULT_MAX });

const ROOT = [
    'pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-md flex-col gap-3',
    '*:pointer-events-auto',
];

const message = useMessages();
// The toasts that are on the page (those of the slot and those that the region made), the toasts that the region made, and those that wait.
const live = ref(0);
const shown = ref<ToastItem[]>([]);
const waiting: ToastItem[] = [];
// The toasts that the region has made and that are not on the page yet: they take room already.
let reserved = 0;
let counter = 0;

provide(regionKey, {
    join: () => (live.value += 1),
    leave: () => (live.value -= 1),
});

function hasRoom(): boolean {
    return waiting.length > 0 && live.value + reserved < limitOf(props.max);
}

/** Shows the toasts that wait, while there is room. */
function fill(): void {
    while (hasRoom()) {
        reserved += 1;
        shown.value.push(waiting.shift() as ToastItem);
    }
}

function raise(event: Event): void {
    waiting.push(itemOf((counter += 1), (event as CustomEvent<ToastDetail>).detail ?? {}));
    fill();
}

function remove(id: number): void {
    shown.value = shown.value.filter((item) => item.id !== id);
}

watch([live, () => props.max], fill);
onMounted(() => window.addEventListener('studeo:toast', raise));
onBeforeUnmount(() => window.removeEventListener('studeo:toast', raise));
</script>

<template>
    <div
        data-studeo-toast-region
        role="region"
        aria-live="polite"
        :aria-label="message('toast.notifications')"
        :class="ROOT"
    >
        <slot />
        <StudeoToast
            v-for="item in shown"
            :key="item.id"
            :variant="item.variant"
            :duration="item.duration"
            @vue:mounted="reserved -= 1"
            @dismiss="remove(item.id)"
        >
            <template #title>
                {{ item.title }}
            </template>
            {{ item.message }}
        </StudeoToast>
    </div>
</template>
