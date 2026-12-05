<script lang="ts">
import { defineComponent, h, useId, type Slots, type VNode } from 'vue';
import StudeoError from './StudeoError.vue';
import StudeoLabel from './StudeoLabel.vue';
import { hasContent, wireControl } from './fieldControl';

const ROOT = 'flex flex-col gap-2';
const HINT = 'text-(color:--studeo-color-text-muted) text-sm';

function given(slots: Slots, name: string): VNode[] | null {
    const nodes = slots[name]?.();

    return hasContent(nodes) ? (nodes as VNode[]) : null;
}

function labelOf(nodes: VNode[] | null, id: string | null): VNode | null {
    return nodes === null ? null : h(StudeoLabel, id === null ? null : { for: id }, () => nodes);
}

function hintOf(nodes: VNode[] | null, id: string | null): VNode | null {
    return nodes === null ? null : h('p', { id: id === null ? undefined : `${id}-hint`, class: HINT }, nodes);
}

function errorOf(nodes: VNode[] | null, id: string | null): VNode | null {
    return nodes === null ? null : h('div', { id: id === null ? undefined : `${id}-error` }, [h(StudeoError, null, () => nodes)]);
}

function render(slots: Slots, fallbackId: string): VNode {
    const hint = given(slots, 'hint');
    const error = given(slots, 'error');
    const { nodes, id } = wireControl(slots.default?.() ?? [], hint !== null, error !== null, fallbackId);
    const parts = [labelOf(given(slots, 'label'), id), ...nodes, hintOf(hint, id), errorOf(error, id)];

    return h('div', { 'data-studeo-field': '', 'data-studeo-invalid': error === null ? undefined : '', class: ROOT }, parts as VNode[]);
}

export default defineComponent({
    name: 'StudeoField',
    setup(_props, { slots }) {
        const fallbackId = `studeo-field-${useId()}`;

        return () => render(slots, fallbackId);
    },
});
</script>
