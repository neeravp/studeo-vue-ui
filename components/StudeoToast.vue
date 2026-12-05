<script lang="ts">
import { defineComponent, h, type Slots, type VNode } from 'vue';
import { useMessages } from './messages';
import { dismissButton, noticeParts, variantOf } from './notice';
import { useToastLife, type ToastLife } from './toastLife';

const ROOT = [
    'flex w-full items-start gap-3 p-4 rounded-(--studeo-radius-container) shadow-md',
    'text-sm text-(color:--studeo-color-text)',
];

function render(slots: Slots, props: { variant: string; icon?: string }, label: string, life: ToastLife): VNode {
    const [background] = variantOf(props.variant);
    const parts = noticeParts('toast', slots, props, dismissButton('toast', label, life.hide));

    return h('div', { 'data-studeo-toast': '', role: 'status', class: [ROOT, background], ...life.handlers }, parts);
}

export default defineComponent({
    name: 'StudeoToast',
    props: {
        // Any text: a variant that is not info, success, warning or danger is drawn as information.
        variant: { type: String, default: 'info' },
        duration: { type: Number, default: 5 },
        icon: { type: String, default: undefined },
    },
    emits: ['dismiss'],
    setup(props, { slots, emit }) {
        const message = useMessages();
        const life = useToastLife(props, () => emit('dismiss'));

        return () => (life.hidden.value ? null : render(slots, props, message('toast.dismiss'), life));
    },
});
</script>
