<script lang="ts">
import { defineComponent, h, ref, type PropType, type Slots, type VNode } from 'vue';
import { useMessages, type MessageKey } from './messages';
import { dismissButton, noticeParts, variantOf } from './notice';

const ROOT = 'flex items-start gap-3 p-4 rounded-(--studeo-radius-container) text-sm text-(color:--studeo-color-text)';

function render(slots: Slots, props: { variant: string; icon?: string; dismissible: boolean }, message: (key: MessageKey) => string, onDismiss: () => void): VNode {
    const [background] = variantOf(props.variant);
    const button = props.dismissible ? dismissButton('alert', message('alert.dismiss'), onDismiss) : null;

    return h('div', { 'data-studeo-alert': '', role: 'status', class: [ROOT, background] }, noticeParts('alert', slots, props, button));
}

export default defineComponent({
    name: 'StudeoAlert',
    props: {
        variant: { type: String as PropType<'info' | 'success' | 'warning' | 'danger'>, default: 'info' },
        icon: { type: String, default: undefined },
        dismissible: { type: Boolean, default: false },
    },
    emits: ['dismiss'],
    setup(props, { slots, emit }) {
        const message = useMessages();
        const dismissed = ref(false);
        const dismiss = () => {
            dismissed.value = true;
            emit('dismiss');
        };

        return () => (dismissed.value ? null : render(slots, props, message, dismiss));
    },
});
</script>
