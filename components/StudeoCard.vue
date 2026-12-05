<script lang="ts">
import { defineComponent, h, type PropType, type Slots, type VNode } from 'vue';
import { hasContent } from './fieldControl';

const BASE = 'bg-(color:--studeo-color-surface) rounded-(--studeo-radius-container)';

const variants: Record<string, string> = {
    outline: 'border border-(color:--studeo-color-border)',
    raised: 'shadow-xs',
};

const HEADER = 'p-4 border-b border-(color:--studeo-color-border)';
const BODY = 'p-6';
const FOOTER = 'p-4 border-t border-(color:--studeo-color-border)';

/** A header or a footer is a part only while its slot shows something; the body is always there. */
function part(slots: Slots, name: 'header' | 'footer', classes: string): VNode | null {
    const nodes = slots[name]?.();

    return hasContent(nodes) ? h('div', { [`data-studeo-card-${name}`]: '', class: classes }, nodes) : null;
}

function render(slots: Slots, variant: string): VNode {
    const body = h('div', { 'data-studeo-card-body': '', class: BODY }, slots.default?.());

    return h('div', { 'data-studeo-card': '', class: [BASE, variants[variant] ?? ''] }, [part(slots, 'header', HEADER), body, part(slots, 'footer', FOOTER)] as VNode[]);
}

export default defineComponent({
    name: 'StudeoCard',
    props: { variant: { type: String as PropType<'outline' | 'raised'>, default: 'outline' } },
    setup(props, { slots }) {
        return () => render(slots, props.variant);
    },
});
</script>
